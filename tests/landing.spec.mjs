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
test("Website Check rotates without controls and Process pauses independently", async ({
  page,
}) => {
  const cards = page.locator("#problems");
  await expect(
    page.locator(".lucide-mouse-pointer-2, .lucide-sparkles, .lucide-star"),
  ).toHaveCount(0);
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  const current = cards.locator('.four[aria-hidden="false"] h3').first();
  const steps = page.locator("#process");
  await expect(cards.getByRole("button")).toHaveCount(0);
  await expect(cards.locator(".pill")).toHaveText("Website check");
  await expect(cards.locator(".actions")).toHaveCount(0);
  await expect(current).toHaveText("Your site looks dated");
  await page.clock.fastForward(2400);
  await expect(current).toHaveText("Your site looks dated");
  await page.clock.fastForward(650);
  await expect(current).toHaveText("Mobile feels awkward");
  await steps.locator(".timeline button").last().click();
  await page.clock.fastForward(3000);
  await expect(current).toHaveText("Updates take too long");
  const title = steps.locator(".step-copy h3");
  await expect(title).toHaveText("Ongoing support");
  await page.clock.fastForward(2000);
  await expect(title).toHaveText("Discovery");
  await page.clock.fastForward(1000);
  await expect(current).toHaveText("Your site looks dated");
  await page.clock.fastForward(4000);
  await expect(title).toHaveText("Strategy & planning");
  await steps.getByLabel("Pause process carousel").click();
  await steps.getByText("Next step").click();
  await page.clock.fastForward(6100);
  await expect(title).toHaveText("Design");
  await steps.getByRole("button", { name: "5 Testing & launch" }).click();
  await expect(title).toHaveText("Testing & launch");
  await expect(steps).not.toContainText(/Step \d+ \/ 6/);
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
    page.getByRole("button", { name: /^(Play|Pause) comparison$/ }),
  ).toHaveCount(0);
  await expect(slider).toHaveValue("44");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(position, { timeout: 8000 }).toBeGreaterThan(75);
  await expect.poll(position, { timeout: 8000 }).toBeLessThan(65);
  await slider.press("Home");
  await expect(slider).toHaveValue("0");
  await slider.press("ArrowRight");
  await expect(slider).toHaveValue("1");
});
test("previews follow browser width and preserve manual choices", async ({
  page,
}) => {
  const resize = (width) => page.setViewportSize({ width, height: 850 });
  const portfolio = page.locator("#work");
  await resize(390);
  await page.reload();
  await expect(page.locator(".device.mobile")).toHaveCount(2);
  await expect(portfolio.getByLabel("Mobile preview")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await portfolio.getByLabel("Desktop preview").click();
  await portfolio.getByRole("button", { name: "Beauty" }).click();
  await resize(760);
  await expect(portfolio.locator(".device.mobile")).toHaveCount(0);
  await expect(page.locator(".compare.mobile")).toHaveCount(1);
  await resize(761);
  await expect(page.locator(".device.mobile")).toHaveCount(0);
  await expect(portfolio.getByLabel("Desktop preview")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await resize(760);
  await expect(page.locator(".device.mobile")).toHaveCount(2);
  await expect(
    portfolio.getByRole("button", { name: "Beauty" }),
  ).toHaveAttribute("aria-pressed", "true");
});
test("navbar effects run on activation only", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const services = page.locator('nav a[href="#services"]');
  const quote = page.locator("header .btn");
  await services.hover();
  await expect(services).not.toHaveAttribute("aria-current");
  const underline = () =>
    services.evaluate((link) => getComputedStyle(link, "::after").transform);
  expect(await underline()).toBe("matrix(0, 0, 0, 1, 0, 0)");
  await quote.hover();
  await expect(quote).toHaveCSS("transform", "none");
  await services.click();
  await expect(services).toHaveAttribute("aria-current", "location");
  await expect.poll(underline).toBe("matrix(1, 0, 0, 1, 0, 0)");
  await page.locator("#services").scrollIntoViewIfNeeded();
  await page.locator("#process").scrollIntoViewIfNeeded();
  await expect(services).toHaveAttribute("aria-current", "location");
  await page.locator('nav a[href="#why"]').press("Enter");
  await expect(page).toHaveURL(/#why$/);
});
test("original navigation links work on desktop and mobile", async ({
  page,
}) => {
  const nav = page.getByRole("navigation", { name: "Main" });
  const labels = ["Our work", "Services", "Why us", "Process", "Reviews", "Contact"];
  await page.setViewportSize({ width: 768, height: 800 });
  await expect(nav.getByRole("link")).toHaveText(labels);
  await nav.getByText("Services").click();
  await expect(nav.getByText("Services")).toHaveAttribute(
    "aria-current",
    "location",
  );
  await page.setViewportSize({ width: 390, height: 800 });
  await page.locator(".menu").click();
  await expect(nav.getByRole("link")).toHaveText(labels);
  await expect(nav.getByText("Our work")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(nav).toBeHidden();
  await expect(page.locator(".menu")).toBeFocused();
  await page.locator(".menu").click();
  await nav.getByText("Contact").click();
  await expect(nav).toBeHidden();
  await expect(page.locator("#quote")).toBeInViewport();
  await page.locator("header .brand").click();
  await page.locator("header .btn").click();
  await expect(page.locator("#quote form")).toBeInViewport();
});
test("client logos precede the design concepts and reviews follow the process", async ({ page }) => {
  const logos = page.locator('.brands-list[aria-hidden="false"] img');
  await expect(logos).toHaveCount(12);
  await expect.poll(() => logos.evaluateAll(images => images.every(img => img.naturalWidth > 0 && img.alt))).toBe(true);
  await expect(page.locator(".brands ~ #work .heading")).toContainText("fictional business");
  await expect(page.locator("#process + #reviews + #quote")).toHaveCount(1);
});
test("client reviews resize, wrap and support keyboard navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const section = page.locator("#reviews");
  const row = section.locator(".testimonials");
  const cards = row.locator('figure[aria-hidden="false"]');
  await page.locator('nav a[href="#reviews"]').click();
  await expect(section).toBeInViewport();
  await expect(cards).toHaveCount(9);
  await expect(cards.first()).toContainText("Radhica Khemka");
  await expect(section.getByRole("button")).toHaveCount(0);
  await expect(row.getByRole("img", { name: "4.5 out of 5 stars" })).toHaveCount(1);
  for (const [width, count] of [[1280, 4], [768, 2], [320, 1]]) {
    await page.setViewportSize({ width, height: 850 });
    await section.scrollIntoViewIfNeeded();
    await expect(cards.nth(count - 1)).toBeInViewport({ ratio: 0.98 });
    await expect(cards.nth(count)).not.toBeInViewport();
    await row.press("ArrowLeft");
    await expect(cards.last()).toBeInViewport({ ratio: 0.98 });
    await row.press("ArrowRight");
    await expect(cards.first()).toBeInViewport({ ratio: 0.98 });
  }
});
test("client reviews advance one card every three seconds", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.mouse.move(0, 0);
  await page.locator("#reviews").scrollIntoViewIfNeeded();
  const row = page.locator(".testimonials");
  await expect(row).toBeInViewport();
  await row.hover();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.runFor(2800);
  await expect(row.locator("figure").first()).toBeInViewport({ ratio: 0.98 });
  await page.clock.runFor(500);
  await expect(row.locator("figure").nth(4)).toBeInViewport({ ratio: 0.98 });
  await row.focus();
  await page.clock.fastForward(6200);
  await expect(row.locator("figure").nth(1)).toBeInViewport({ ratio: 0.98 });
  await expect(row.locator("figure").nth(5)).not.toBeInViewport();
});
test("industry options stay aligned and support custom entries", async ({
  page,
}) => {
  await page.locator("header .btn").click();
  const field = page.locator("#industry");
  const toggle = page.getByLabel("Toggle industry options");
  const list = page.locator("#industries");
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await field.click();
    await expect(list.getByRole("option")).toHaveCount(16);
    await field.click();
    await expect(list).toBeHidden();
    await toggle.click();
    await expect(list).toBeVisible();
    await expect(list.getByRole("option")).toHaveCount(16);
    expect(
      await list.evaluate((el) => el.scrollHeight <= el.clientHeight),
    ).toBe(true);
    await expect(page.locator(".survey .actions")).toBeInViewport({ ratio: 1 });
    const [box, menu] = await page
      .locator("#industry, #industries")
      .evaluateAll((elements) =>
        elements.map((element) => element.getBoundingClientRect().toJSON()),
      );
    expect(menu.x).toBe(box.x);
    expect(menu.width).toBe(box.width);
    expect(menu.y).toBeGreaterThanOrEqual(box.y + box.height);
    await toggle.click();
    await expect(list).toBeHidden();
  }
  await field.fill("tech");
  await field.press("ArrowDown");
  await field.press("Enter");
  await expect(field).toHaveValue("Technology");
  await field.fill("Airlines");
  await field.press("Escape");
  await expect(field).toHaveValue("Airlines");
});
test("quick contact clears the intro on short phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await expect(page.locator(".sticky")).toBeHidden();
  await expect(page.locator(".navwrap .whatsapp")).toBeVisible();
  await page.locator(".brands").evaluate((el) => el.scrollIntoView());
  await expect(page.locator(".sticky .whatsapp")).toBeVisible();
  await expect(page.locator(".sticky .btn")).toBeVisible();
});

