import { expect, test, type Page } from "@playwright/test";

async function expectDetailsHistoryCleared(page: Page) {
  await expect.poll(() => page.evaluate(() => window.history.state?.runDetailsId ?? null)).toBeNull();
}

test("restores shared filters on reload and follows browser history", async ({ page }) => {
  await page.goto("/?view=table&q=checkout-web&status=failed#run-history");
  const search = page.getByRole("searchbox", { name: "Search runs" });
  const failed = page.getByRole("radio", { name: "Failed" });
  const succeeded = page.getByRole("radio", { name: "Succeeded" });
  const checkout = page.getByRole("button", { name: "Open Checkout smoke tests" });
  const deployment = page.getByRole("button", { name: "Open Production deployment" });

  await expect(search).toHaveValue("checkout-web");
  await expect(failed).toBeChecked();
  await expect(checkout).toBeVisible();
  await expect(deployment).toBeHidden();

  await succeeded.press("Space");
  await expect(page).toHaveURL((url) => url.searchParams.get("status") === "succeeded");
  await expect(deployment).toBeVisible();
  await page.goBack();
  await expect(failed).toBeChecked();
  await expect(checkout).toBeVisible();
  await page.goForward();
  await expect(succeeded).toBeChecked();
  await expect(deployment).toBeVisible();

  await search.fill("Production deployment");
  await expect(page).toHaveURL((url) => url.searchParams.get("q") === "Production deployment");
  await page.reload();
  await expect(search).toHaveValue("Production deployment");
  await expect(succeeded).toBeChecked();
  await expect(deployment).toBeVisible();

  await search.fill("no matches");
  await page.getByRole("button", { name: "Clear filters" }).press("Enter");
  await expect(page).toHaveURL(/\?view=table#run-history$/);
  await expect(search).toBeFocused();
  await expect(page.getByText("6 of 6 runs", { exact: true })).toBeVisible();
  await page.goBack();
  await expect(search).toHaveValue("no matches");
  await expect(succeeded).toBeChecked();
  await expect(page.getByRole("button", { name: "Clear filters" })).toBeVisible();
});

test("ignores an unknown status while applying the shared search", async ({ page }) => {
  await page.goto("/?status=unknown&q=checkout-web");
  await expect(page.getByRole("radio", { name: "All", exact: true })).toBeChecked();
  await expect(page.getByText("2 of 6 runs", { exact: true })).toBeVisible();
});

test("browser Back closes details while preserving filters and focus", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("6 of 6 runs", { exact: true })).toBeVisible();

  const search = page.getByRole("searchbox", { name: "Search runs" });
  const failed = page.getByRole("radio", { name: "Failed" });
  await search.fill("checkout-web");
  await failed.press("Space");
  const opener = page.getByRole("button", { name: "Open Checkout smoke tests" });
  await opener.press("Enter");

  const details = page.getByRole("dialog", { name: "Checkout smoke tests" });
  await expect(details).toBeVisible();
  await page.goBack();

  await expect(details).toBeHidden();
  await expect(search).toHaveValue("checkout-web");
  await expect(failed).toBeChecked();
  await expect(opener).toBeFocused();
  await expectDetailsHistoryCleared(page);
});

test("Escape and Close remove only the details entry and preserve filter history", async ({ page }) => {
  await page.goto("/?q=checkout-web&status=failed");
  const failed = page.getByRole("radio", { name: "Failed" });
  const succeeded = page.getByRole("radio", { name: "Succeeded" });
  const opener = page.getByRole("button", { name: "Open Production deployment" });
  await expect(failed).toBeChecked();
  await succeeded.press("Space");
  await expect(opener).toBeVisible();
  await opener.press("Enter");

  const details = page.getByRole("dialog", { name: "Production deployment" });
  await expect(details).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(details).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(succeeded).toBeChecked();
  await expectDetailsHistoryCleared(page);

  await page.goBack();
  await expect(failed).toBeChecked();
  await page.goForward();
  await expect(succeeded).toBeChecked();

  await opener.press("Enter");
  await expect(details).toBeVisible();
  await details.getByRole("button", { name: "Close", exact: true }).click();
  await expect(details).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(succeeded).toBeChecked();
  await expectDetailsHistoryCleared(page);

  await page.goBack();
  await expect(failed).toBeChecked();
  await page.goForward();
  await expect(succeeded).toBeChecked();
});
