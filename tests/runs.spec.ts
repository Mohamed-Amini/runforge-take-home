import { expect, test, type Page } from "@playwright/test";

async function expectDetailsHistoryCleared(page: Page) {
  await expect.poll(() => page.evaluate(() => window.history.state?.runDetailsId ?? null)).toBeNull();
}

test("filters runs by status", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("6 of 6 runs", { exact: true })).toBeVisible();

  const failed = page.getByRole("radio", { name: "Failed" });
  await failed.press("Space");

  await expect(failed).toBeChecked();
  await expect(page.getByText("1 of 6 runs", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open Checkout smoke tests" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open Production deployment" })).toBeHidden();
});

test("searches by repository or name, combines status, and clears both filters", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("6 of 6 runs", { exact: true })).toBeVisible();

  const search = page.getByRole("searchbox", { name: "Search runs" });
  await search.fill("  CHECKOUT-WEB  ");
  await expect(page.getByText("2 of 6 runs", { exact: true })).toBeVisible();
  await page.getByRole("radio", { name: "Failed" }).press("Space");
  await expect(page.getByText("1 of 6 runs", { exact: true })).toBeVisible();

  await search.fill("documentation link check");
  await expect(page.getByText("No runs match your search and filters.")).toBeVisible();
  await page.getByRole("radio", { name: "Succeeded" }).press("Space");
  await expect(page.getByText("1 of 6 runs", { exact: true })).toBeVisible();
  await expect(page.getByRole("row", { name: /documentation link check/i })).toContainText("0s");

  await search.fill("no matches");
  await page.getByRole("button", { name: "Clear filters" }).press("Enter");
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("");
  await expect(page.getByRole("radio", { name: "All", exact: true })).toBeChecked();
  await expect(page.getByText("6 of 6 runs", { exact: true })).toBeVisible();
});

test("opens logs and result and returns to the same filtered list by keyboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("6 of 6 runs", { exact: true })).toBeVisible();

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
  await expectDetailsHistoryCleared(page);

  await page.getByRole("radio", { name: "All", exact: true }).press("Space");
  await search.clear();
  await page.getByRole("button", { name: "Open Release readiness" }).press("Enter");
  const queued = page.getByRole("dialog", { name: "Release readiness" });
  await expect(queued.getByText("Duration", { exact: true })).toBeHidden();
  await expect(queued.getByRole("heading", { name: "Result" })).toBeHidden();
});

test("shows loading, handles a mock failure, and retries", async ({ page }) => {
  await page.goto("/?simulate=error");
  await expect(page.getByRole("alert")).toHaveText("Couldn’t load runs.");
  await page.getByRole("button", { name: "Retry" }).press("Enter");

  await expect(page.getByRole("status")).toHaveText("Loading agent runs.");
  await expect(page.getByText("6 of 6 runs", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Runs", exact: true })).toBeFocused();
  await expect(page.getByRole("alert")).toBeHidden();
});

test("returns dialog focus to the visible run opener across the layout breakpoint", async ({ page }) => {
  await page.goto("/");
  const tableOpener = page.getByRole("table", { name: "Agent runs" })
    .getByRole("button", { name: "Open Release readiness" });
  const cardOpener = page.getByRole("list", { name: "Agent runs" })
    .getByRole("button", { name: "Open Release readiness" });
  const details = page.getByRole("dialog", { name: "Release readiness" });

  await tableOpener.press("Enter");
  await expect(details).toBeVisible();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.keyboard.press("Escape");
  await expect(details).toBeHidden();
  await expect(cardOpener).toBeFocused();
  await expectDetailsHistoryCleared(page);

  await cardOpener.press("Enter");
  await expect(details).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await details.getByRole("button", { name: "Close", exact: true }).click();
  await expect(details).toBeHidden();
  await expect(tableOpener).toBeFocused();
  await expectDetailsHistoryCleared(page);
});

test("keeps the 360 px layout within the viewport, including long repositories and logs", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(page.getByText("6 of 6 runs", { exact: true })).toBeVisible();
  await expect(page.getByText("northwind-international/warehouse-inventory-synchronization-service").filter({ visible: true })).toHaveCount(2);
  const documentWidth = () => page.locator("html").evaluate((root) => root.scrollWidth);
  expect(await documentWidth()).toBeLessThanOrEqual(360);

  const opener = page.getByRole("button", { name: "Open Legacy CSV export" });
  await expect(opener).toHaveAccessibleDescription(/legacy-reporting.*retire-csv-export.*Succeeded/);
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
  await expectDetailsHistoryCleared(page);

  await page.getByRole("combobox", { name: "Status" }).selectOption("queued");
  await expect(page.getByText("1 of 6 runs", { exact: true })).toBeVisible();
});

test("keeps the status badge in its column at tablet and drawer widths", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto("/");
  const table = page.getByRole("table", { name: "Agent runs", includeHidden: true });
  await expect(page.getByRole("combobox", { name: "Status" })).toBeVisible();
  await expect(table).toBeHidden();

  await page.setViewportSize({ width: 850, height: 900 });
  await expect(table).toBeVisible();
  const branch = table.getByText("fix/cart-totals", { exact: true });
  await branch.evaluate((element) => window.getSelection()?.selectAllChildren(element));
  await branch.dispatchEvent("click");
  await expect(page.getByRole("dialog")).toBeHidden();
  await branch.evaluate(() => window.getSelection()?.removeAllRanges());
  const scrollRegion = page.getByRole("region", { name: "Scrollable agent runs" });
  await scrollRegion.press("ArrowRight");
  await expect.poll(() => scrollRegion.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);

  await page.setViewportSize({ width: 1264, height: 900 });
  await page.getByRole("button", { name: "Open Checkout smoke tests" }).click();
  await expect(page.getByRole("dialog", { name: "Checkout smoke tests" })).toBeVisible();
  const badge = table.getByText("Succeeded", { exact: true }).first();
  expect(await badge.evaluate((element) => {
    const cell = element.closest("td")!;
    const padding = Number.parseFloat(getComputedStyle(cell).paddingRight);
    return element.getBoundingClientRect().right <= cell.getBoundingClientRect().right - padding;
  })).toBe(true);
  expect(await page.locator("html").evaluate((root) => root.scrollWidth)).toBeLessThanOrEqual(1264);
});

