# Runforge

Runforge is a React dashboard for browsing and inspecting AI agent runs. The local mock service returns six runs after a short delay. Search matches run names and repositories, and can be combined with any status filter.

Sort runs by creation date or duration in either direction. Unknown values stay at the end. Share a filtered view with a URL such as `/?q=checkout-web&status=failed`.

## Run locally

Install Bun 1.3.14 and Node.js 24.

```sh
bun install --frozen-lockfile
bun run dev
```

Open the localhost URL printed by Vite. To check a production build, run `bun run build` and then `bun run preview`.

## Tests

```sh
bunx playwright install chromium
bun run test
```

The browser tests cover status filtering, combined search and reset, keyboard focus after clearing filters or retrying, optional run details, screen-reader announcement timing, and mobile and tablet layouts.

To try the error flow manually, add `?simulate=error` to the development URL. The first request will fail. Select **Retry** to load the six runs. The production dashboard uses the normal successful mock path.

GitHub Actions runs the frozen install, type check, production build, and Chromium tests for pull requests and pushes to the integration branch.

CI also smoke-tests the built bundle with Vite preview. To run that check locally, run `bun run build` followed by `bun run test:preview`.

The pull request check allows up to 700 changed text lines in total and 400 per commit. Added and deleted lines both count, including tests, documentation, and lockfiles.

## Project structure

- `src/runs/types/` contains the run model and component declarations, one per file.
- `src/runs/run.ts` defines run filtering.
- `src/runs/mock-runs.ts` contains the local data and Promise-based loader.
- `src/runs/RunsPage.tsx` owns the request, filters, and selected run.
- `src/runs/RunFilters.tsx`, `RunList.tsx`, and `RunDetails.tsx` handle controls, list rendering, and details.
- Component CSS Modules use BEM class names. `src/app.css` provides global styles and tokens.
- `tests/runs.spec.ts` verifies the primary flows in Chromium.
