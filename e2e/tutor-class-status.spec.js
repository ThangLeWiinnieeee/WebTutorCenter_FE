import { test, expect } from "@playwright/test";
import { setupApiMocks } from "./fixtures/testHelper.js";
import { mockClasses, mockTutors, mockUsers } from "./fixtures/mockData.js";

const json = (data) => (route) => route.fulfill({ json: { success: true, data } });

const loginTutor = async (page) => {
  await setupApiMocks(page, { userType: "tutor" });
  await page.route(
    "**/api/users/user-info",
    json({ user: { ...mockUsers.tutor, dateOfBirth: "1998-01-01" } }),
  );
};

test.describe("Chi tiết lớp — gia sư đã có đơn", () => {
  const openDetail = async (page, fields) => {
    await loginTutor(page);
    await page.route(
      "**/api/classes/class_demo_1",
      json({ classItem: { ...mockClasses[0], status: "open", ...fields } }),
    );
    await page.goto("/classes/class_demo_1");
    await expect(page.getByText("Mã lớp CLS001")).toBeVisible({ timeout: 10000 });
  };
  const applyButton = (page) => page.getByRole("button", { name: "Gửi yêu cầu nhận lớp" });

  test("Chưa ứng tuyển: hiện nút gửi yêu cầu", async ({ page }) => {
    await openDetail(page, { myApplicationStatus: null });
    await expect(applyButton(page).first()).toBeVisible();
  });

  for (const [status, label, href] of [
    ["pending", "Bạn đã ứng tuyển: Chờ người đăng chọn", "/my-classes"],
    ["invited", "Bạn được mời dạy lớp này · Xem lời mời", "/class-invitations"],
  ]) {
    test(`${status}: hiện trạng thái thay cho nút gửi yêu cầu`, async ({ page }) => {
      await openDetail(page, { myApplicationStatus: status });
      await expect(page.getByRole("link", { name: label }).first()).toHaveAttribute("href", href);
      await expect(applyButton(page)).toHaveCount(0);
    });
  }

  test("Lớp đã có gia sư khác: không cho ứng tuyển", async ({ page }) => {
    await openDetail(page, { myApplicationStatus: null, status: "matched" });
    await expect(page.getByText("Lớp đã ngừng nhận gia sư").first()).toBeVisible();
    await expect(applyButton(page)).toHaveCount(0);
  });
});

test("Kỳ đã kết thúc nhưng buổi còn dang dở: gia sư vẫn check-out hoặc báo admin được", async ({ page }) => {
  await loginTutor(page);
  const classItem = { ...mockClasses[0], status: "matched" };
  await page.route(
    "**/api/classes/mine**",
    json({
      applications: [{ id: "app-1", status: "approved", isUnlocked: true, classItem }],
    }),
  );
  const session = {
    id: "s1",
    sessionNumber: 8,
    status: "IN_PROGRESS",
    requiredMinutes: 90,
    checkInAt: "2026-12-15T16:00:00Z",
    confirmedCheckInAt: "2026-12-15T16:05:00Z",
  };
  const period = {
    id: "p1",
    periodNumber: 1,
    status: "completed",
    startDate: "2026-11-16T00:00:00Z",
    endDate: "2026-12-15T16:59:59Z",
    monthlyTarget: 12,
    stats: { totalValidCount: 7, needsReviewCount: 0 },
    weeks: [],
  };
  await page.route(
    "**/api/attendance/classes/**",
    json({
      classInfo: { id: classItem.id, classCode: "CLS001", subject: "Toán" },
      viewerRole: "tutor",
      periods: [period],
      currentPeriod: period,
      activeSession: session,
      sessions: [session],
    }),
  );
  let dispute;
  await page.route("**/api/attendance/sessions/s1/dispute", (route) => {
    dispute = route.request().postDataJSON();
    return json({ session: { ...session, status: "NEEDS_REVIEW" } })(route);
  });

  await page.goto("/my-classes");
  await expect(page.getByRole("button", { name: "Gửi Check-out kết thúc buổi" })).toBeVisible();
  await page.getByRole("button", { name: "Không check-out được? Báo admin" }).click();
  await page.locator("textarea").fill("Máy ảnh điện thoại bị hỏng giữa buổi");
  await page.getByRole("button", { name: /^Gửi/ }).last().click();
  await expect.poll(() => dispute?.reason).toContain("Máy ảnh");
});

test("Trang chủ: bảng tháng dùng số liệu tháng, phần giới thiệu không lặp tiêu đề", async ({ page }) => {
  await setupApiMocks(page);
  await page.route(
    "**/api/tutors/top/month/current**",
    json({ tutors: [{ ...mockTutors[1], classesAcceptedThisMonth: 3 }] }),
  );
  await page.goto("/");
  await expect(page.getByText("3 lớp")).toBeVisible({ timeout: 10000 });
  await expect(page.getByRole("heading", { name: /Tại sao chọn WebTutorCenter/i })).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Tìm gia sư trong 4 bước" })).toBeVisible();
});

test("Lớp của tôi: tab lọc ở server, lớp bị gỡ không còn nút hủy", async ({ page }) => {
  await loginTutor(page);
  const application = (id, status, fields) => ({
    id,
    status,
    classItem: { ...mockClasses[0], id: `class-${id}`, status: "matched", ...fields },
  });
  const groups = [];
  await page.route("**/api/classes/mine**", (route) => {
    const group = new URL(route.request().url()).searchParams.get("group");
    groups.push(group);
    const all = [
      application("a1", "selected", { classCode: "CLS-WAIT", status: "open" }),
      application("a2", "approved", { classCode: "CLS-GONE", isRemoved: true }),
    ];
    return json({
      applications: group === "waiting" ? all.slice(0, 1) : all,
      counts: { all: 2, teaching: 0, waiting: 1, ended: 1 },
      pagination: { page: 1, totalPages: 1, totalItems: 2 },
    })(route);
  });

  await page.goto("/my-classes");
  await expect(page.getByText("Đã bị gỡ")).toBeVisible({ timeout: 10000 });
  await page.getByRole("button", { name: "Chi tiết" }).nth(1).click();
  await expect(page.getByRole("button", { name: /^(Hủy|Xin hủy)/ })).toHaveCount(0);
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: /Chờ xử lý/ }).click();
  await expect(page.getByText("Đã bị gỡ")).toHaveCount(0);
  expect(groups).toContain("waiting");
});
