import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3014";

const isCI = process.env.CI !== undefined && process.env.CI !== "";

export default defineConfig({
  testDir: "./test/e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: false,
  forbidOnly: isCI,
  retries: 0,
  workers: 1,
  timeout: 30_000,
  reporter: isCI ? "github" : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chrome",
      use: {
        ...devices["Desktop Chrome"],
        channel: "chrome",
        launchOptions: { args: ["--enable-features=WebMCP,WebMCPTesting"] },
      },
    },
  ],
  webServer: [
    {
      command: "python3 -u -m http.server 0 --bind 127.0.0.1 --directory test/fixtures/resume",
      // Playwright exports named captures to subsequent servers, including the build.
      wait: { stdout: /(?<RESUME_API_URL>http:\/\/127\.0\.0\.1:\d+)\//u },
    },
    {
      command: "pnpm build && pnpm start --hostname 127.0.0.1 --port 3014",
      url: baseURL,
      reuseExistingServer: false,
      stdout: "pipe",
      timeout: 180_000,
    },
  ],
});
