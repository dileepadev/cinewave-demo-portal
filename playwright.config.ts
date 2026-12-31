import { defineConfig, devices } from "@playwright/test";

/** Runs against all of CineWave: `docker compose up --build` in the core API's folder. */
export default defineConfig({
  testDir: "e2e",
  // The tests share the demo account and its seats.
  workers: 1,
  timeout: 45_000,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: process.env.PORTAL_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
