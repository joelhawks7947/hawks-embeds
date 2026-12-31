// A timed sell-out (soldOutFrom): every embed switches by itself, without a reload.
const { test, expect } = require("@playwright/test");
const { useData, watchConsole, ready } = require("./helpers");

const timed = (page, v = "2026-12-31T12:00") => useData(page, (d) => {
  const g = d.games.find((x) => x.n === 11); g.soldOut = false; g.soldOutFrom = v;
});
const at = (t) => new Date("2026-12-31T" + t + "+11:00");

test("next game and upcoming games switch at the set time with the page open", async ({ page }) => {
  const log = watchConsole(page);
  await timed(page);
  await page.clock.install({ time: at("11:59:30") });
  await page.goto("/test/#game-11");
  await ready(page);
  const ng = page.locator(".hkng").first(), row = page.locator('.hksl [data-n="11"]').first();
  await expect(ng.locator(".hkng__tix")).toBeVisible();
  await expect(ng.locator(".hkng__tvt")).toBeHidden();
  await expect(row.locator(".hksl__btn--tix")).toBeVisible();
  await expect(row.locator(".hksl__btn--sold")).toBeHidden();
  await page.clock.runFor(35000);
  await expect(ng.locator(".hkng__tix")).toBeHidden();
  await expect(ng.locator(".hkng__tvt")).toHaveText("Sold out. Watch live on ESPN from 5:30pm AEDT.");
  await expect(row.locator(".hksl__btn--sold")).toBeVisible();
  await expect(row.locator(".hksl__btn--tix")).toBeHidden();
  await expect(row.locator(".hksl__panel")).toBeVisible();
  const other = page.locator('.hksl [data-n="12"]').first();
  await expect(other.locator(".hksl__btn--tix")).toBeVisible();
  await expect(other.locator(".hksl__btn--sold")).toBeHidden();
  expect(log.errors).toEqual([]);
});

test("the tickets page switches at the set time with the page open", async ({ page }) => {
  await timed(page);
  await page.clock.install({ time: at("11:59:30") });
  await page.goto("/test/tickets.html");
  await ready(page);
  const row = page.locator('.hkt [data-n="11"]').first();
  await expect(row.locator(".hkt__sold")).toHaveCount(0);
  await page.clock.runFor(35000);
  await expect(row.locator(".hkt__sold")).toHaveText("Sold out");
  await expect(row.locator(".hkt__btn")).toHaveCount(0);
});

test("the next game's ticket panel comes back after a sold out game", async ({ page }) => {
  await timed(page);
  await page.goto("/test/?hk_now=2026-12-31T19:31");
  await ready(page);
  await expect(page.locator(".hkng__head").first()).toHaveText("Hawks v Cairns Taipans");
  await expect(page.locator(".hkng__tix").first()).toBeVisible();
});

test("a bad soldOutFrom warns and the game stays on sale", async ({ page }) => {
  const log = watchConsole(page);
  await timed(page, "31/12/2026 12pm");
  await page.goto("/test/?hk_now=2026-12-31T12:30");
  await ready(page);
  await expect(page.locator(".hkng__tix").first()).toBeVisible();
  expect(log.warnings.join("\n")).toContain("game 11 soldOutFrom ignored");
});
