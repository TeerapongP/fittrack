
import { defineConfig, devices } from "@playwright/test";
import { appUrl, serverCredentialCanary, testPort } from "./tests/setup/environment";

const uiTests = ["e2e/*.spec.ts", "tests/e2e/*.spec.ts"];
const visualTests = "**/visual.spec.ts";
const databaseTests = "**/supabase.spec.ts";
const includeVisuals = process.platform === "win32";
const includeSupabase = process.env.FITTRACK_E2E_SUPABASE === "1";

export default defineConfig({
  testDir: ".",
  testMatch: uiTests.map((pattern) => `**/${pattern}`),
  testIgnore: [visualTests, databaseTests, "**/node_modules/**"],
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  failOnFlakyTests: Boolean(process.env.CI),
  outputDir: "test-results",
  reporter: [
    ["line"],
    ["html", { open: "never" }],
    ["junit", { outputFile: "reports/junit.xml" }],
    ["./tests/helpers/summary-reporter.ts"],
  ],
  updateSnapshots: "none",
  snapshotPathTemplate: "{testDir}/tests/baselines/{projectName}/{arg}{ext}",
  use: {
    baseURL: appUrl,
    locale: "en-US",
    timezoneId: "Asia/Bangkok",
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "mobile-chrome", use: { ...devices["Pixel 7"] } },
    { name: "mobile-safari", use: { ...devices["iPhone 13"] } },
    ...(includeVisuals ? [{
      name: "visual-windows",
      testMatch: visualTests,
      testIgnore: [],
      use: { ...devices["Desktop Chrome"], deviceScaleFactor: 1 },
    }] : []),
    ...(includeSupabase ? [{
      name: "supabase-local",
      testMatch: databaseTests,
      testIgnore: [],
      retries: 0,
    }] : []),
  ],
  webServer: {
    command: `npm run dev -- --hostname 127.0.0.1 --port ${testPort}`,
    url: appUrl,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      FITTRACK_E2E: "1",
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
      SUPABASE_SERVICE_ROLE_KEY: serverCredentialCanary,
    },
  },
});
