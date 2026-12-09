import { defineConfig, devices } from "@playwright/test";

const PORT = 4322;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  // Tests run against the real static build, served from fixtures (no network, no Sanity).
  webServer: {
    command: `pnpm --filter @block-lab/web build && pnpm --filter @block-lab/web preview --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}/`,
    // Fixtures by default; `USE_FIXTURES=false pnpm test:e2e` runs the suite against the Sanity dataset.
    env: { USE_FIXTURES: process.env.USE_FIXTURES ?? "true" },
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
