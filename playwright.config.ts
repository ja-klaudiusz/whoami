import { loadEnvConfig } from "@next/env";
import { defineConfig, devices } from "@playwright/test";

// The tests read the environment the site was built with, as Next loads it:
// https://nextjs.org/docs/app/guides/environment-variables#test-environment-variables
loadEnvConfig(process.cwd());

const port = 4300;
const baseURL = `http://127.0.0.1:${port}`;

// The tests run on the exported site, as visitors get it. Build it first with `npm run build`.
export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: true,
  forbidOnly: true,
  reporter: "list",
  use: { baseURL },
  projects: [
    { name: "chrome", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "firefox", use: { ...devices["Desktop Firefox"], viewport: { width: 1440, height: 900 } } },
    { name: "safari", use: { ...devices["Desktop Safari"], viewport: { width: 1440, height: 900 } } },
    { name: "android", use: { ...devices["Pixel 7"] } },
    { name: "iphone", use: { ...devices["iPhone 15"] } },
  ],
  webServer: { command: `node scripts/server.mts ${port}`, url: baseURL, reuseExistingServer: false },
});
