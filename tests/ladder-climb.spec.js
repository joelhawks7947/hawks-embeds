// ladder-climb: parity with the original, controls, next game panel, data checks, widths.
const { test, expect } = require("@playwright/test");
const fs = require("fs"), path = require("path"), vm = require("vm");
const { ROOT, watchConsole, ready } = require("./helpers");

const LC = '[data-hawks="ladder-climb"]';
const ref = fs.readFileSync(path.join(ROOT, "reference/ladder-climb.html"), "utf8");
function ladderData() {
  const box = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "ladder.js"), "utf8"), box);
  return JSON.parse(JSON.stringify(box.window.HAWKS_LADDER));
}
async function useLadder(page, mutate) {
  const d = ladderData(); mutate(d);
  await page.route("**/ladder.js*", (r) => r.fulfill({ contentType: "text/javascript", body: "window.HAWKS_LADDER = " + JSON.stringify(d) + ";" }));
}
async function open(page, q = "?hk_now=2026-12-28T12:00") {
  const log = watchConsole(page);
  await page.goto("/test/ladder.html" + q);
  await ready(page);
  return log;
}

test("data and copy match the original", () => {
  const d = ladderData();
  const ladders = ref.match(/'(?:[A-Z]{3}\d+ ){9}[A-Z]{3}\d+'/g).map((s) => s.slice(1, -1));
  expect(d.rounds.map((r) => r.ladder)).toEqual(ladders);
  const rows = vm.runInNewContext(/const R=(\[[\s\S]*?\]);\nconst HIT/.exec(ref)[1]);
  expect(d.rounds.map((r) => [r.results, r.title, r.line, r.seconds])).toEqual(rows);
  expect(ref).toContain(d.heading);
});

test("reduced motion shows the latest round; keyboard moves through rounds", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const log = await open(page);
  const m = page.locator(LC), tl = m.getByRole("slider");
  await expect(m.locator(".hklc__rec")).toHaveText("11-11");
  await expect(m.locator(".hklc__capt")).toHaveText("Three leaders down");
  await expect(tl).toHaveAttribute("aria-valuemax", "14");
  await tl.focus();
  await tl.press("Home");
  await expect(m.locator(".hklc__rec")).toHaveText("0-1");
  await tl.press("ArrowRight");
  await expect(m.locator(".hklc__rec")).toHaveText("0-3");
  await expect(m.locator(".hklc__sr li")).toHaveCount(14);
  expect(log.errors).toEqual([]);
});

test("plays when seen, and Pause stops it", async ({ page }) => {
  await open(page);
  const m = page.locator(LC), btn = m.locator(".hklc__btn");
  await m.locator(".hklc__stage").scrollIntoViewIfNeeded();
  await expect(btn).toHaveText("Pause");
  await expect(m.locator(".hklc__rdn")).toHaveText("2", { timeout: 5000 });
  await btn.click();
  await expect(btn).toHaveText("Play");
});

test("next up follows the games list", async ({ page }) => {
  await open(page);
  const m = page.locator(LC), go = m.locator(".hklc__go");
  await expect(m.locator(".hklc__nxb")).toHaveText("Next up: South East Melbourne Phoenix");
  await expect(m.locator(".hklc__nxp")).toHaveText("Thursday 31st December, 5:30pm AEDT, WIN Entertainment Centre");
  await expect(go).toHaveAttribute("href", /31-12-2026/);
  await expect(go).toHaveAttribute("target", "_blank");
  await expect(go).toHaveAttribute("rel", "noopener noreferrer");
});

test("next up: game on, an away game first, and after the season", async ({ page }) => {
  const m = page.locator(LC);
  await open(page, "?hk_now=2026-12-31T18:00");
  await expect(m.locator(".hklc__nxb")).toHaveText("Game on: Hawks v South East Melbourne Phoenix");
  await expect(m.locator(".hklc__go")).toBeHidden();
  await open(page, "?hk_now=2027-01-07T12:00");
  await expect(m.locator(".hklc__nxb")).toHaveText("Next home game: New Zealand Breakers");
  await open(page, "?hk_now=2027-03-01T12:00");
  await expect(m.locator(".hklc__nx")).toBeHidden();
});

test("a broken new round is left out with a warning", async ({ page }) => {
  await useLadder(page, (d) => d.rounds.push({ ladder: "SYD14 MEL13", results: "W", title: "x", line: "y" }));
  await page.emulateMedia({ reducedMotion: "reduce" });
  const log = await open(page);
  await expect(page.locator(LC).getByRole("slider")).toHaveAttribute("aria-valuemax", "14");
  expect(log.warnings.join("\n")).toContain("round 15");
});

test("a long season still fits every width", async ({ page }) => {
  await useLadder(page, (d) => {
    const last = d.rounds[13];
    for (let i = 0; i < 9; i++) d.rounds.push(Object.assign({}, last, { results: "L", highlight: undefined }));
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const log = await open(page);
    await expect(page.locator(LC).getByRole("slider")).toHaveAttribute("aria-valuemax", "23");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(log.errors).toEqual([]);
    await page.locator(LC).screenshot({ path: `test-results/ladder-long-${width}.png` });
  }
});

test("screenshots at every width, two copies on one page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.locator(LC).screenshot({ path: `test-results/shots/ladder-${width}.png` });
  }
  await page.evaluate(() => { const d = document.createElement("div"); d.setAttribute("data-hawks", "ladder-climb"); document.body.appendChild(d); window.__hawksEmbeds.scan(); });
  await expect(page.locator(".hklc")).toHaveCount(2);
  expect(await page.evaluate(() => { const ids = [...document.querySelectorAll("[id]")].map((e) => e.id); return ids.length - new Set(ids).size; })).toBe(0);
});

test("script blocked: the fallback link stays", async ({ page }) => {
  await page.route("**/hawks.js", (r) => r.abort());
  await page.goto("/test/ladder.html");
  await expect(page.locator(LC + " a")).toHaveAttribute("href", "https://www.hawks.com.au/pages/gameday");
});
