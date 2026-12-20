import { expect, test } from "@playwright/test";

test("boots the production bundle and ignores the development failure flag", async ({ page }) => {
  await page.goto("/?simulate=error");

  await expect(page.getByRole("heading", { name: "Runs", exact: true })).toBeVisible();
  await expect(page.getByText("6 of 6 runs", { exact: true })).toBeVisible();
  const runs = page.getByRole("table", { name: "Agent runs" });
  await expect(runs.getByRole("button", { name: /^Open / })).toHaveCount(6);
  await expect(page.getByRole("alert")).toBeHidden();
});
