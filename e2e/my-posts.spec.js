import { test, expect } from "@playwright/test";
import { setupApiMocks } from "./fixtures/testHelper.js";
import { mockUsers } from "./fixtures/mockData.js";

const PAID_TUTOR = { id: "tutor-1", fullName: "Gia sư A", phone: "0911111111" };

// Mở "Bài đăng của tôi" với một bài đăng; mặc định là lớp đã ghép, cần đủ 8 buổi (2 buổi/tuần × 4).
const openPost = async (page, post) => {
  await setupApiMocks(page, { userType: "student" });
  await page.route("**/api/users/user-info", (route) =>
    route.fulfill({
      json: { success: true, data: { user: { ...mockUsers.student, dateOfBirth: "2000-01-01" } } },
    }),
  );
  await page.route("**/api/classes/my-posts**", (route) =>
    route.fulfill({
      json: {
        success: true,
        data: {
          classes: [
            {
              id: "class-1",
              classCode: "LOP1",
              subject: "Toán",
              status: "matched",
              sessionsPerWeek: 2,
              ...post,
            },
          ],
        },
      },
    }),
  );
  await page.goto("/my-posts");
  await expect(page.getByText("Mã lớp LOP1")).toBeVisible({ timeout: 10000 });
};

const attendanceButton = (page) => page.getByRole("button", { name: "Điểm danh buổi học" });
const completeButton = (page) => page.getByRole("button", { name: "Xác nhận đã hoàn thành" });

test.describe("Bài đăng của tôi — lớp đã có gia sư", () => {
  // phone = null nghĩa là gia sư chưa đóng phí nhận lớp.
  test("Gia sư chưa đóng phí: ẩn cả hai nút, báo đang chờ đóng phí", async ({ page }) => {
    await openPost(page, { matchedTutor: { ...PAID_TUTOR, phone: null }, validSessionCount: 0 });
    await expect(page.getByText(/Đang chờ gia sư đóng phí nhận lớp/)).toBeVisible();
    await expect(attendanceButton(page)).toHaveCount(0);
    await expect(completeButton(page)).toHaveCount(0);
  });

  // 8 buổi/tháng → mốc 25% là 2 buổi; đúng mốc vẫn chưa phải trả học phí.
  for (const [learned, note] of [
    [2, /bạn không phải trả học phí/],
    [3, /học phí 3 buổi đã học, tạm tính 600.000/],
  ]) {
    test(`Kết thúc sớm khi học ${learned}/8 buổi: báo nghĩa vụ và bắt buộc lý do`, async ({ page }) => {
      await openPost(page, { matchedTutor: PAID_TUTOR, validSessionCount: learned, finalFeePerMonth: 1600000 });
      let body;
      await page.route("**/api/classes/class-1/complete", (route) => {
        body = route.request().postDataJSON();
        return route.fulfill({ json: { success: true, data: { classItem: {} } } });
      });
      await completeButton(page).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog.getByText(`${learned}/8 buổi`)).toBeVisible();
      await expect(dialog.getByText(note)).toBeVisible();
      await page.screenshot({ path: `test-results/early-end-${learned}.png` });
      const submit = dialog.getByRole("button", { name: "Gửi yêu cầu kết thúc" });
      await expect(submit).toBeDisabled();
      await dialog.getByRole("textbox").fill("Con tôi chuyển trường");
      await submit.click();
      await expect(dialog).toHaveCount(0);
      expect(body).toEqual({ reason: "Con tôi chuyển trường" });
    });
  }

  test("Đủ buổi: xác nhận hoàn thành không cần lý do", async ({ page }) => {
    await openPost(page, { matchedTutor: PAID_TUTOR, validSessionCount: 8 });
    await completeButton(page).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("textbox")).toHaveCount(0);
    await expect(dialog.getByRole("button", { name: "Xác nhận hoàn thành" })).toBeEnabled();
  });

  test("Đã xin kết thúc sớm: báo chờ gia sư, hướng dẫn liên hệ admin", async ({ page }) => {
    await openPost(page, {
      matchedTutor: PAID_TUTOR,
      validSessionCount: 3,
      completedByPoster: true,
      earlyEndReason: "Con tôi chuyển trường",
    });
    await expect(page.getByText(/đang chờ gia sư xác nhận.*liên hệ admin/)).toBeVisible();
    await expect(completeButton(page)).toHaveCount(0);
  });

  test("Gia sư đang xin hủy: ẩn nút hoàn thành, vẫn xem được buổi đã học", async ({ page }) => {
    await openPost(page, { matchedTutor: null, validSessionCount: 3 });
    await expect(page.getByText(/Gia sư đang xin hủy lớp/)).toBeVisible();
    await expect(completeButton(page)).toHaveCount(0);
    await expect(attendanceButton(page)).toBeVisible();
  });
});

test.describe("Bài đăng của tôi — lời mời gia sư không thành", () => {
  const PUBLIC_NOTE = /Bài đăng đã chuyển sang công khai/;

  for (const [status, text] of [
    ["invite_declined", "Gia sư đã từ chối dạy lớp này."],
    ["rejected", "Admin đã từ chối gia sư này."],
    ["cancelled", "Gia sư đã hủy nhận lớp này."],
  ]) {
    test(`${status}: báo bài đã công khai`, async ({ page }) => {
      await openPost(page, { status: "open", invitedTutor: { status, tutor: { fullName: "Gia sư A" } } });
      await expect(page.getByText(text)).toBeVisible();
      await expect(page.getByText(PUBLIC_NOTE)).toBeVisible();
    });
  }

  test("Lớp đã ghép gia sư khác: không nhắc lại lời mời cũ", async ({ page }) => {
    await openPost(page, { matchedTutor: PAID_TUTOR, invitedTutor: { status: "invite_declined" } });
    await expect(page.getByText("Gia sư được mời")).toHaveCount(0);
  });
});
