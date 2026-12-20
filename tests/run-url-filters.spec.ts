import { expect, test } from "@playwright/test";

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
