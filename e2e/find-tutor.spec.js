import { test, expect } from "@playwright/test";
import { setupApiMocks } from "./fixtures/testHelper.js";
import { mockClasses, mockUsers } from "./fixtures/mockData.js";

test.describe("Luồng đăng yêu cầu tìm gia sư (Find Tutor Workflow)", () => {
  test("Trang tìm gia sư (/find-tutor) tải đầy đủ giao diện tạo yêu cầu", async ({ page }) => {
    await setupApiMocks(page, { userType: "student" });

    await page.goto("/find-tutor");

    await expect(
      page.getByText(/Tìm gia sư|Đăng yêu cầu tìm gia sư/i).first(),
    ).toBeVisible({ timeout: 10000 });

    await expect(page.locator("form")).toBeVisible({ timeout: 10000 });

    await page.screenshot({ path: "screenshots/class-01-form-tim-gia-su.png" });
  });
});

test("Sửa bài đăng: xem học phí mới rồi mới lưu", async ({ page }) => {
  const json = (data) => (route) => route.fulfill({ json: { success: true, data } });
  await setupApiMocks(page, { userType: "student" });
  await page.route(
    "**/api/users/user-info",
    json({ user: { ...mockUsers.student, dateOfBirth: "1998-01-01" } }),
  );
  let saved = 0;
  await page.route("**/api/classes/class_demo_1", (route) => {
    if (route.request().method() !== "GET") saved += 1;
    return json({
      classItem: {
        ...mockClasses[0],
        status: "open",
        contactPhone: "0901000002",
        description: "Cần gia sư kiên nhẫn, dạy lại kiến thức nền",
        startDate: new Date(Date.now() + 10 * 86400000).toISOString(),
        provinceCode: 1,
        districtCode: 5,
        locationLabel: "Số 1 Cầu Giấy",
        availabilitySlots: [{ day: "Mon", hour: 19 }],
        feePerMonth: 2000000,
        finalFeePerMonth: 1800000,
      },
    })(route);
  });
  let quotedFor;
  await page.route("**/api/classes/quote", (route) => {
    quotedFor = route.request().postDataJSON().classId;
    return json({
      feePerMonth: 2400000,
      promoCode: "SALE",
      promoDiscount: 200000,
      finalFeePerMonth: 2200000,
    })(route);
  });

  await page.goto("/find-tutor/edit/class_demo_1");
  await page.getByRole("button", { name: "Xem báo giá & xác nhận" }).click();
  await expect(page.getByText("Phí 1 tháng trước khi sửa")).toBeVisible();
  await expect(page.getByText(/1\.800\.000/)).toBeVisible();
  await expect(page.getByText(/2\.200\.000/).first()).toBeVisible();
  await expect(page.getByText("Mã ưu đãi (nếu có)")).toHaveCount(0);
  expect(quotedFor).toBe("class_demo_1");
  expect(saved).toBe(0);

  await page.getByRole("button", { name: "Đồng ý & Lưu thay đổi" }).click();
  await expect.poll(() => saved).toBe(1);
});
