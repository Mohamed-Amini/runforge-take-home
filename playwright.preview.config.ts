import { defineConfig } from "@playwright/test";

const port = 4180;
const origin = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/production.smoke.ts",
  use: { baseURL: origin, viewport: { width: 1440, height: 900 } },
  webServer: {
    command: `bun run preview --host 127.0.0.1 --port ${port} --strictPort`,
    url: origin,
    reuseExistingServer: false,
  },
});
