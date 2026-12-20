import { expect, test } from "@playwright/test";

for (const width of [1440, 360]) {
  test(`reaches Search directly from the page at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");

    await expect(page.getByRole("banner")).toHaveText("Runforge");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("searchbox", { name: "Search runs" })).toBeFocused();
    expect(await page.locator("html").evaluate((root) => root.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
