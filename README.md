# Runforge

Runforge is a local dashboard for reviewing agent runs. It uses React, TypeScript, Vite, and BEM-named CSS Modules. A front-end mock service returns six runs after about 350 ms in four states: Queued, Running, Succeeded, and Failed. No credentials or backend setup are required.

[Open the live demo](https://mohamed-amini.github.io/runforge-take-home/)

## Run locally

Start in the extracted project directory with Bun 1.3.14 and Node.js 24.

```sh
bun install --frozen-lockfile
bun run dev
```

Open the URL printed by Vite. For the production build:

```sh
bun run build
bun run preview
```

## Reviewer path

- Search run names and repositories case-insensitively, then combine the query with a status. The verified URL `/?q=checkout-web&status=failed` returns Checkout smoke tests. Search and status restore after reload and browser Back/Forward. Sort choices are newest first, oldest first, longest duration, and shortest duration, with unknown values last. The sort choice stays in memory and resets on page reload; it is not stored in the URL.
- Open a row or card to inspect its metadata, logs, and Result when present. At 360 px the table becomes cards and remains within the viewport. Keyboard support covers Tab to the controls, Arrow keys for the desktop Status radio group, Space or Arrow keys for the mobile Status select, Enter to open a run, and Escape or the Close button to dismiss details. Browser Back also closes details while keeping the active filters and returning focus to the opener. A real screen reader was not tested.
- A no-match search shows an empty state. Clear filters resets search and status and returns focus to search. The loading panel is visible during the mock delay. In development, `/?simulate=error` fails the first request and Retry then loads the runs. The production build ignores that flag.

## Verification

```sh
bunx playwright install chromium
bun run test
bun run build
bun run test:preview
```

There are 17 browser tests and one built-bundle smoke test. The test commands start their own strict-port servers. CI runs the frozen install, `bun run build` with its type check, and both suites. Pull requests are capped at 700 changed text lines total and 400 per non-merge commit, counting additions and deletions. See the [CI workflow](.github/workflows/ci.yml).

## Architecture

[RunsPage.tsx](src/runs/RunsPage/RunsPage.tsx) owns the request, filters, sort, and selection. It loads the mock data from [mock-runs.ts](src/runs/mock-runs.ts), applies the functions in [run.ts](src/runs/run.ts), and renders the results.

- [useRunFilters.ts](src/runs/useRunFilters.ts) syncs search and status with URL history.
- [RunFilters.tsx](src/runs/RunFilters/RunFilters.tsx), [RunList.tsx](src/runs/RunList/RunList.tsx), and [RunDetails.tsx](src/runs/RunDetails/RunDetails.tsx) render controls, list rows and cards, and the selected run.
- [StatePanel.tsx](src/components/StatePanel/StatePanel.tsx) covers loading, error, and empty states.
- Each component folder keeps its TSX, CSS Module when needed, and component props type together. Shared run types remain in [src/runs/types](src/runs/types).
- Tests are in [tests/runs.spec.ts](tests/runs.spec.ts), [tests/run-sort.spec.ts](tests/run-sort.spec.ts), [tests/run-url-filters.spec.ts](tests/run-url-filters.spec.ts), [tests/header.spec.ts](tests/header.spec.ts), and [tests/production.smoke.ts](tests/production.smoke.ts). The [AI usage log](AI_LOG.md) records prompts and corrections.

Flow: load mock runs, filter and sort them in memory, render the list, then open the selected run in a dialog.
