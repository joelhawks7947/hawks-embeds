// tickets: every upcoming game with its own links, finished games hidden, cards from data.js links.
const { test, expect } = require("@playwright/test");
const { useData, watchConsole, ready } = require("./helpers");

const T = '[data-hawks="tickets"]';
async function open(page, url) { const log = watchConsole(page); await page.goto(url); await ready(page); return log; }

test("lists only upcoming games, next game first, each with its own ticket link", async ({ page }) => {
  const log = await open(page, "/test/tickets.html?hk_now=2026-12-21T12:00");
  const rows = page.locator(T + " .hkt__game");
  await expect(rows.first().locator(".hkt__opp")).toHaveText("v New Zealand Breakers");
  await expect(rows.first().locator(".hkt__tag")).toHaveText("Next home game");
  await expect(rows.first().locator("a.hkt__btn")).toHaveAttribute("href", /27-12-2026/);
  await expect(page.locator(T + " .hkt__games")).not.toContainText("Melbourne United");
  await expect(page.locator(T + " .hkt__games")).not.toContainText("Adelaide");
  expect(log.errors).toEqual([]);
});

test("two games show, the rest sit behind Show all", async ({ page }) => {
  await open(page, "/test/tickets.html?hk_now=2026-12-21T12:00");
  const rows = page.locator(T + " .hkt__game");
  const total = await rows.count();
  expect(total).toBeGreaterThan(2);
  await expect(page.locator(T + " .hkt__game:visible")).toHaveCount(2);
  await page.locator(T + " .hkt__showall").click();
  await expect(page.locator(T + " .hkt__game:visible")).toHaveCount(total);
});

test("a game rolls off 2 hours after tip-off", async ({ page }) => {
  await open(page, "/test/tickets.html?hk_now=2026-12-27T17:01");
  await expect(page.locator(T + " .hkt__game").first().locator(".hkt__opp")).toHaveText("v South East Melbourne Phoenix");
});

test("after the last game the game list is hidden and the cards stay", async ({ page }) => {
  await open(page, "/test/tickets.html?hk_now=2027-03-01T12:00");
  await expect(page.locator(T + " .hkt__gsec")).toBeHidden();
  await expect(page.locator(T + " .hkt__card").first()).toBeVisible();
});

test("a card with an empty link in data.js is left out", async ({ page }) => {
  await useData(page, (d) => { d.links.flexiPage = ""; });
  await open(page, "/test/tickets.html?hk_now=2026-12-21T12:00");
  await expect(page.locator(T + " .hkt__ct", { hasText: "Flexi" })).toHaveCount(0);
  await expect(page.locator(T + " .hkt__ct", { hasText: "$19.79 Tickets" })).toHaveCount(1);
});

test("jump links in the banner scroll to their cards", async ({ page }) => {
  await open(page, "/test/tickets.html?hk_now=2026-12-21T12:00");
  const jump = page.locator(T + " .hkt__jump a");
  await expect(jump).toHaveText(["Hollywood", "VIP Pre-Game", "Court Walk", "Flexi", "Groups"]);
  await jump.filter({ hasText: "Flexi" }).click();
  const target = page.locator(T + ' [data-jump="flexi"]');
  await expect(target).toBeInViewport();
  await jump.filter({ hasText: "Groups" }).click();
  await expect(page.locator(T + ' [data-jump="groups"]')).toBeInViewport();
});

test("a jump link is left out when its offer has no link in data.js", async ({ page }) => {
  await useData(page, (d) => { d.links.flexiPage = ""; });
  await open(page, "/test/tickets.html?hk_now=2026-12-21T12:00");
  await expect(page.locator(T + " .hkt__jump a")).toHaveText(["Hollywood", "VIP Pre-Game", "Court Walk", "Groups"]);
});
