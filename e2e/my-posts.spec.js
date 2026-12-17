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

  test("Chưa đủ buổi: khóa nút hoàn thành và báo tiến độ", async ({ page }) => {
    await openPost(page, { matchedTutor: PAID_TUTOR, validSessionCount: 7 });
    await expect(attendanceButton(page)).toBeEnabled();
    await expect(completeButton(page)).toBeDisabled();
    await expect(page.getByText(/Đã có 7\/8 buổi hợp lệ/)).toBeVisible();
  });

  test("Đủ buổi: bấm được nút hoàn thành", async ({ page }) => {
    await openPost(page, { matchedTutor: PAID_TUTOR, validSessionCount: 8 });
    await expect(completeButton(page)).toBeEnabled();
    await expect(page.getByText(/buổi hợp lệ/)).toHaveCount(0);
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
