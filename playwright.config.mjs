import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.mjs",
  workers: 1,
  use: {
    channel: process.env.BROWSER_CHANNEL || "chrome",
    baseURL: "http://127.0.0.1:5185",
    reducedMotion: "reduce",
    launchOptions: { args: ["--disable-gpu"] },
  },
});
