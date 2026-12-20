import { defineConfig, devices } from "@playwright/test";

// End-to-end tests drive a real browser against the real app and the local
// Supabase database (start it first: npm run db:start).
const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI, // a stray test.only fails CI instead of skipping everything else
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    // Players join from their phones, so test a phone-sized screen too.
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // Test the production build, the same thing that gets deployed.
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
