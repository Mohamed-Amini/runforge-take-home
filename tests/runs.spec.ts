import { expect, test } from "@playwright/test";

test("filters runs by status", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("status")).toHaveText("6 of 6 runs");

  const failed = page.getByRole("radio", { name: "Failed" });
  await failed.press("Space");

  await expect(failed).toBeChecked();
  await expect(page.getByRole("status")).toHaveText("1 of 6 runs");
  await expect(page.getByRole("button", { name: "Open Checkout smoke tests" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open Production deployment" })).toBeHidden();
});

test("searches by repository or name, combines status, and clears both filters", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("status")).toHaveText("6 of 6 runs");

  const search = page.getByRole("searchbox", { name: "Search runs" });
  await search.fill("  CHECKOUT-WEB  ");
  await expect(page.getByRole("status")).toHaveText("2 of 6 runs");
  await page.getByRole("radio", { name: "Failed" }).press("Space");
  await expect(page.getByRole("status")).toHaveText("1 of 6 runs");

  await search.fill("documentation link check");
  await expect(page.getByText("No runs match your search and filters.")).toBeVisible();
  await page.getByRole("radio", { name: "Succeeded" }).press("Space");
  await expect(page.getByRole("status")).toHaveText("1 of 6 runs");
  await expect(page.getByRole("row", { name: /documentation link check/i })).toContainText("0s");

  await search.fill("no matches");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(search).toHaveValue("");
  await expect(page.getByRole("radio", { name: "All", exact: true })).toBeChecked();
  await expect(page.getByRole("status")).toHaveText("6 of 6 runs");
});

test("opens logs and result and returns to the same filtered list by keyboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("status")).toHaveText("6 of 6 runs");

  const search = page.getByRole("searchbox", { name: "Search runs" });
  await search.fill("checkout-web");
  await page.getByRole("radio", { name: "Failed" }).press("Space");
  const opener = page.getByRole("button", { name: "Open Checkout smoke tests" });
  await opener.press("Enter");

  const details = page.getByRole("dialog", { name: "Checkout smoke tests" });
  await expect(details).toBeVisible();
  await expect(details.getByRole("region", { name: "Logs" })).toContainText("FAIL checkout.spec.ts");
  await expect(details.getByText("2 tests failed; see logs for details.")).toBeVisible();
  await page.keyboard.press("Escape");

  await expect(details).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(search).toHaveValue("checkout-web");
  await expect(page.getByRole("radio", { name: "Failed" })).toBeChecked();
});

test("shows loading, handles a mock failure, and retries", async ({ page }) => {
  await page.goto("/?simulate=error");
  await expect(page.getByRole("alert")).toHaveText("Couldn’t load runs.");
  await page.getByRole("button", { name: "Retry" }).click();

  await expect(page.getByRole("status")).toHaveText("Loading runs…");
  await expect(page.getByRole("status")).toHaveText("6 of 6 runs");
  await expect(page.getByRole("alert")).toBeHidden();
});

test("keeps the 360 px layout within the viewport, including long repositories and logs", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("status")).toHaveText("6 of 6 runs");
  await expect(page.getByText("northwind-international/warehouse-inventory-synchronization-service").filter({ visible: true })).toHaveCount(2);
  const documentWidth = () => page.locator("html").evaluate((root) => root.scrollWidth);
  expect(await documentWidth()).toBeLessThanOrEqual(360);

  const opener = page.getByRole("button", { name: "Open Legacy CSV export" });
  await opener.click();
  const details = page.getByRole("dialog", { name: "Legacy CSV export" });
  const logs = details.getByRole("region", { name: "Logs" });
  await expect(logs).toBeVisible();
  expect(await logs.evaluate((element) => element.scrollWidth)).toBeGreaterThan(
    await logs.evaluate((element) => element.clientWidth),
  );
  expect(await documentWidth()).toBeLessThanOrEqual(360);
  await details.getByRole("button", { name: "Close", exact: true }).click();
  await expect(details).toBeHidden();
  await expect(opener).toBeFocused();

  await page.getByRole("combobox", { name: "Status" }).selectOption("queued");
  await expect(page.getByRole("status")).toHaveText("1 of 6 runs");
});
