import { defineConfig, devices } from "@playwright/test";
import site from "./src/data/site.json";

const base = `http://localhost:4173${new URL(site.url).pathname.replace(/\/$/, "")}/`;

/** Tests run against the static export in out/, so run `npm run build` first. */
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: 6,
  timeout: 20_000,
  reporter: "list",
  use: { baseURL: base, locale: "ar-EG" },
  webServer: { command: "npm run preview", url: base, reuseExistingServer: true },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
});
