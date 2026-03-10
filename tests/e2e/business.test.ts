import { test, expect } from "@playwright/test";

test("public page redirects to signin if not logged in as admin", async ({ page }) => {
  await page.goto("/businesses");
  await expect(page).toHaveURL(/signin/);
});

test("signin page renders", async ({ page }) => {
  await page.goto("/signin");
  await expect(page.locator("h1")).toContainText("LocalBiz Builder");
  await expect(page.locator("input[type=email]")).toBeVisible();
});

test("public business page renders for published business", async ({ page }) => {
  await page.goto("/b/shree-sai-veg-restaurant");
  await expect(page.locator("h1")).toContainText("Shree Sai");
});

test("public page shows 404 for unknown slug", async ({ page }) => {
  const res = await page.goto("/b/this-does-not-exist");
  expect(res?.status()).toBe(404);
});

test("admin can sign in and see businesses list", async ({ page }) => {
  await page.goto("/signin");
  await page.fill("input[type=email]", "admin@localbiz.dev");
  await page.fill("input[type=password]", "admin123");
  await page.click("button[type=submit]");
  await expect(page).toHaveURL(/businesses/);
});
