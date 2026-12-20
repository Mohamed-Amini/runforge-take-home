import { expect, test } from "@playwright/test";

test("sorts runs by date and duration in both directions", async ({ page }) => {
  await page.goto("/");
  const rows = page.getByRole("table", { name: "Agent runs" }).getByRole("button", { name: /^Open / });
  const sort = page.getByRole("combobox", { name: "Sort by" });
  const newestFirst = [
    "Release readiness",
    "Integration test suite",
    "Documentation link check",
    "Checkout smoke tests",
    "Production deployment",
    "Legacy CSV export",
  ];

  await expect(sort).toHaveValue("date-desc");
  await expect(rows).toHaveText(newestFirst);
  await sort.selectOption("date-asc");
  await expect(rows).toHaveText([...newestFirst].reverse());

  await sort.selectOption("duration-desc");
  await expect(rows).toHaveText([
    "Checkout smoke tests",
    "Production deployment",
    "Legacy CSV export",
    "Documentation link check",
    "Release readiness",
    "Integration test suite",
  ]);
  await sort.selectOption("duration-asc");
  await expect(rows).toHaveText([
    "Documentation link check",
    "Legacy CSV export",
    "Production deployment",
    "Checkout smoke tests",
    "Release readiness",
    "Integration test suite",
  ]);

  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByRole("combobox", { name: "Status" }).selectOption("succeeded");
  const cards = page.getByRole("list", { name: "Agent runs" }).getByRole("button");
  await expect(cards.first()).toHaveAccessibleName("Open Documentation link check");
  await sort.selectOption("duration-desc");
  await expect(cards.first()).toHaveAccessibleName("Open Production deployment");
});