test("handles blank output, empty logs, and an invalid date", async ({ page }) => {
  await page.route(/\/src\/runs\/mock-runs\.ts(?:\?.*)?$/, (route) => route.fulfill({
    contentType: "application/javascript",
    body: `export async function loadRuns() {
      return [{
        id: "bad-date",
        name: "Check fixtures",
        repository: "demo",
        branch: "main",
        createdAt: "invalid-date",
        status: "succeeded",
        durationSeconds: 0,
        logs: [],
        result: "   "
      }];
    }`,
  }));
  await page.goto("/");
  await page.getByRole("button", { name: "Open Check fixtures" }).click();

  const details = page.getByRole("dialog", { name: "Check fixtures" });
  await expect(details.getByText("Unknown date", { exact: true })).toBeVisible();
  await expect(details.getByText("No logs available.", { exact: true })).toBeVisible();
  await expect(details.getByText("0s", { exact: true })).toBeVisible();
  await expect(details.getByRole("heading", { name: "Result" })).toBeHidden();
});

test("updates search immediately and announces only the settled count", async ({ page }) => {
  await page.goto("/");
  const status = page.getByRole("status");
  await expect(status).toHaveText("Showing 6 of 6 runs.");
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));

  const search = page.getByRole("searchbox", { name: "Search runs" });
  await search.fill("checkout-web");
  await expect(page.getByText("2 of 6 runs", { exact: true })).toBeVisible();
  await search.fill("documentation link check");
  await expect(page.getByText("1 of 6 runs", { exact: true })).toBeVisible();
  await expect(status).toHaveText("Showing 6 of 6 runs.");
  await page.clock.runFor(250);
  await expect(status).toHaveText("Showing 1 of 6 runs. Search: documentation link check.");

  await search.fill("release readiness");
  await expect(page.getByText("1 of 6 runs", { exact: true })).toBeVisible();
  await page.clock.runFor(250);
  await expect(status).toHaveText("Showing 1 of 6 runs. Search: release readiness.");
});

test("announces a new status filter even when the result count is unchanged", async ({ page }) => {
  await page.goto("/");
  const announcement = page.getByRole("status");
  await expect(announcement).toHaveText("Showing 6 of 6 runs.");
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));

  await page.getByRole("radio", { name: "Failed" }).press("Space");
  await expect(page.getByText("1 of 6 runs", { exact: true })).toBeVisible();
  await page.clock.runFor(250);
  await expect(announcement).toHaveText("Showing 1 of 6 runs. Status filter: Failed.");

  await page.getByRole("radio", { name: "Queued" }).press("Space");
  await expect(page.getByText("1 of 6 runs", { exact: true })).toBeVisible();
  await page.clock.runFor(250);
  await expect(announcement).toHaveText("Showing 1 of 6 runs. Status filter: Queued.");
});
