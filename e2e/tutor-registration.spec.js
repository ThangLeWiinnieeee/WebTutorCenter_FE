import { test, expect } from "@playwright/test";
import { setupApiMocks } from "./fixtures/testHelper.js";

test.describe("Luồng đăng ký làm gia sư (Tutor Registration Workflow)", () => {
  test("Khách chưa đăng nhập vào /register-tutor hiển thị nhắc nhở đăng nhập", async ({
    page,
  }) => {
    await setupApiMocks(page, { userType: null });

    await page.goto("/register-tutor");

    await expect(page.getByText("Bạn cần đăng nhập")).toBeVisible({ timeout: 10000 });
    await expect(
      page.getByRole("main").getByRole("link", { name: "Đăng nhập" }),
    ).toBeVisible();

    await page.screenshot({ path: "screenshots/tutor-01-khach-dang-ky-gia-su.png" });
  });

  test("Học viên (đã đăng nhập) vào /register-tutor thấy biểu mẫu đăng ký hồ sơ gia sư", async ({
    page,
  }) => {
    await setupApiMocks(page, { userType: "student" });

    await page.goto("/register-tutor");

    await expect(
      page.getByText(/Đăng ký làm gia sư|Thông tin gia sư/i).first(),
    ).toBeVisible({ timeout: 10000 });

    await page.screenshot({ path: "screenshots/tutor-02-form-dang-ky-gia-su.png" });
  });

  test("Hồ sơ bị từ chối: hiện lý do, điền sẵn thông tin cũ và bỏ môn admin đã tắt", async ({ page }) => {
    await setupApiMocks(page, { userType: "student" });
    await page.route("**/api/subjects**", (route) =>
      route.fulfill({ json: { success: true, data: { subjects: ["Toán", "Vật lý"] } } }),
    );
    await page.route("**/api/tutors/profile", (route) =>
      route.fulfill({
        json: {
          success: true,
          data: {
            tutor: {
              id: "tutor-1",
              status: "rejected",
              rejectionReason: "Ảnh bằng cấp bị mờ",
              phone: "0912345678",
              schoolName: "Đại học Bách Khoa",
              bio: "Tôi có 3 năm dạy Toán cấp 3",
              occupationStatus: "graduated",
              graduationYear: 2022,
              subjects: ["Toán", "Môn đã tắt"],
              cccdFrontImage: "https://example.com/front.jpg",
            },
          },
        },
      }),
    );

    await page.goto("/register-tutor");

    await expect(page.getByText("Lý do: Ảnh bằng cấp bị mờ")).toBeVisible({ timeout: 10000 });
    await expect(page.getByPlaceholder("VD: 0912345678")).toHaveValue("0912345678");
    await expect(page.locator("textarea[name=bio]")).toHaveValue("Tôi có 3 năm dạy Toán cấp 3");
    await expect(page.getByText("Đã chọn: 1 môn")).toBeVisible();
    // Không còn bước quét CCCD: chỉ tải ảnh hai mặt, ảnh cũ được giữ lại
    await expect(page.getByRole("img", { name: "CCCD mặt trước" })).toBeVisible();
    await expect(page.getByText("CCCD mặt sau")).toBeVisible();
    await expect(page.getByRole("button", { name: /quét/i })).toHaveCount(0);
  });
});
