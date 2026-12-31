import { expect, test } from "@playwright/test";

test("student1 logs in, creates a booking and sees it in the list", async ({ page }) => {
  // The dashboard is protected, so this redirects to the login page.
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
  await page.waitForLoadState("networkidle");

  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText("You have no reservations yet.")).toBeVisible();

  await page.getByLabel("Event").selectOption("1");
  await page.getByLabel("Seats").fill("2");
  await page.getByRole("button", { name: "Reserve" }).click();

  const saved = page.getByRole("list", { name: "Reservations" }).getByRole("listitem");
  await expect(saved).toContainText("AI Seminar");
  await expect(saved).toContainText("pending");

  // It is still there after a reload, so it was saved by the API.
  await page.reload();
  await expect(saved).toContainText("AI Seminar");
});
