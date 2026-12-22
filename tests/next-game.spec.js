// next-game: countdown, Game on, rollover 2 hours after tip-off, daylight saving, wrap, links.
const { test, expect } = require("@playwright/test");
const { useData, watchConsole, ready } = require("./helpers");

const NG = '[data-hawks="next-game"]';
async function timer(page, i = 0) {
  return page.locator(NG).nth(i).locator(".hkng__num").allTextContents();
}
/* Freeze the page clock so exact countdown values are stable; fastForward moves it on. */
async function freeze(page) {
  await page.clock.install({ time: new Date("2026-09-27T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-09-27T00:00:01Z"));
}
async function open(page, url) {
  const log = watchConsole(page);
  await page.goto(url);
  await ready(page);
  return log;
}

test("renders the next game, venue, key times and a live countdown", async ({ page }) => {
  const log = await open(page, "/test/?hk_now=2026-09-27T12:00");
  const ng = page.locator(NG).first();
  await expect(ng.locator(".hkng__over")).toHaveText("Next home game");
  await expect(ng.locator("h2")).toHaveText("Hawks v Adelaide 36ers");
  await expect(ng.locator(".hkng__meta")).toHaveText("Friday 2nd October, WIN Entertainment Centre");
  await expect(ng.locator(".hkng__times li")).toHaveText(["6:00pmPre-game functionBuy ticketWhat's included?", "6:30pmMain doors open", "7:00pmShow starts", "7:30pmTip-offWhen does it finish?"]);
  await expect(ng.locator('[role="timer"]')).toHaveAttribute("aria-live", "off");
  const a = await timer(page);
  expect(a.slice(0, 2)).toEqual(["05", "07"]);
  await page.waitForTimeout(1200);
  expect(await timer(page)).not.toEqual(a);
  expect(log.errors).toEqual([]);
});

test("one minute before tip-off, then flips to Game on", async ({ page }) => {
  await freeze(page);
  await open(page, "/test/?hk_now=2026-10-02T19:29");
  expect(await timer(page)).toEqual(["00", "00", "01", "00"]);
  await page.clock.fastForward(61000);
  const ng = page.locator(NG).first();
  await expect(ng.locator(".hkng__status")).toHaveText("Game on");
  await expect(ng.locator('[role="timer"]')).toBeHidden();
  await expect(ng.locator("h2")).toHaveText("Hawks v Adelaide 36ers");
});

test("rolls to the next game 2 hours after tip-off (9:30pm for a 7:30pm game)", async ({ page }) => {
  await freeze(page);
  await open(page, "/test/?hk_now=2026-10-02T21:29:58");
  const ng = page.locator(NG).first();
  await expect(ng.locator(".hkng__status")).toHaveText("Game on");
  await page.clock.fastForward(3000);
  await expect(ng.locator("h2")).toHaveText("Hawks v Tasmania JackJumpers");
  await expect(ng.locator(".hkng__status")).toBeHidden();
  await expect(page.locator(NG).nth(1).locator("h2")).toHaveText("Hawks v Tasmania JackJumpers");
});

test("countdown is right across the October daylight saving start", async ({ page }) => {
  // Sat 3 Oct 17:00 AEST to Fri 9 Oct 19:30 AEDT is 6 days 1 hour 30 minutes.
  await freeze(page);
  await open(page, "/test/?hk_now=2026-10-03T17:00");
  expect(await timer(page)).toEqual(["06", "01", "30", "00"]);
});

test("countdown is right for a game after daylight saving ends in April 2027", async ({ page }) => {
  // Fixture game: Sat 3 Apr 19:30 AEDT to Sat 10 Apr 19:30 AEST is 7 days 1 hour.
  await useData(page, (d) => { d.games.push({ n: 17, date: "2027-04-10", opp: "Test Opponent", func: "", doors: "18:30", show: "19:00", tip: "19:30", tickets: "", preview: "" }); });
  await freeze(page);
  await open(page, "/test/?hk_now=2027-04-03T19:30");
  await expect(page.locator(NG).first().locator("h2")).toHaveText("Hawks v Test Opponent");
  expect(await timer(page)).toEqual(["07", "01", "00", "00"]);
  await expect(page.locator(NG).first().locator(".hkng__times li")).toHaveCount(3);
});

test("after the final game: wrap message, everything else hidden", async ({ page }) => {
  const log = await open(page, "/test/?hk_now=2027-02-05T00:00");
  for (const i of [0, 1]) {
    const ng = page.locator(NG).nth(i);
    await expect(ng.locator("h2")).toHaveText("That's a wrap on the home season");
    await expect(ng.locator(".hkng__meta")).toHaveText("Thanks for every minute of noise, Hawkheads.");
    for (const sel of ['[role="timer"]', ".hkng__status", ".hkng__times", ".hkng__pv", ".hkng__tix", ".hkng__pk"]) await expect(ng.locator(sel)).toBeHidden();
  }
  expect(log.errors).toEqual([]);
});

test("final game night still counts down to game 16", async ({ page }) => {
  await freeze(page);
  await open(page, "/test/?hk_now=2027-02-04T18:00");
  await expect(page.locator(NG).first().locator("h2")).toHaveText("Hawks v Brisbane Bullets");
  expect(await timer(page)).toEqual(["00", "01", "30", "00"]);
});

test("ticket panels and preview button: exact links, target, rel, labels", async ({ page }) => {
  await useData(page, (d) => {
    d.links.ticketsPage = "";   // the separate panels
    d.links.member = "https://am.ticketmaster.com/thehawks/";   // as when memberships are on sale
    d.games[0].preview = "https://www.hawks.com.au/news/test-preview";
    d.games[1].tickets = "https://www.ticketmaster.com.au/test-game-2";
  });
  await open(page, "/test/?hk_now=2026-09-27T12:00");
  const ng = page.locator(NG).first();
  const check = async (loc, href, label) => {
    await expect(loc).toBeVisible();
    await expect(loc).toHaveAttribute("href", href);
    if (href.startsWith("https://www.hawks.com.au/")) {
      // Our own pages open in the same tab.
      await expect(loc).not.toHaveAttribute("target", /.*/);
      await expect(loc).not.toHaveAttribute("rel", /.*/);
    } else {
      await expect(loc).toHaveAttribute("target", "_blank");
      await expect(loc).toHaveAttribute("rel", "noopener noreferrer");
    }
    if (label) await expect(loc).toHaveAttribute("aria-label", label);
  };
  await expect(ng.locator(".hkng__oh")).toHaveText(["Single game ticket", "3 & 5 game Flexi pack", "Season membership"]);
  await check(ng.locator('[data-k="single"]'), "https://www.ticketmaster.com.au/202627-hungry-jacks-nbl-season-illawarra-wollongong-02-10-2026/event/130064FDD1FC7914", "Buy tickets: single game, Hawks v Adelaide 36ers");
  await check(ng.locator('[data-k="flexi"]'), "https://am.ticketmaster.com/thehawks/FLeximemberships", "Pick your games: 3 and 5 game Flexi pack");
  await check(ng.locator('[data-k="member"]'), "https://am.ticketmaster.com/thehawks/", "Join now: season membership");
  await check(ng.locator('[data-k="picker"]'), "https://picker.illawarra-hawks.com.au/");
  await expect(ng.locator(".hkng__pk")).toHaveText("Not sure which option suits you? Try our membership picker or compare memberships");
  await check(ng.locator('[data-k="prev"]'), "https://www.hawks.com.au/news/test-preview");
  await expect(ng.locator('[data-k="prev"]')).toHaveText("Read the Hawks v Adelaide 36ers preview");
  // Sits directly under the date line, above the countdown.
  const order = await ng.locator(".hkng__inner").evaluate((e) => [...e.children].filter((c) => !c.hidden).map((c) => c.className.split(" ")[0]));
  expect(order.slice(0, 5)).toEqual(["hkng__over", "hkng__head", "hkng__meta", "hkng__pv", "hkng__timer"]);

  // Game 2 (overridden in this test) has a different ticket link and no preview.
  await page.goto("/test/?hk_now=2026-10-03T09:00");
  await ready(page);
  await expect(ng.locator('[data-k="single"]')).toHaveAttribute("href", "https://www.ticketmaster.com.au/test-game-2");
  await expect(ng.locator('[data-k="pv"]')).toBeHidden();
});

test("a game with no ticket link of its own uses the default", async ({ page }) => {
  await useData(page, (d) => { d.links.ticketsPage = ""; d.games[0].tickets = ""; });
  await open(page, "/test/?hk_now=2026-09-27T12:00");
  await expect(page.locator(NG).first().locator('[data-k="single"]')).toHaveAttribute("href", "https://www.ticketmaster.com.au/illawarra-hawks-tickets/artist/1055493");
});

test("no preview link (and no news fallback) until a preview is set", async ({ page }) => {
  await useData(page, (d) => d.games.forEach((g) => { g.preview = ""; }));
  await open(page, "/test/?hk_now=2026-09-27T12:00");
  const ng = page.locator(NG).first();
  await expect(ng.locator(".hkng__pv")).toBeHidden();
  await expect(ng.locator('a[href="https://www.hawks.com.au/news"]')).toHaveCount(0);
});

test("Buy ticket link under Pre-game function goes to our Eventbrite page", async ({ page }) => {
  await open(page, "/test/?hk_now=2026-09-27T12:00");
  for (const i of [0, 1]) {
    const buy = page.locator(NG).nth(i).locator(".hkng__tbuy");
    await expect(buy).toHaveCount(1);
    await expect(buy).toHaveText("Buy ticket");
    await expect(buy).toHaveAttribute("href", "https://www.eventbrite.com.au/o/illawarra-hawks-56775142353");
    await expect(buy).toHaveAttribute("target", "_blank");
    await expect(buy).toHaveAttribute("rel", "noopener noreferrer");
    await expect(buy).toHaveAttribute("aria-label", "Buy ticket: pre-game function, Hawks v Adelaide 36ers");
    // It sits in the Pre-game function item.
    await expect(page.locator(NG).nth(i).locator(".hkng__times li").first().locator(".hkng__tbuy")).toHaveCount(1);
  }
});

test("no Buy ticket link when the link is empty or a game has no function time", async ({ page }) => {
  await useData(page, (d) => { d.games[1].func = ""; });
  await open(page, "/test/?hk_now=2026-10-03T09:00");
  await expect(page.locator(NG).first().locator("h2")).toHaveText("Hawks v Tasmania JackJumpers");
  await expect(page.locator(NG).first().locator(".hkng__tbuy")).toHaveCount(0);
  await page.unrouteAll();
  await useData(page, (d) => { d.links.functionTickets = ""; });
  await open(page, "/test/?hk_now=2026-09-27T12:00");
  await expect(page.locator(NG).first().locator(".hkng__tbuy")).toHaveCount(0);
  await expect(page.locator(NG).first().locator(".hkng__times li")).toHaveCount(4);
});

test("season membership link empty: that panel and the membership line are gone, two panels share the row", async ({ page }) => {
  await useData(page, (d) => { d.links.ticketsPage = ""; });
  const log = await open(page, "/test/?hk_now=2026-10-23T12:00");
  for (const i of [0, 1]) {
    const ng = page.locator(NG).nth(i);
    await expect(ng.locator(".hkng__oh")).toHaveText(["Single game ticket", "3 & 5 game Flexi pack"]);
    await expect(ng.locator('[data-k="member"]')).toHaveCount(0);
    await expect(ng.locator(".hkng__pk")).toHaveCount(0);
    await expect(ng).not.toContainText("Season membership");
    await expect(ng).not.toContainText("membership picker");
  }
  // Desktop: side by side, equal width, filling the row.
  await page.setViewportSize({ width: 1280, height: 900 });
  const [a, b] = await page.locator(NG).first().locator(".hkng__opt").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => [Math.round(r.top), Math.round(r.width)]));
  expect(a[0]).toBe(b[0]);
  expect(Math.abs(a[1] - b[1])).toBeLessThan(2);
  // Phones: stacked.
  await page.setViewportSize({ width: 390, height: 900 });
  await page.waitForTimeout(100);
  const [c, d] = await page.locator(NG).first().locator(".hkng__opt").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(d).toBeGreaterThan(c);
  expect(log.errors).toEqual([]);
});

