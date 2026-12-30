import { testDatabase } from "./database.mjs";
import { test, expect } from "@playwright/test";
import { api } from "../server.mjs";
import express from "express";
import { once } from "node:events";
let server, db;
test.beforeAll(async () => {
  process.env.NA_TEST = "1";
  db = await testDatabase();
  server = api(db).use(express.static("dist")).listen(5185, "127.0.0.1");
  await once(server, "listening");
});
test.afterAll(async () => {
  server.close();
  await db.end();
});
test.beforeEach(async ({ page }) => {
  await page.route("https://**/*", (r) => r.abort());
  await page.goto("/?utm_source=test&offer=b2b");
  await expect(page.locator("h1")).toContainText("business visits");
});
test("both carousels advance, wrap and pause independently", async ({
  page,
}) => {
  const cards = page.locator("#problems");
  await expect(
    page.locator(".lucide-mouse-pointer-2, .lucide-sparkles, .lucide-star"),
  ).toHaveCount(0);
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await expect(cards.locator(".actions span")).toHaveText("1 / 3");
  await expect(cards.getByLabel("Pause carousel")).toBeVisible();
  const steps = page.locator("#process");
  await steps.locator(".timeline button").last().click();
  await expect(steps.locator("small")).toHaveText("Step 6 / 6");
  for (const group of [2, 3, 1]) {
    await expect(cards.locator(".actions span")).toHaveText(group + " / 3", {
      timeout: 10000,
    });
    if (group === 2) {
      await expect(steps.locator("small")).toHaveText("Step 1 / 6", {
        timeout: 9000,
      });
      await steps.getByLabel("Pause process carousel").click();
      await steps.getByText("Next step").click();
    }
    await expect(steps.locator("small")).toHaveText("Step 2 / 6");
  }
  await cards.getByLabel("Pause carousel").click();
  await cards.getByLabel("Previous problems").click();
  await expect(cards.getByLabel("Play carousel")).toBeVisible();
  await expect(cards.locator(".actions span")).toHaveText("3 / 3");
  await cards.getByLabel("Next problems").click();
  await expect(cards.locator(".actions span")).toHaveText("1 / 3");
});
test("comparison sweeps back and forth and supports manual control", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const slider = page.locator(".compare input");
  const position = async () => Number(await slider.inputValue());
  await slider.scrollIntoViewIfNeeded();
  await expect(
    page.getByRole("button", { name: "Play comparison" }),
  ).toBeVisible();
  await expect(slider).toHaveValue("44");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(position, { timeout: 8000 }).toBeGreaterThan(75);
  await expect.poll(position, { timeout: 8000 }).toBeLessThan(65);
  await slider.press("Home");
  await expect(slider).toHaveValue("0");
  await page.getByRole("button", { name: "Play comparison" }).click();
  await expect.poll(position).toBeGreaterThan(5);
  await page.getByRole("button", { name: "Pause comparison" }).click();
  await expect(
    page.getByRole("button", { name: "Play comparison" }),
  ).toBeVisible();
});
test("responsive layout, portfolio, slider and editing", async ({ page }) => {
  for (const width of [
    1920, 1600, 1440, 1366, 1280, 1024, 768, 430, 390, 375, 360, 320,
  ]) {
    await page.setViewportSize({ width, height: 850 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await page.click(".menu");
  await page.click('nav a[href="#work"]');
  await page.locator(".compare input").press("ArrowRight");
  await expect(page.locator(".compare input")).toHaveValue("45");
  await page.click(".tabs>button:nth-child(2)");
  await page.click(".brief button");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  const next = () => click("Continue");
  await click("Startup");
  await next();
  await next();
  await next();
  await click("Custom code");
  await click("Skip technology questions");
  await next();
  await click("I’m flexible");
  await click("Within 1 month");
  await next();
  await page.fill("[name=name]", "Alex Example");
  await page.fill("[name=email]", "alex@example.org");
  await click("Email");
  await click("Review answers");
  await click("Edit Business");
  await click("Small business");
  await next();
  await expect(page.locator(".survey")).toContainText("Dew Form");
  await expect(page.locator(".review").first()).toContainText("Small business");
  await page.click("button[type=submit]");
  await expect(page.locator("[role=status]")).toContainText("Thank you");
});
test("callback bypasses technical steps and retries failed delivery", async ({
  page,
}) => {
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await click("Request a call");
  await click("Charity or non-profit");
  for (let i = 0; i < 3; i++) await click("Continue");
  await page.fill("input[name=name]", "Alex Example");
  await page.fill("input[name=email]", "alex@example.org");
  await click("Review answers");
  await expect(page.locator("[role=alert]")).toBeVisible();
  await page.fill("[name=phone]", "+44 20 7946 0123");
  await click("Review answers");
  await page.route("**/api/enquiries", (r) => r.fulfill({ status: 503 }), {
    times: 1,
  });
  await click("Request my callback");
  await expect(page.locator("[role=alert]")).toBeVisible();
  const request = page.waitForRequest("**/api/enquiries");
  await click("Request my callback");
  const data = (await request).postDataJSON();
  expect(data.attribution).toEqual({});
  expect(data.tech).toBe("");
  await expect(page.locator("[role=status]")).toContainText("Thank you");
});
test("consent and optional site URL", async ({ page }) => {
  await page.getByRole("button", { name: "Cookie preferences" }).click();
  await page.getByText("Reject optional").click();
  expect(
    await page.evaluate(
      () => document.querySelectorAll('script[src*="googletagmanager"]').length,
    ),
  ).toBe(0);
  await page.getByText("Revamp my website").click();
  await page.getByRole("button", { name: "Startup", exact: true }).click();
  const next = () => page.locator("form button[type=submit]").click();
  await next();
  await page.getByRole("button", { name: "Yes", exact: true }).click();
  await page.fill("input[name=url]", "invalid");
  await next();
  await expect(page.locator("[role=alert]")).toBeVisible();
  await page.fill("input[name=url]", "");
  await next();
  await expect(page.locator("legend").first()).toContainText("What kind");
});
