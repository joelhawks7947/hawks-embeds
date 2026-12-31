// holiday-run: calendar, game list, bundle and offers, all driven by data.js holidayRun and the games list.
const { test, expect } = require("@playwright/test");
const { useData, watchConsole, ready } = require("./helpers");

const HR = '[data-hawks="holiday-run"] .hhr';
const BUNDLE = "https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-hawks-wollongong-20-12-2026/event/13006579E6B2DB34";
const KINGS = "https://premier.ticketek.com.au/shows/show.aspx?sh=KINGSI27&ep=KINGS10ONE";
async function open(page, now) { const log = watchConsole(page); await page.goto("/test/?hk_now=" + now); await ready(page); return log; }
const bundleLinks = (page) => page.locator(HR + ' a[href="' + BUNDLE + '"]:visible');

test("renders the calendar, four home games, offers and the 6 Jan strip from data.js", async ({ page }) => {
  const log = await open(page, "2026-12-17T12:00");
  await expect(page.locator(HR + " .hhr-title")).toHaveText("5 games. 14 days.");
  await expect(page.locator(HR + " .hhr-day[data-date]")).toHaveCount(14);
  await expect(page.locator(HR + " .hhr-day--game")).toHaveCount(5);
  await expect(page.locator(HR + " .hhr-day--away em")).toHaveText("@ Kings");
  expect(await page.locator(HR + " .hhr-gtitle").allTextContents()).toEqual(["Hawks vs Melbourne United", "Hawks vs New Zealand Breakers", "Hawks vs South East Melbourne Phoenix", "Hawks vs Cairns Taipans"]);
  await expect(page.locator(HR + " .hhr-gnote").first()).toHaveText("Bonus: free Women's A-League ticket next door");
  await expect(page.locator(HR + " .hhr-next-t")).toHaveText("Wed 6 Jan vs Perth Wildcats");
  await expect(page.locator(HR + " .hhr-o--hol")).toHaveAttribute("href", "https://www.hawks.com.au/pages/hollywood-seats");
  await expect(page.locator(HR + " .hhr-count")).toContainText("3Days to next game");
  expect(log.errors).toEqual([]);
});

test("bundle buttons, tab, note and band button all hide at the 20 Dec tip-off and Hollywood fills the band", async ({ page }) => {
  await open(page, "2026-12-20T14:59");
  expect(await bundleLinks(page).count()).toBe(3);
  await expect(page.locator(HR + " .hhr-tab")).toBeVisible();
  await expect(page.locator(HR + " .hhr-offers")).not.toHaveClass(/is-one/);
  await open(page, "2026-12-20T15:00");
  expect(await bundleLinks(page).count()).toBe(0);
  await expect(page.locator(HR + " .hhr-tab")).toBeHidden();
  await expect(page.locator(HR + " .hhr-gnote", { hasText: "Pairs with 20 Dec" })).toBeHidden();
  await expect(page.locator(HR + " .hhr-offers")).toHaveClass(/is-one/);
});

test("the Kings offer chip links to Ticketek and hides at the 25 Dec tip-off", async ({ page }) => {
  await open(page, "2026-12-25T19:29");
  await expect(page.locator(HR + " .hhr-cta")).toHaveAttribute("href", KINGS);
  await expect(page.locator(HR + " .hhr-cta")).toBeVisible();
  await open(page, "2026-12-25T19:30");
  await expect(page.locator(HR + " .hhr-cta")).toBeHidden();
});

test("finished games fade, the next game is outlined, and Court Walk comes off 4 hours before the function", async ({ page }) => {
  await open(page, "2026-12-27T10:00");
  await expect(page.locator(HR + ' .hhr-game[data-date="2026-12-20"]')).toHaveClass(/is-past/);
  await expect(page.locator(HR + ' .hhr-day[data-date="2026-12-27"]')).toHaveClass(/is-next/);
  await expect(page.locator(HR + " .hhr-count")).toContainText("Game day");
  await open(page, "2026-12-20T09:29");
  await expect(page.locator(HR + ' .hhr-game[data-date="2026-12-20"] .hhr-b--cw')).toBeVisible();
  await open(page, "2026-12-20T09:30");
  await expect(page.locator(HR + ' .hhr-game[data-date="2026-12-20"] .hhr-b--cw')).toBeHidden();
});

test("a game missing from the games list is skipped with a warning, and no holidayRun keeps the fallback link", async ({ page }) => {
  await useData(page, (d) => { d.holidayRun.games.push({ date: "2026-12-29", short: "Nobody" }); });
  const log = await open(page, "2026-12-17T12:00");
  await expect(page.locator(HR + " .hhr-game")).toHaveCount(4);
  expect(log.warnings.join("\n")).toContain("no home game on 2026-12-29");
  await useData(page, (d) => { delete d.holidayRun; });
  const log2 = await open(page, "2026-12-17T12:00");
  await expect(page.locator(HR)).toHaveCount(0);
  await expect(page.locator('[data-hawks="holiday-run"] a')).toHaveCount(1);
  expect(log2.errors.join("\n")).toContain("holidayRun");
});