test("one panel to the tickets page replaces the separate ticket panels", async ({ page }) => {
  const log = await open(page, "/test/?hk_now=2026-12-22T12:00");
  for (const i of [0, 1]) {
    const tix = page.locator(NG).nth(i).locator('[data-k="tix"]');
    await expect(tix.locator(".hkng__oh")).toHaveText(["Get your tickets"]);
    await expect(tix.locator(".hkng__ol")).toHaveText("From $19.79 seats to courtside. Pick your game, or pick what suits your night.");
    await expect(tix.locator("a")).toHaveCount(1);
    const b = tix.getByRole("link", { name: "See ticket options" });
    await expect(b).toBeVisible();
    await expect(b).toHaveAttribute("href", "https://www.hawks.com.au/pages/tickets");
    await expect(b).not.toHaveAttribute("target", /.*/);
    await expect(b).not.toHaveAttribute("rel", /.*/);
  }
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(100);
    const [panel, row] = await page.locator(NG).first().evaluate((e) => [".hkng__opt", ".hkng__inner"].map((q) => e.querySelector(q).getBoundingClientRect().width));
    expect(Math.abs(panel - row)).toBeLessThan(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect(log.errors).toEqual([]);
});

test("empty ticketsLine: no line, button stays", async ({ page }) => {
  await useData(page, (d) => { d.ticketsLine = ""; });
  await open(page, "/test/?hk_now=2026-12-22T12:00");
  await expect(page.locator(NG).first().locator(".hkng__ol")).toHaveCount(0);
  await expect(page.locator(NG).first().locator('[data-k="options"]')).toBeVisible();
});

test("on the tickets page itself the panel never links to its own page", async ({ page }) => {
  await useData(page, (d) => { d.links.ticketsPage = "https://localhost/test/"; });
  await open(page, "/test/?hk_now=2026-12-22T12:00");
  await expect(page.locator(NG).first().locator('[data-k="options"]')).toHaveCount(0);
  await expect(page.locator(NG).first().locator('[data-k="single"]')).toBeVisible();
});