test("WhatsApp stays reachable across the enquiry section", async ({ page }) => {
  const chat = page.getByRole("link", { name: "Chat with us on WhatsApp" });
  for (const width of [1366, 1001, 850, 390, 320]) {
    await page.setViewportSize({ width, height: 720 });
    for (const selector of [".hero", "#quote form", "footer"]) {
      await page.locator(selector).evaluate((el) => el.scrollIntoView());
      await expect(chat).toHaveCount(1);
      await expect(chat).toHaveAttribute("href", /^https:\/\/wa\.me\/\d+$/);
      await chat.click({ trial: true });
      if (selector === "#quote form") {
        await expect(page.locator("#quote .actions .btn")).toBeInViewport();
        await page.locator("#quote .actions .btn").click({ trial: true });
      }
    }
  }
});
test("responsive layout, portfolio, slider and editing", async ({ page }) => {
  await expect(page.locator("#work + #services article")).toHaveCount(6);
  await expect(page.locator("#services + section .compare")).toHaveCount(1);
  for (const width of [
    1920, 1600, 1440, 1366, 1280, 1024, 768, 430, 390, 375, 360, 320,
  ]) {
    await page.setViewportSize({ width, height: 850 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await page.click(".menu");
  await page.getByRole("link", { name: "Our work", exact: true }).click();
  await page.locator(".compare input").press("ArrowRight");
  await expect(page.locator(".compare input")).toHaveValue("45");
  await page.click(".tabs>button:nth-child(2)");
  await page.click(".brief button");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  const next = () => click("Continue");
  await click("Startup");
  await next();
  await click("Currently offline");
  await next();
  await next();
  await next();
  await expect(page.locator("#quote [role=alert]")).toContainText("platform");
  await click("Custom code");
  await next();
  await expect(page.locator("#quote [role=alert]")).toContainText("technology");
  await click("Recommend a technology");
  await next();
  await next();
  await expect(page.locator("#skip-message")).toContainText(
    "without website features",
  );
  await click("Add details");
  await expect(page.locator("#quote textarea")).toBeVisible();
  await next();
  await click("Skip for now");
  await click("I’m flexible");
  await click("Within a month");
  await next();
  await page.fill("[name=name]", "Alex Example");
  await page.fill("[name=email]", "alex@example.org");
  const code = page.getByRole("button", { name: /^Country code/ });
  await expect(code).toHaveAccessibleName("Country code UK +44");
  await code.click();
  await expect(page.locator("#dial-codes button")).toHaveCount(4);
  await code.press("Escape");
  await expect(code).toHaveAttribute("aria-expanded", "false");
  await code.click();
  await click("India +91");
  await expect(code).toHaveAccessibleName("Country code India +91");
  await page.fill("[name=phone]", "9876543210");
  await click("Email");
  await click("Review answers");
  await expect(page.locator(".survey")).toContainText("+919876543210");
  await expect(page.locator(".survey")).toContainText("I’m flexible");
  await click("Edit Business");
  await click("Small business");
  await next();
  await expect(page.locator(".survey")).toContainText("Dew Form");
  await expect(page.locator(".review").first()).toContainText("Small business");
  await page.click("#quote button[type=submit]");
  await expect(page.locator("[role=status]")).toContainText("Thank you");
});
test("callback bypasses technical steps and retries failed delivery", async ({
  page,
}) => {
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await click("Request a call");
  await click("Charity or non-profit");
  await click("Continue");
  await click("Currently offline");
  await click("Continue");
  await click("Continue");
  await click("Continue");
  await expect(page.locator("#quote [role=alert]")).toHaveCount(2);
  await click("Under £500");
  await click("Right now");
  await click("Continue");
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
  expect(data.phone).toBe("+442079460123");
  expect(data.attribution).toEqual({});
  expect(data.tech).toBe("");
  await expect(page.locator("[role=status]")).toContainText("Thank you");
});
test("FAQ retrieves answers, opens sources and works offline on mobile", async ({
  page,
}) => {
  await page.evaluate(() =>
    Object.defineProperty(window, "LanguageModel", { value: undefined }),
  );
  const panel = page.locator("#faq");
  const input = panel.getByRole("textbox");
  await input.fill("Do you work with Shopify?");
  await input.press("Enter");
  await expect(panel.locator(".faq-reply")).toContainText("WooCommerce");
  await panel.locator(".faq-reply button").first().click();
  await expect(panel.locator("details[open]")).toContainText("Shopify");
  await panel.getByText("Show fewer questions").click();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.route("**/api/faq", (route) => route.abort());
  await input.fill("What is the weather today?");
  await input.press("Enter");
  await expect(panel.getByText(/couldn’t find/)).toBeVisible();
  await input.fill("");
  await panel.getByText("How much will it cost?").click();
  await expect(panel.locator(".faq-reply")).toContainText("price depends");
  expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});
test("FAQ uses available browser generation with matching context", async ({
  page,
}) => {
  await page.evaluate(() =>
    Object.defineProperty(window, "LanguageModel", {
      value: {
        availability: async () => "available",
        create: async ({ initialPrompts }) => ({
          prompt: async () =>
            initialPrompts[0].content.includes("milestones")
              ? "We agree milestones with you."
              : "UNKNOWN",
          destroy() {},
        }),
      },
    }),
  );
  await page.locator("#faq").getByText("How long will it take?").click();
  await expect(page.locator(".faq-reply")).toContainText("AI answer");
  await expect(page.locator(".faq-reply")).toContainText(
    "We agree milestones with you.",
  );
});
test("consent and required redesign URL", async ({ page }) => {
  await page.getByRole("button", { name: "Cookie preferences" }).click();
  await page.getByText("Reject optional").click();
  expect(
    await page.evaluate(
      () => document.querySelectorAll('script[src*="googletagmanager"]').length,
    ),
  ).toBe(0);
  await page.getByText("Revamp my website").click();
  await page.getByRole("button", { name: "Startup", exact: true }).click();
  const next = () => page.locator("#quote form button[type=submit]").click();
  await next();
  await expect(page.locator("#quote")).not.toContainText("Do you currently");
  await page.getByRole("button", { name: "Appearance", exact: true }).click();
  await page.fill("input[name=url]", "invalid");
  await next();
  await expect(page.locator("[role=alert]")).toBeVisible();
  await page.fill("input[name=url]", "");
  await next();
  await expect(page.locator("#quote [role=alert]")).toContainText("address");
  await page.fill("input[name=url]", "https://example.org");
  await next();
  await expect(page.locator("legend").first()).toContainText("What kind");
});
test("maintenance combines with services, validates and saves the right answers", async ({
  page,
}) => {
  test.setTimeout(60000);
  const form = page.locator("#quote form");
  const button = (name) => form.getByRole("button", { name, exact: true });
  const choose = (name) => button(name).click();
  const next = () => choose("Continue");
  const link = form.locator("[name=url]");
  const errors = form.getByRole("alert");
  await page.locator("header .btn").click();
  await next();
  await expect(errors).toHaveCount(1);
  await choose("Startup");
  await next();
  await next();
  await expect(errors).toHaveCount(1);
  await choose("Website maintenance");
  await expect(link).toBeVisible();
  await expect(button("Complete revamp")).toHaveCount(0);
  await next();
  await expect(errors).toHaveCount(2);
  await choose("Monthly");
  await choose("A new website");
  await expect(link).toHaveCount(0);
  await expect(button("Currently offline")).toHaveCount(0);
  await expect(button("Complete revamp")).toHaveCount(0);
  await expect(button("Website maintenance")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await choose("Website maintenance");
  await expect(button("Yes I have")).toHaveCount(0);
  await choose("Custom functionality");
  await expect(button("No")).toHaveCount(0);
  await choose("Yes I have");
  await expect(link).toBeVisible();
  await choose("Currently offline");
  await expect(link).toHaveCount(0);
  await choose("A new website");
  await choose("Redesign my website");
  await choose("Website maintenance");
  await choose("Yearly");
  await expect(button("Complete revamp")).toBeVisible();
  await choose("Improve my website");
  await expect(button("Yes I have")).toHaveCount(0);
  await link.fill("https://example.org");
  await next();
  await expect(errors).toContainText("improvement");
  await choose("Mobile experience");
  await next();
  await next();
  await expect(errors).toHaveCount(1);
  await form.locator(".options button").first().click();
  await next();
  await choose("Recommend a platform");
  await next();
  await next();
  await expect(form.getByRole("alert")).toContainText(
    "reference websites or website features",
  );
  await choose("Skip for now");
  await choose("£500 – £2,000");
  await next();
  await expect(errors).toContainText("start time");
  await choose("In a week");
  await next();
  await expect(form.locator("[name=websiteFax]")).toBeHidden();
  await form.locator("[name=name]").fill("Alex Example");
  await form.locator("[name=email]").fill("alex@example.org");
  await choose("Email");
  await choose("Review answers");
  await expect(errors).toContainText("valid UK");
  const phone = form.locator("[name=phone]");
  await form.getByRole("button", { name: /^Country code/ }).click();
  await choose("USA +1");
  await phone.fill("4");
  const box = await phone.boundingBox();
  await phone.pressSequentially("155552671");
  await expect(phone).toHaveValue("4155552671");
  expect(await phone.boundingBox()).toEqual(box);
  await choose("Review answers");
  await expect(form).toContainText("Website maintenance (Yearly)");
  const request = page.waitForRequest("**/api/enquiries");
  await form.locator("[type=submit]").click();
  expect((await request).postDataJSON()).toMatchObject({
    need: "Improve my website",
    maintenance: "Yearly",
    current: "",
    changes: ["Mobile experience"],
    url: "https://example.org",
    phone: "+14155552671",
    budget: "£500 – £2,000",
    timeline: "In a week",
  });
  await expect(form.getByRole("status")).toContainText("Thank you");
});
test("new websites never ask for an existing link, even after switching services", async ({
  page,
}) => {
  const form = page.locator("#quote form");
  const click = (name) =>
    form.getByRole("button", { name, exact: true }).click();
  await page.locator("header .btn").click();
  await click("Startup");
  await click("Continue");
  await click("A new website");
  await expect(form).not.toContainText("Do you currently have a website?");
  await expect(form.locator("[name=url]")).toHaveCount(0);
  await click("Continue");
  await expect(form.locator("h3")).toHaveText("Website type");
  await click("Back");
  await click("Improve my website");
  await form.locator("[name=url]").fill("invalid");
  await click("Appearance");
  await click("Continue");
  await expect(form.getByRole("alert")).toBeVisible();
  await click("A new website");
  await expect(form.getByRole("alert")).toHaveCount(0);
  await expect(form.locator("[name=url]")).toHaveCount(0);
  await click("Website maintenance");
  await click("Yearly");
  await expect(form.locator("[name=url]")).toHaveCount(0);
  await click("Continue");
  await expect(form.locator("h3")).toHaveText("Website type");
  await click("Back");
  await click("Redesign my website");
  await expect(form.locator("[name=url]")).toHaveValue("");
  await expect(
    form.getByRole("button", { name: "Appearance" }),
  ).toHaveAttribute("aria-pressed", "false");
});

test("enquiry fits the viewport from business through confirmation", async ({
  page,
}) => {
  test.setTimeout(120000);
  const form = page.locator("#quote form");
  const click = (name) =>
    form.getByRole("button", { name, exact: true }).click();
  const check = async () => {
    for (const [width, height] of [
      [1280, 720],
      [930, 575],
      [844, 390],
      [320, 568],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await expect
        .poll(
          () =>
            form.evaluate((el) => {
              const rect = el.getBoundingClientRect();
              const header = document
                .querySelector("header")
                .getBoundingClientRect();
              const actions = el
                .querySelector(".actions")
                ?.getBoundingClientRect();
              return (
                (rect.top >= header.bottom - 1 &&
                  rect.bottom <= innerHeight + 1 &&
                  rect.left >= 0 &&
                  rect.right <= innerWidth &&
                  (!actions || actions.bottom <= rect.bottom + 1) &&
                  el.scrollWidth <= el.clientWidth + 1 &&
                  [...el.querySelectorAll(".stage")].every(
                    (n) => n.scrollWidth <= n.clientWidth + 1,
                  )) || [
                  el.querySelector("h3")?.textContent,
                  document.activeElement.tagName,
                  rect.toJSON(),
                  actions?.bottom,
                  el.scrollWidth,
                  el.querySelector(".stage")?.scrollWidth,
                ]
              );
            }),
          { message: "Form bounds at " + width + "x" + height },
        )
        .toBe(true);
    }
  };
  await page.locator("header .btn").click();
  await expect(form).toBeInViewport({ ratio: 0.99 });
  await click("Startup");
  await check();
  await click("Continue");
  await click("Redesign my website");
  await click("Website maintenance");
  await click("Continue");
  await expect(form.getByRole("alert")).toHaveCount(3);
  await check();
  await click("Monthly");
  await form.locator("[name=url]").fill("https://example.org");
  await click("Appearance");
  await click("Continue");
  await check();
  await form.locator(".options button").first().click();
  await click("Continue");
  await click("Custom code");
  await check();
  await click("Recommend a technology");
  await click("Continue");
  await click("Add another reference");
  await check();
  await click("Continue");
  await expect(form.locator("#skip-message")).toBeVisible();
  await check();
  await click("Skip for now");
  await check();
  await click("In a week");
  await click("£5,000 – £10,000+");
  const budgetStage = form.locator(".budget-stage");
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(() => budgetStage.evaluate((el) => el.scrollHeight - el.clientHeight))
      .toBeLessThanOrEqual(1);
  }
  await click("Continue");
  await check();
  const picker = form.getByRole("button", { name: /^Country code/ });
  await picker.click();
  await check();
  await expect(form.locator("#dial-codes")).toBeVisible();
  await picker.click();
  await form.locator("[name=name]").fill("Alex Example");
  await form.locator("[name=email]").fill("alex@example.org");
  await form.locator("[name=phone]").fill("020 7946 0123");
  await click("Email");
  await click("Review answers");
  await expect(form).toContainText("£5,000 – £10,000+");
  await expect(form).toContainText("+442079460123");
  await check();
  await form.locator("[type=submit]").click();
  await expect(form.getByRole("status")).toContainText("Thank you");
  await check();
});
