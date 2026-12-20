import { expect, test } from "@playwright/test";

test("the desktop navigation takes users to run history and search", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Workspace" }).getByRole("link", { name: "Runs", exact: true }).click();
  await expect(page).toHaveURL(/#run-history$/);
  await page.getByRole("button", { name: "Find a run" }).click();
  await expect(page.getByRole("searchbox", { name: "Search runs" })).toBeFocused();
});

test("the mobile disclosure closes when its search action is activated by keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const menu = page.getByText("Menu", { exact: true });
  const nav = page.getByRole("navigation", { name: "Workspace" });

  await menu.press("Enter");
  await expect(nav).toBeVisible();
  await nav.getByRole("button", { name: "Find a run" }).press("Enter");
  await expect(nav).toBeHidden();
  await expect(page.getByRole("searchbox", { name: "Search runs" })).toBeFocused();
  expect(await page.locator("html").evaluate((root) => root.scrollWidth)).toBeLessThanOrEqual(360);

  await menu.press("Enter");
  await nav.getByRole("link", { name: "Runs", exact: true }).press("Enter");
  await expect(nav).toBeHidden();
  await expect(page).toHaveURL(/#run-history$/);
  await expect(page.getByRole("region", { name: "Run history" })).toBeFocused();
});