test("a Game preview button appears on a game once its preview link is in data.js", async ({ page }) => {
  const PREV = "https://www.hawks.com.au/news/game-preview-hawks-vs-melbourne-united-rd13-nbl27";
  await useData(page, (d) => { d.games.forEach((g) => { g.preview = ""; }); });
  await open(page, "2026-12-17T12:00");
  await expect(page.locator(HR + " .hhr-b--prev")).toHaveCount(0);
  await useData(page, (d) => { d.games.forEach((g) => { g.preview = g.date === "2026-12-20" ? PREV : ""; }); });
  await open(page, "2026-12-17T12:00");
  await expect(page.locator(HR + " .hhr-b--prev")).toHaveCount(1);
  await expect(page.locator(HR + " .hhr-b--prev")).toHaveAttribute("href", PREV);
  await expect(page.locator(HR + ' .hhr-game[data-date="2026-12-20"] .hhr-b--prev')).toHaveText("Game preview");
});

test("every Court Walk button goes to the Court Walk landing page, still only on games that have one", async ({ page }) => {
  await open(page, "2026-12-17T12:00");
  const hrefs = await page.locator(HR + " .hhr-b--cw, " + HR + ' .hhr-b--out[aria-label^="Court Walk"]').evaluateAll((e) => e.map((x) => x.getAttribute("href")));
  expect(hrefs).toEqual(Array(3).fill("https://www.hawks.com.au/pages/court-walk"));
  await expect(page.locator(HR + ' .hhr-game[data-date="2026-12-27"] .hhr-b--cw')).toHaveCount(0);
});

test("finished games with a recap get a big green tick linking to it, from the final whistle", async ({ page }) => {
  const R20 = "https://www.hawks.com.au/news/game-recap-hawks-vs-melbourne-united-rd13-nbl27";
  const R25 = "https://www.hawks.com.au/news/game-recap-hawks-sydney-kings-rd14-nbl27";
  const R27 = "https://www.hawks.com.au/news/game-recap-hawks-vs-new-zealand-breakers-rd14-nbl27";
  await open(page, "2026-12-20T16:59");
  await expect(page.locator(HR + " .hhr-tick:visible")).toHaveCount(0);
  await open(page, "2026-12-20T17:00");
  await expect(page.locator(HR + " .hhr-tick:visible")).toHaveCount(2);
  await open(page, "2026-12-28T10:00");
  const hrefs = await page.locator(HR + " .hhr-tick:visible").evaluateAll((e) => e.map((x) => x.getAttribute("href")));
  expect(hrefs.sort()).toEqual([R20, R20, R25, R27, R27].sort());
  await expect(page.locator(HR + ' .hhr-game[data-date="2026-12-20"] .hhr-b--rec')).toHaveAttribute("href", R20);
  await expect(page.locator(HR + ' .hhr-game[data-date="2026-12-27"] .hhr-b--tix')).toBeHidden();
  await expect(page.locator(HR + ' .hhr-game[data-date="2026-12-31"] .hhr-b--tix')).toBeVisible();
  await expect(page.locator(HR + ' .hhr-game[data-date="2026-12-31"] .hhr-tick')).toBeHidden();
});

test("the block is 870px wide on a desktop and fits a phone", async ({ page }) => {
  await open(page, "2026-12-17T12:00");
  expect(Math.round((await page.locator(HR).boundingBox()).width)).toBe(870);
  await page.setViewportSize({ width: 390, height: 900 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("a finished game drops its extra notes (A-League bonus and so on)", async ({ page }) => {
  await open(page, "2026-12-20T14:00");
  await expect(page.locator(HR + ' .hhr-game[data-date="2026-12-20"] .hhr-gnote').first()).toBeVisible();
  await open(page, "2026-12-28T10:00");
  await expect(page.locator(HR + ' .hhr-game[data-date="2026-12-20"] .hhr-gnote:visible')).toHaveCount(0);
  await expect(page.locator(HR + ' .hhr-game[data-date="2026-12-31"] .hhr-gnote:visible')).toHaveCount(1);
});

test("NYE shows Sold out only from noon on 31 Dec, in place of its Tickets button", async ({ page }) => {
  const row = (d) => HR + ' .hhr-game[data-date="2026-12-31"] ' + d;
  await open(page, "2026-12-31T11:59");
  await expect(page.locator(row(".hhr-b--tix"))).toBeVisible();
  await expect(page.locator(row(".hhr-b--sold"))).toBeHidden();
  await open(page, "2026-12-31T12:00");
  await expect(page.locator(row(".hhr-b--tix"))).toBeHidden();
  await expect(page.locator(row(".hhr-b--sold"))).toBeVisible();
  await expect(page.locator(row(".hhr-b--sold"))).toHaveText("Sold out");
  await open(page, "2027-01-01T10:00");
  await expect(page.locator(row(".hhr-b--sold"))).toBeHidden();
});

test("a loss shows the Game recap button but no green tick", async ({ page }) => {
  await open(page, "2027-01-01T10:00");
  const nye = HR + ' .hhr-game[data-date="2026-12-31"]';
  await expect(page.locator(nye + " .hhr-b--rec")).toBeVisible();
  await expect(page.locator(nye + " .hhr-b--rec")).toHaveAttribute("href", /game-recap-hawks-vs-s-e-melbourne-phoenix-rd15-nbl27/);
  await expect(page.locator(nye + " .hhr-tick")).toHaveCount(0);
  await expect(page.locator(HR + " .hhr-tick:visible")).toHaveCount(5);
});
