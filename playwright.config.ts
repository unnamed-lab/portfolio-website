import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3187";

export default defineConfig({
  testDir: "./tests",
  timeout: 60000,
  use: { baseURL, reducedMotion: "reduce", screenshot: "only-on-failure" },
  webServer: { command: "pnpm start -H 127.0.0.1 -p 3187", url: baseURL, reuseExistingServer: false },
});
