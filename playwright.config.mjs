import { defineConfig } from "@playwright/test";

export default defineConfig({
  projects: [
    { name: "design-system", testDir: "./design-system/tests/browser" },
    { name: "angular", testDir: "./ng-ui-kit/tests/browser", workers: 1 },
  ],
  workers: 2,
  timeout: 120000,
  outputDir: ".tmp/browser-results",
  reporter: "list",
  use: { browserName: "chromium", headless: true },
});
