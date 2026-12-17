import { test, expect } from "@playwright/test";
import { setupApiMocks } from "./fixtures/testHelper.js";
import { mockUsers } from "./fixtures/mockData.js";

// Mở "Bài đăng của tôi" với một lớp đã ghép; phone = null nghĩa là gia sư chưa đóng phí nhận lớp.
const openMatchedPost = async (page, phone) => {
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
              matchedTutor: { id: "tutor-1", fullName: "Gia sư A", phone },
            },
          ],
        },
      },
    }),
  );
  await page.goto("/my-posts");
  await expect(page.getByText("Gia sư A")).toBeVisible({ timeout: 10000 });
};

const actionButtons = (page) =>
  page.getByRole("button", { name: /Điểm danh buổi học|Xác nhận đã hoàn thành/ });

test.describe("Bài đăng của tôi — lớp đã có gia sư", () => {
  test("Gia sư chưa đóng phí: ẩn nút điểm danh và hoàn thành, báo đang chờ đóng phí", async ({ page }) => {
    await openMatchedPost(page, null);
    await expect(page.getByText(/Đang chờ gia sư đóng phí nhận lớp/)).toBeVisible();
    await expect(actionButtons(page)).toHaveCount(0);
  });

  test("Gia sư đã đóng phí: hiện đủ hai nút", async ({ page }) => {
    await openMatchedPost(page, "0911111111");
    await expect(actionButtons(page)).toHaveCount(2);
    await expect(page.getByText(/Đang chờ gia sư đóng phí nhận lớp/)).toHaveCount(0);
  });
});
