import { test, expect } from "@playwright/test";
import { setupApiMocks } from "./fixtures/testHelper.js";
import { mockClasses, mockUsers } from "./fixtures/mockData.js";

const json = (data) => (route) => route.fulfill({ json: { success: true, data } });

test("Lớp chưa tới ngày bắt đầu: nút xám và báo lớp chưa bắt đầu", async ({ page }) => {
  await setupApiMocks(page, { userType: "tutor" });
  await page.route(
    "**/api/users/user-info",
    json({ user: { ...mockUsers.tutor, dateOfBirth: "1998-01-01" } }),
  );
  const startDate = new Date(Date.now() + 5 * 86_400_000).toISOString();
  const classItem = { ...mockClasses[0], status: "matched", startDate };
  await page.route(
    "**/api/classes/mine**",
    json({ applications: [{ id: "app-1", status: "approved", isUnlocked: true, classItem }] }),
  );
  const period = {
    id: "p1",
    periodNumber: 1,
    status: "pending_start",
    startDate,
    endDate: new Date(Date.now() + 35 * 86_400_000).toISOString(),
    monthlyTarget: 8,
    stats: { totalValidCount: 0, needsReviewCount: 0 },
    weeks: [],
  };
  await page.route(
    "**/api/attendance/classes/**",
    json({ classInfo: classItem, viewerRole: "tutor", periods: [period], currentPeriod: period, activeSession: null, sessions: [] }),
  );

  await page.goto("/my-classes");
  await expect(page.getByRole("status").filter({ hasText: "Lớp này chưa bắt đầu học" })).toBeVisible();
  await page.getByRole("button", { name: "Lớp chưa bắt đầu" }).click();
  await expect(page.locator("[data-sonner-toast]")).toContainText("Lớp này chưa bắt đầu học");
  await page.screenshot({ path: "test-results/not-started.png" });
});

test("Hợp đồng ba bên mở được từ chân trang, không phụ thuộc hợp đồng admin soạn", async ({ page }) => {
  await setupApiMocks(page, { userType: "guest" });
  await page.route("**/api/settings/footer", json({ address: "1 Đường A", phone: "0900000000" }));
  await page.goto("/");
  await page.getByRole("link", { name: "Hợp đồng ba bên" }).click();
  await expect(page.getByRole("heading", { name: "Điều 4. Thanh toán học phí" })).toBeVisible();
  await expect(page.locator(".contract-document")).toContainText("1 Đường A");
  await page.screenshot({ path: "test-results/contract.png", fullPage: true });
});

test("Admin xác nhận đã hoàn cọc", async ({ page }) => {
  await setupApiMocks(page, { userType: "admin" });
  const payment = {
    id: "pay-1",
    amount: 250000,
    providerLabel: "VNPay",
    status: "success",
    createdAt: "2026-12-20T00:00:00Z",
    refundDueAt: "2026-12-27T00:00:00Z",
    tutor: { fullName: "Gia sư A" },
    classItem: { classCode: "11202", subject: "Toán" },
  };
  let refunded = false;
  await page.route("**/api/admin/payments?**", (route) =>
    json({
      payments: [{ ...payment, refundedAt: refunded ? "2026-12-28T00:00:00Z" : null }],
      pagination: { totalPages: 1 },
      counts: { all: 1, success: 1, refund_due: refunded ? 0 : 1 },
      totalRevenue: 0,
    })(route),
  );
  await page.route("**/api/admin/payments/pay-1/refund", (route) => {
    refunded = true;
    return json({ payment })(route);
  });
  await page.goto("/admin/payments");
  await page.getByRole("button", { name: "Xác nhận đã hoàn cọc" }).click();
  await page.screenshot({ path: "test-results/refund.png" });
  await page.getByRole("button", { name: "Đã chuyển tiền" }).click();
  await expect(page.getByText(/Đã hoàn:/)).toBeVisible();
});
