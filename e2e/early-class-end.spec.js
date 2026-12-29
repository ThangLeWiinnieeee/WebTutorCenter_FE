import { test, expect } from "@playwright/test";
import { setupApiMocks } from "./fixtures/testHelper.js";
import { mockClasses, mockUsers } from "./fixtures/mockData.js";

const REASON = "Con tôi chuyển trường";
const json = (data) => (route) => route.fulfill({ json: { success: true, data } });
const classItem = { ...mockClasses[0], status: "matched", completedByPoster: true, earlyEndReason: REASON };

// Ghi nhận lần gọi API xác nhận kết thúc lớp.
const watchComplete = async (page) => {
  const calls = [];
  await page.route(`**/api/classes/${classItem.id}/complete`, (route) => {
    calls.push(route.request().method());
    return json({ classItem: {} })(route);
  });
  return calls;
};

test("Gia sư thấy lý do và xác nhận kết thúc sớm", async ({ page }) => {
  await setupApiMocks(page, { userType: "tutor" });
  await page.route(
    "**/api/users/user-info",
    json({ user: { ...mockUsers.tutor, dateOfBirth: "1998-01-01" } }),
  );
  await page.route(
    "**/api/classes/mine**",
    json({ applications: [{ id: "app-1", status: "approved", isUnlocked: true, classItem }] }),
  );
  const calls = await watchComplete(page);
  await page.goto("/my-classes");
  await page.getByRole("button", { name: "Chi tiết" }).click();
  await expect(page.getByText(`Lý do: ${REASON}`)).toBeVisible();
  await page.screenshot({ path: "test-results/early-end-tutor.png" });
  await page.getByRole("button", { name: "Xác nhận kết thúc sớm" }).click();
  await expect.poll(() => calls).toEqual(["POST"]);
});

test("Admin kết thúc lớp thay gia sư không xác nhận", async ({ page }) => {
  await setupApiMocks(page, { userType: "admin" });
  await page.route(
    "**/api/admin/classes?**",
    json({ classes: [classItem], pagination: { totalPages: 1, totalItems: 1 } }),
  );
  const calls = await watchComplete(page);
  await page.goto("/admin/classes");
  await page.getByRole("button", { name: /Xem|Chi tiết/ }).first().click();
  await expect(page.getByText(`Lý do: ${REASON}`)).toBeVisible();
  await page.getByRole("button", { name: "Kết thúc lớp thay gia sư" }).click();
  await expect.poll(() => calls).toEqual(["POST"]);
});
