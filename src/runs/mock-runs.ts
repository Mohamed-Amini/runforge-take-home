import type { Run } from "./types/run.interface";

const MOCK_RUNS: readonly Run[] = [
  {
    id: "run-2048",
    name: "Release readiness",
    repository: "northwind-international/warehouse-inventory-synchronization-service",
    branch: "main",
    createdAt: "2026-12-19T16:40:00.000Z",
    status: "queued",
    logs: [
      "Queued by the scheduled release workflow.",
      "Waiting for an available Linux runner.",
    ],
  },
  {
    id: "run-2047",
    name: "Integration test suite",
    repository: "northwind-international/warehouse-inventory-synchronization-service",
    branch: "release/2026.12",
    createdAt: "2026-12-19T16:34:00.000Z",
    status: "running",
    logs: [
      "Checked out release/2026.12 at commit 8f3c2a1.",
      "Running API integration tests against staging.",
    ],
  },
  {
    id: "run-2046",
    name: "Documentation link check",
    repository: "northwind-international/developer-docs",
    branch: "main",
    createdAt: "2026-12-19T16:29:00.000Z",
    status: "succeeded",
    durationSeconds: 0,
    logs: [
      "No documentation changes detected.",
      "Skipped link validation because there was nothing to publish.",
    ],
  },
  {
    id: "run-2045",
    name: "Checkout smoke tests",
    repository: "acme-retail/checkout-web",
    branch: "fix/cart-totals",
    createdAt: "2026-12-19T16:12:00.000Z",
    status: "failed",
    durationSeconds: 184,
    logs: [
      "Running Playwright checkout smoke tests.",
      "FAIL checkout.spec.ts:42 expected cart total to equal 84.00.",
      "Result: 2 failed, 14 passed.",
    ],
    result: "2 tests failed; see logs for details.",
  },
  {
    id: "run-2044",
    name: "Production deployment",
    repository: "acme-retail/checkout-web",
    branch: "main",
    createdAt: "2026-12-19T15:48:00.000Z",
    status: "succeeded",
    durationSeconds: 143,
    logs: [
      "Built checkout-web release 2026.12.0.",
      "Deployed to production and passed health checks.",
    ],
    result: "Release 2026.12.0 deployed to production.",
  },
  {
    id: "run-2043",
    name: "Legacy CSV export",
    repository: "acme-retail/legacy-reporting",
    branch: "chore/retire-csv-export",
    createdAt: "2026-12-19T15:15:00.000Z",
    status: "succeeded",
    durationSeconds: 67,
    logs: [
      "Exporting the full order history for 2019-2025 to CSV.",
      "Wrote 428,391 rows to s3://acme-retail-exports/legacy/orders-2026-12-19.csv and verified the output checksum.",
    ],
    result: "Export completed with 428,391 rows.",
  },
];

export function loadRuns(): Promise<readonly Run[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(MOCK_RUNS), 350);
  });
}
