import { defineConfig, devices } from "@playwright/test";

const PORT = 4324;

/**
 * Screenshot diffs per block × brand (from /lab/blocks).
 * Baselines are platform-specific (fonts render differently per OS), so they
 * are generated and compared locally: `pnpm test:visual` (`--update-snapshots`
 * after an intended change). Not part of CI.
 */
export default defineConfig({
  testDir: "./tests/visual",
  snapshotPathTemplate: "{testDir}/__screenshots__/{platform}/{arg}{ext}",
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices["Desktop Chrome"],
    viewport: { width: 1600, height: 1000 },
  },
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: "disabled" } },
  webServer: {
    command: `pnpm --filter @block-lab/web build && pnpm --filter @block-lab/web preview --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}/`,
    env: { USE_FIXTURES: "true" },
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
