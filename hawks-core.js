/* ================================================================
   ILLAWARRA HAWKS EMBEDS: CORE
   All the embed code. Loaded by hawks.js (the small loader every embed
   points at), from the same folder, with a ?v= value that changes every
   10 minutes so browsers pick up code changes quickly.
   After changing this file, purge:
   https://purge.jsdelivr.net/gh/joelhawks7947/hawks-embeds@main/hawks-core.js

   Editors: you do not need to edit this file. Game data and links
   live in data.js, next to this file. See README.md.

   How it works
   - Each embed is a placeholder, e.g. <div data-hawks="next-game">,
     holding a plain fallback link, plus the hawks.js script tag.
   - This script loads data.js from the same folder, checks it, then
     replaces each placeholder's contents with the rendered module.
   - The script tag may appear many times on a page. This sets itself
     up once and renders each placeholder once (data-hawks-ready).
   - Test clock: add ?hk_now=2026-10-02T19:29 (Sydney time) to a
     page URL to pretend it is that moment.
   ================================================================ */
(function () {
  "use strict";

  var W = window, D = document;

  /* Second and later copies of the script only look for new placeholders. */
  if (W.__hawksEmbeds) { W.__hawksEmbeds.scan(); return; }

  var H = W.__hawksEmbeds = { modules: {}, instances: [], scan: function () {} };
  var TAG = "[hawks]";
  function warn(msg) { if (W.console) console.warn(TAG + " " + msg); }
  function fail(msg) { if (W.console) console.error(TAG + " " + msg); }

  /* ---------------- Time (Sydney) ---------------- */

  var TZ = "Australia/Sydney";
  var F = new Intl.DateTimeFormat("en-AU", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  function parts(ms) {
    var o = {};
    F.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = +p.value; });
    if (o.hour === 24) o.hour = 0;
    return o;
  }
  /* Sydney wall clock ("2026-10-02", "19:30" or "19:30:05") to UTC milliseconds. */
  function toUtc(date, time) {
    var d = date.split("-").map(Number), t = time.split(":").map(Number);
    var wall = Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1] || 0, t[2] || 0), u = wall;
    for (var i = 0; i < 2; i++) { var p = parts(u); u -= Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - wall; }
    return u;
  }
  function fmt(date, opts) {
    var d = date.split("-").map(Number);
    return new Intl.DateTimeFormat("en-AU", Object.assign({ timeZone: "UTC" }, opts)).format(Date.UTC(d[0], d[1] - 1, d[2], 12));
  }
  function ord(n) { var s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }

  var U = H.u = {
    toUtc: toUtc,
    time: function (t) { var p = t.split(":").map(Number), h = p[0] % 12 || 12; return h + ":" + ("0" + (p[1] || 0)).slice(-2) + (p[0] < 12 ? "am" : "pm"); },
    longDate: function (date) { return fmt(date, { weekday: "long" }) + " " + ord(+date.slice(8)) + " " + fmt(date, { month: "long" }); },
    dow: function (date) { return fmt(date, { weekday: "short" }); },
    dm: function (date) { return +date.slice(8) + " " + fmt(date, { month: "short" }); },
    tickets: function (g) { return g.tickets || H.data.defaultTickets; }
  };

  /* Test clock: ?hk_now=YYYY-MM-DDTHH:MM (or HH:MM:SS), Sydney time. */
  var offset = 0;
  (function () {
    var m = /[?&]hk_now=([^&#]+)/.exec(location.search);
    if (!m) return;
    var v = decodeURIComponent(m[1]);
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(v)) { warn("hk_now ignored: \"" + v + "\" is not YYYY-MM-DDTHH:MM"); return; }
    var s = v.split("T");
    offset = toUtc(s[0], s[1]) - Date.now();
    warn("test clock on: pretending it is " + v + " Sydney time");
  })();
  U.now = function () { return Date.now() + offset; };

  /* ---------------- Small helpers for modules ---------------- */

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); }
  /* Look up a name an editor typed (data-offer, a link name) only among a table's own entries, so a name like "constructor" finds nothing. */
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined; }
  var uidN = 0;
  function uid(stem) { var id; do { id = "hk" + (++uidN) + "-" + stem; } while (D.getElementById(id)); return id; }
  /* External link attributes, or "" when the link is missing (caller hides the element). */
  /* Links to other hawks.com.au pages open in the same tab; everything else opens in a new tab. */
  function isHawks(url) { return /^https:\/\/(www\.)?hawks\.com\.au([\/?#]|$)/i.test(url); }
  function ext(url) { return url ? ' href="' + esc(url) + '"' + (isHawks(url) ? "" : ' target="_blank" rel="noopener noreferrer"') : ""; }
  /* The same rule for a link element that's already on the page. */
  function setLink(a, url) {
    a.href = url;
    if (isHawks(url)) { a.removeAttribute("target"); a.removeAttribute("rel"); }
    else { a.target = "_blank"; a.rel = "noopener noreferrer"; }
  }
  H.h = { esc: esc, uid: uid, ext: ext, setLink: setLink, isHawks: isHawks };

  /* A game's preview link, or "" if this page IS that preview (so we never link a
     reader to the article they're reading). Ignores www., trailing slashes, ?query and #hash. */
  function pageKey(url) {
    var a = D.createElement("a");
    a.href = url;
    return a.hostname.replace(/^www\./, "").toLowerCase() + a.pathname.replace(/\/+$/, "").toLowerCase();
  }
  function previewFor(g) {
    return g.preview && pageKey(g.preview) !== pageKey(location.href) ? g.preview : "";
  }
  H.previewFor = previewFor;

  /* ---------------- Data validation ---------------- */

  var CW_HOURS_BEFORE = 4;
  /* Hours after tip-off when a game counts as finished. Change this one number to adjust. */
  var GAME_HOURS = 2;
  /* Where-to-watch line on a home game with tickets on sale: only in the last WATCH_HOURS before
     tip-off (game day, as in the NBL broadcast brief), so tickets have the panel to themselves until then. */
  var WATCH_HOURS = 12;
  var DATE = /^\d{4}-\d{2}-\d{2}$/, TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
  function realDate(s) {
    if (!DATE.test(s)) return false;
    var d = s.split("-").map(Number), x = new Date(Date.UTC(d[0], d[1] - 1, d[2]));
    return x.getUTCFullYear() === d[0] && x.getUTCMonth() === d[1] - 1 && x.getUTCDate() === d[2];
  }
  function okUrl(v) { return typeof v === "string" && /^https:\/\/[^\s"'<>]+$/.test(v); }

  /* Returns clean data, or null if it is unusable. Bad games are skipped with a warning. */
  function validate(raw) {
    if (!raw || typeof raw !== "object") { fail("data.js did not set window.HAWKS_DATA. Check data.js for a typo (a missing comma or quote mark)."); return null; }
    if (!Array.isArray(raw.games)) { fail("data.js has no games list."); return null; }
    var out = { venue: typeof raw.venue === "string" && raw.venue ? raw.venue : "", links: {}, times: [], games: [] };
    if (!out.venue) warn("venue is empty in data.js");

    if (okUrl(raw.defaultTickets)) out.defaultTickets = raw.defaultTickets;
    else { out.defaultTickets = ""; warn("defaultTickets is missing or not an https:// link; ticket buttons without their own link are hidden"); }

    var L = raw.links && typeof raw.links === "object" ? raw.links : {};
    Object.keys(L).forEach(function (k) {
      var v = L[k];
      if (v === "" || v == null) { out.links[k] = ""; return; }
      if (k === "phone" ? /^tel:\+?\d+$/.test(v) : okUrl(v)) out.links[k] = v;
      else { out.links[k] = ""; warn("links." + k + " ignored: \"" + v + "\" is not a valid " + (k === "phone" ? "tel: link" : "https:// link")); }
    });

    (Array.isArray(raw.times) ? raw.times : []).forEach(function (t, i) {
      if (Array.isArray(t) && typeof t[0] === "string" && typeof t[1] === "string") out.times.push([t[0], t[1]]);
      else warn("times line " + (i + 1) + " skipped: expected [\"key\", \"Label\"]");
    });

    var seen = {};
    raw.games.forEach(function (g, i) {
      var who = g && g.n != null ? "game " + g.n : "game in position " + (i + 1), why = [];
      if (!g || typeof g !== "object") { warn(who + " skipped: not a game line"); return; }
      if (!(typeof g.n === "number" && g.n > 0 && Math.floor(g.n) === g.n)) why.push("n should be a whole number");
      else if (seen[g.n]) why.push("n " + g.n + " is used twice");
      if (!realDate(g.date)) why.push("date \"" + g.date + "\" is not a real YYYY-MM-DD date");
      if (typeof g.opp !== "string" || !g.opp.trim()) why.push("opp (opponent) is empty");
      if (!TIME.test(g.tip)) why.push("tip \"" + g.tip + "\" is not HH:MM");
      ["func", "doors", "show"].forEach(function (k) { if (g[k] && !TIME.test(g[k])) why.push(k + " \"" + g[k] + "\" is not HH:MM"); });
      if (why.length) { warn(who + " skipped: " + why.join("; ")); return; }
      var c = {};
      Object.keys(g).forEach(function (k) { c[k] = g[k]; });
      ["tickets", "preview", "courtWalk", "functionTickets"].forEach(function (k) {
        if (c[k] && !okUrl(c[k])) { warn("game " + g.n + " " + k + " ignored: not an https:// link"); c[k] = ""; }
        c[k] = c[k] || "";
      });
      ["func", "doors", "show"].forEach(function (k) { c[k] = c[k] || ""; });
      /* Where to watch on TV (the words after "Watch live on"), and whether the game is sold out. */
      if (c.watch != null && typeof c.watch !== "string") { warn("game " + g.n + " watch ignored: it should be text in quote marks"); c.watch = ""; }
      c.watch = (c.watch || "").trim().replace(/\.$/, "");
      if (c.soldOut != null && typeof c.soldOut !== "boolean") warn("game " + g.n + " soldOut ignored: use true or false (no quote marks)");
      /* soldOut: true now, or from the soldOutFrom time (Sydney time). Worked out when it's read,
         so every module switches by itself at that time. */
      var sold = c.soldOut === true, soldAt = 0, sf = c.soldOutFrom;
      if (sf) {
        if (typeof sf === "string" && /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(sf) && realDate(sf.slice(0, 10))) soldAt = toUtc(sf.slice(0, 10), sf.slice(11));
        else warn("game " + g.n + " soldOutFrom ignored: \"" + sf + "\" is not YYYY-MM-DDTHH:MM");
      }
      Object.defineProperty(c, "soldOut", { enumerable: true, get: function () { return sold || (soldAt > 0 && U.now() >= soldAt); } });
      c._tip = toUtc(c.date, c.tip);
      /* A game is over (and everything rolls to the next game) GAME_HOURS after tip-off. */
      c._end = c._tip + GAME_HOURS * 3600000;
      /* Court Walk tickets come off sale 4 hours before the Court Walk, which starts at the
         pre-game function time (or tip-off if a game has no function time). */
      c._cwOff = toUtc(c.date, c.func || c.tip) - CW_HOURS_BEFORE * 3600000;
      c._fnStart = toUtc(c.date, c.func || c.tip);
      seen[g.n] = true;
      out.games.push(c);
    });

    var sorted = out.games.slice().sort(function (a, b) { return a._tip - b._tip; });
    if (sorted.some(function (g, i) { return g !== out.games[i]; })) { warn("games are not in date order in data.js; sorting them by tip-off"); out.games = sorted; }
    if (!out.games.length) warn("no valid games in data.js");
    out.ticketsLine = typeof raw.ticketsLine === "string" ? raw.ticketsLine.trim() : "";
    out.faqLinks = {};
    var FL = raw.faqLinks && typeof raw.faqLinks === "object" ? raw.faqLinks : {};
    Object.keys(FL).forEach(function (k) {
      var v = FL[k];
      if (v && /^[A-Za-z]{2}-\d{2,3}$/.test(v)) out.faqLinks[k] = v.toLowerCase();
      else { out.faqLinks[k] = ""; if (v) warn("faqLinks." + k + " ignored: \"" + v + "\" is not a question ID like TK-10"); }
    });
    out.girlsInTheGame = { camps: camps(raw.girlsInTheGame) };
    out.mvpVote = mvpVote(raw.mvpVote);
    out.hawksInBusiness = biz(raw.hawksInBusiness, out.games);
    out.offers = offers(raw.offers);
    out.gameCountdown = gameCountdown(raw.gameCountdown);
    out.gamesPortal = gamesPortal(raw.gamesPortal);
    out.hoopsfest = hoopsfest(raw.hoopsfest);
    out.galleries = galleries(raw.galleries);
    out.holidayRun = holidayRun(raw.holidayRun, out.games);
    /* game-countdown: when each game stops being the "next game" (see gameCountdown below). */
    out.games.forEach(function (g) {
      var p = g.date.split("-").map(Number), dow = new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay();
      if (dow === 6 || dow === 0) g._gcOff = toUtc(ymd(p[0], p[1], p[2] - (dow === 6 ? 1 : 2)), out.gameCountdown.weekendTime);
      else g._gcOff = g._tip - out.gameCountdown.weekdayHours * 3600000;
    });
    return out;
  }
  H.validate = validate;

  /* Holiday run (data.js holidayRun). Returns null if it is missing or unusable (the placeholder then keeps its fallback link). */
  function holidayRun(raw, games) {
    if (!raw || typeof raw !== "object") return null;
    function txt(v) { return typeof v === "string" ? v.trim() : ""; }
    function at(v, name) { if (!v) return 0; if (/^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(v) && realDate(v.slice(0, 10))) { var p = v.split("T"); return toUtc(p[0], p[1]); } warn("holidayRun." + name + " ignored: \"" + v + "\" is not YYYY-MM-DDTHH:MM"); return 0; }
    if (!realDate(raw.start)) { warn("holidayRun skipped: start \"" + raw.start + "\" is not a real YYYY-MM-DD date"); return null; }
    var n = raw.days, out = { start: raw.start, days: Number.isInteger(n) && n >= 7 && n <= 28 ? n : 14, kicker: txt(raw.kicker), title: txt(raw.title), next: txt(raw.next), bundle: null, away: null, games: [] };
    if (n != null && out.days !== n) warn("holidayRun.days should be a whole number from 7 to 28; using 14");
    out.end = ymd.apply(null, raw.start.split("-").map(Number).map(function (v, i) { return i === 2 ? v + out.days - 1 : v; }));
    var b = raw.bundle;
    if (b && b.url) { if (okUrl(b.url)) out.bundle = { url: b.url, hideAt: at(txt(b.hideAt), "bundle.hideAt") }; else warn("holidayRun.bundle ignored: url is not an https:// link"); }
    var a = raw.away;
    if (a && typeof a === "object") {
      if (realDate(a.date) && TIME.test(a.tip)) out.away = { date: a.date, short: txt(a.short) || "Away", opp: txt(a.opp), cta: txt(a.cta), url: okUrl(a.url) ? a.url : "", recap: okUrl(a.recap) ? a.recap : "", win: a.result === "win", _tip: toUtc(a.date, a.tip) };
      else warn("holidayRun.away skipped: needs a real date and a tip time like 19:30");
      if (out.away && a.url && !okUrl(a.url)) warn("holidayRun.away.url ignored: not an https:// link");
    }
    (Array.isArray(raw.games) ? raw.games : []).forEach(function (g, i) {
      var who = "holidayRun game in position " + (i + 1), game = null;
      if (!g || typeof g !== "object" || !realDate(g.date)) { warn(who + " skipped: it needs a real date"); return; }
      games.forEach(function (x) { if (x.date === g.date) game = x; });
      if (!game) { warn(who + " skipped: no home game on " + g.date + " in the games list"); return; }
      if (g.date < out.start || g.date > out.end) { warn(who + " skipped: " + g.date + " is outside the calendar"); return; }
      out.games.push({ game: game, short: txt(g.short) || game.opp, note: txt(g.note), note2: txt(g.note2), bundleNote: txt(g.bundleNote), bundle: g.bundle === true && !!out.bundle, nye: g.nye === true, recap: okUrl(g.recap) ? g.recap : "", win: g.result === "win", soldOutFrom: at(txt(g.soldOutFrom), "games.soldOutFrom") });
      if (g.recap && !okUrl(g.recap)) warn(who + " recap ignored: not an https:// link");
    });
    if (!out.games.length) { warn("holidayRun skipped: none of its games are in the games list"); return null; }
    out.following = null;
    games.forEach(function (x) { if (!out.following && x.date > out.end) out.following = x; });
    return out;
  }


  /* game-countdown settings (data.js gameCountdown). A weekday game stops being the next game
     weekdayHours before tip-off; a Saturday or Sunday game stops at weekendTime on the Friday before. */
  function gameCountdown(raw) {
    var o = raw && typeof raw === "object" ? raw : {}, out = { weekdayHours: 6, weekendTime: "12:00", count: 5 };
    if (o.weekdayHours != null) { if (typeof o.weekdayHours === "number" && o.weekdayHours >= 0 && o.weekdayHours <= 72) out.weekdayHours = o.weekdayHours; else warn("gameCountdown.weekdayHours ignored: expected a number of hours from 0 to 72"); }
    if (o.weekendTime != null) { if (TIME.test(o.weekendTime)) out.weekendTime = o.weekendTime; else warn("gameCountdown.weekendTime ignored: \"" + o.weekendTime + "\" is not HH:MM"); }
    if (o.count != null) { if (typeof o.count === "number" && o.count >= 0 && Math.floor(o.count) === o.count) out.count = o.count; else warn("gameCountdown.count ignored: expected a whole number"); }
    return out;
  }

  /* Offer landing pages (data.js offers). A bad offer is skipped with a warning. */
  function offers(raw) {
    var out = Object.create(null);
    if (!raw || typeof raw !== "object") return out;
    Object.keys(raw).forEach(function (k) {
      var o = raw[k], why = [];
      if (!o || typeof o !== "object") { warn("offers." + k + " skipped: not an offer"); return; }
      function txt(v) { return typeof v === "string" ? v.trim() : ""; }
      var c = { overline: txt(o.overline), heading: txt(o.heading), note: txt(o.note), body: txt(o.body), button: txt(o.button), link: txt(o.link),
        image: txt(o.image), alt: txt(o.alt), video: txt(o.video), videoUrl: txt(o.videoUrl), listHeading: txt(o.listHeading) };
      if (!c.heading) why.push("heading is empty");
      if (c.image && !okUrl(c.image)) why.push("image is not an https:// link");
      if (c.video && !/^[A-Za-z0-9_-]{11}$/.test(c.video)) { warn("offers." + k + ".video ignored: \"" + c.video + "\" is not an 11 character YouTube video ID"); c.video = ""; }
      if (c.videoUrl && !okUrl(c.videoUrl)) { warn("offers." + k + ".videoUrl ignored: not an https:// link"); c.videoUrl = ""; }
      if (c.link && !okUrl(c.link) && !/^[A-Za-z][A-Za-z0-9]*$/.test(c.link)) why.push("link is neither an https:// link nor a link name");
      if (why.length) { warn("offers." + k + " skipped: " + why.join("; ")); return; }
      out[k] = c;
    });
    return out;
  }

  /* Hawks Games page (data.js gamesPortal). A bad card is skipped with a warning. */
  function gamesPortal(raw) {
    var out = { heading: "Play now!", intro: "", moreHeading: "", moreSub: "", quizApi: "", bracketApi: "", utm: null, cards: [] };
    if (!raw || typeof raw !== "object") return out;
    function txt(v) { return typeof v === "string" ? v.trim() : ""; }
    ["heading", "intro", "moreHeading", "moreSub"].forEach(function (k) { if (txt(raw[k]) || k !== "heading") out[k] = txt(raw[k]); else out[k] = "Play now!"; });
    if (raw.quizApi) { if (okUrl(raw.quizApi)) out.quizApi = raw.quizApi; else warn("gamesPortal.quizApi ignored: not an https:// link"); }
    if (raw.bracketApi) { if (okUrl(raw.bracketApi)) out.bracketApi = raw.bracketApi; else warn("gamesPortal.bracketApi ignored: not an https:// link"); }
    if (raw.utm && typeof raw.utm === "object" && txt(raw.utm.source) && txt(raw.utm.medium) && txt(raw.utm.campaign)) out.utm = { source: txt(raw.utm.source), medium: txt(raw.utm.medium), campaign: txt(raw.utm.campaign) };
    else if (raw.utm) warn("gamesPortal.utm needs source, medium and campaign; links go out without UTM tags");
    var seen = {};
    (Array.isArray(raw.cards) ? raw.cards : []).forEach(function (c, i) {
      var who = "gamesPortal card in position " + (i + 1), why = [];
      if (!c || typeof c !== "object") { warn(who + " skipped: not a card"); return; }
      var id = txt(c.id), status = c.status == null ? "live" : txt(c.status), layout = c.layout == null ? "column" : txt(c.layout), kind = txt(c.kind);
      if (!/^[a-z0-9-]+$/.test(id)) why.push("id needs lower case letters, numbers and dashes");
      else if (seen[id]) why.push("id \"" + id + "\" is used twice");
      if (!txt(c.title)) why.push("title is empty");
      if (["live", "soon", "hidden"].indexOf(status) < 0) why.push("status \"" + status + "\" should be live, soon or hidden");
      if (["full", "column"].indexOf(layout) < 0) why.push("layout \"" + layout + "\" should be full or column");
      if (kind && ["grid", "quiz", "mvp", "bracket"].indexOf(kind) < 0) { warn(who + ": kind \"" + kind + "\" ignored"); kind = ""; }
      if (status === "live" && !okUrl(c.url)) why.push("a live card needs an https:// url");
      if (c.image && !okUrl(c.image)) { warn(who + ": image ignored, not an https:// link"); c.image = ""; }
      if (why.length) { warn(who + " skipped: " + why.join("; ")); return; }
      seen[id] = true;
      if (status === "hidden") return;
      out.cards.push({ id: id, kind: kind, layout: layout, status: status, order: typeof c.order === "number" ? c.order : i + 1, _i: i, theme: txt(c.theme) === "dark" ? "dark" : "",
        kicker: txt(c.kicker), badge: txt(c.badge), badgeClosed: txt(c.badgeClosed), sponsor: txt(c.sponsor), prize: txt(c.prize), title: txt(c.title), body: txt(c.body), bodyFallback: txt(c.bodyFallback),
        meta: txt(c.meta), metaClosed: txt(c.metaClosed), metaLive: txt(c.metaLive), ctaLabel: txt(c.ctaLabel), ctaLabelClosed: txt(c.ctaLabelClosed), url: status === "live" ? c.url : "",
        image: txt(c.image), alt: txt(c.alt), imagePos: /^[a-z0-9% ]{1,30}$/i.test(txt(c.imagePos)) ? txt(c.imagePos) : "center" });
    });
    out.cards.sort(function (a, b) { return a.order - b.order || a._i - b._i; });
    return out;
  }

  /* HoopsFest Perth page (data.js hoopsfest). Anything broken is skipped with a warning; null if the section is missing. */
  function hoopsfest(raw) {
    if (!raw || typeof raw !== "object") return null;
    function txt(v) { return typeof v === "string" ? v.trim() : ""; }
    function link(v, who) { v = txt(v); if (v && !okUrl(v)) { warn("hoopsfest." + who + " ignored: not an https:// link"); return ""; } return v; }
    function cards(list, who) {
      var out = [];
      (Array.isArray(list) ? list : []).forEach(function (c, i) {
        var n = "hoopsfest." + who + " " + (i + 1);
        if (!c || typeof c !== "object" || !txt(c.title) || !okUrl(txt(c.url))) { warn(n + " skipped: it needs a title and an https:// url"); return; }
        out.push({ title: txt(c.title), body: txt(c.body), label: txt(c.label), url: txt(c.url), image: link(c.image, n + " image"), alt: txt(c.alt) });
      });
      return out;
    }
    var o = { site: link(raw.site, "site"), heading: txt(raw.heading) || "HoopsFest", dates: txt(raw.dates), tagline: txt(raw.tagline), background: link(raw.background, "background"),
      players: [], partners: [], aboutHeading: txt(raw.aboutHeading), aboutBody: txt(raw.aboutBody), about: cards(raw.about, "about"),
      scheduleHeading: txt(raw.scheduleHeading) || "Our game", schedule: link(raw.schedule, "schedule"), scheduleLabel: txt(raw.scheduleLabel),
      game: null, ticketsHeading: txt(raw.ticketsHeading), tickets: cards(raw.tickets, "tickets"), perth: null,
      travelHeading: txt(raw.travelHeading), travelLabel: txt(raw.travelLabel), travel: cards(raw.travel, "travel"), travelUrl: link(raw.travelUrl, "travelUrl"), travelButton: txt(raw.travelButton) };
    (Array.isArray(raw.players) ? raw.players : []).forEach(function (p, i) {
      if (!p || !txt(p.src)) return;
      /* http://localhost is allowed so a picture can be previewed from a local file; the live site always uses https. */
      if (!okUrl(txt(p.src)) && !/^http:\/\/localhost[:\/][^\s"'<>]*$/.test(txt(p.src))) { warn("hoopsfest.players " + (i + 1) + " skipped: src is not an https:// link"); return; }
      if (!txt(p.alt)) { warn("hoopsfest.players " + (i + 1) + " skipped: it needs alt text"); return; }
      o.players.push({ src: txt(p.src), alt: txt(p.alt), scale: typeof p.scale === "number" && p.scale >= 0.5 && p.scale <= 2.5 ? p.scale : 1 });
      if (p.scale != null && o.players[o.players.length - 1].scale !== p.scale) warn("hoopsfest.players " + (i + 1) + " scale ignored: use a number from 0.5 to 2.5");
    });
    (Array.isArray(raw.partners) ? raw.partners : []).forEach(function (p, i) {
      if (p && txt(p.name) && okUrl(txt(p.url)) && okUrl(txt(p.logo))) o.partners.push({ name: txt(p.name), url: txt(p.url), logo: txt(p.logo) });
      else warn("hoopsfest.partners " + (i + 1) + " skipped: it needs a name, url and logo (https:// links)");
    });
    var g = raw.game;
    if (g && typeof g === "object") {
      var why = [];
      if (!realDate(g.date)) why.push("date \"" + g.date + "\" is not a real YYYY-MM-DD date");
      if (!TIME.test(g.tip)) why.push("tip \"" + g.tip + "\" is not HH:MM");
      if (!txt(g.opp)) why.push("opp is empty");
      if (!txt(g.venue)) why.push("venue is empty");
      if (why.length) warn("hoopsfest.game skipped: " + why.join("; "));
      else o.game = { date: g.date, tip: g.tip, opp: txt(g.opp), venue: txt(g.venue), tickets: link(g.tickets, "game.tickets"), box: link(g.box, "game.box"),
        hawksLogo: link(g.hawksLogo, "game.hawksLogo"), oppLogo: link(g.oppLogo, "game.oppLogo"), _tip: toUtc(g.date, g.tip), _end: toUtc(g.date, g.tip) + GAME_HOURS * 3600000 };
    }
    var pr = raw.perth;
    if (pr && txt(pr.heading) && okUrl(txt(pr.url))) o.perth = { heading: txt(pr.heading), label: txt(pr.label), button: txt(pr.button) || "Visit Perth", url: txt(pr.url), image: link(pr.image, "perth.image") };
    else if (pr) warn("hoopsfest.perth skipped: it needs a heading and an https:// url");
    return o;
  }

  /* Photo galleries (data.js galleries). A bad picture is skipped with a warning; a gallery with no good pictures is skipped. */
  var GAL_RATIO = { "auto": ["auto", 0, 0], "4:3": ["4 / 3", 1600, 1200], "4:5": ["4 / 5", 1080, 1350], "1:1": ["1 / 1", 1080, 1080], "3:2": ["3 / 2", 1620, 1080] };
  function galleries(raw) {
    var out = Object.create(null);
    if (!raw || typeof raw !== "object") return out;
    function txt(v) { return typeof v === "string" ? v.trim() : ""; }
    Object.keys(raw).forEach(function (k) {
      var g = raw[k], who = "galleries." + k, imgs = [];
      if (!g || typeof g !== "object") { warn(who + " skipped: not a gallery"); return; }
      var layout = g.layout == null ? "grid" : txt(g.layout);
      if (layout !== "grid" && layout !== "slider") { warn(who + ".layout \"" + layout + "\" should be grid or slider; using grid"); layout = "grid"; }
      var ratio = g.ratio == null ? (layout === "slider" ? "4:3" : "4:5") : txt(g.ratio), accent = g.accent == null ? "red" : txt(g.accent), cols = g.columns == null ? 2 : g.columns;
      if (!own(GAL_RATIO, ratio)) { warn(who + ".ratio \"" + ratio + "\" should be 4:5, 4:3, 1:1, 3:2 or auto; using " + (layout === "slider" ? "4:3" : "4:5")); ratio = layout === "slider" ? "4:3" : "4:5"; }
      if (layout === "slider" && ratio === "auto") { warn(who + ".ratio auto does not work with the slider (it needs one fixed shape); using 4:3"); ratio = "4:3"; }
      if (accent !== "red" && accent !== "teal" && accent !== "yellow") { warn(who + ".accent \"" + accent + "\" should be red, teal or yellow; using red"); accent = "red"; }
      if (cols !== 2 && cols !== 3) { warn(who + ".columns should be 2 or 3; using 2"); cols = 2; }
      (Array.isArray(g.images) ? g.images : []).forEach(function (im, i) {
        var n = who + ".images " + (i + 1);
        if (!im || typeof im !== "object" || !okUrl(txt(im.src))) { warn(n + " skipped: it needs an https:// src"); return; }
        if (!txt(im.alt)) { warn(n + " skipped: it needs alt text"); return; }
        var full = txt(im.full);
        if (full && !okUrl(full)) { warn(n + " full ignored: not an https:// link"); full = ""; }
        var w = im.width, h = im.height, size = Number.isInteger(w) && Number.isInteger(h) && w > 0 && h > 0;
        if ((w != null || h != null) && !size) warn(n + " width and height ignored: both need to be whole numbers");
        var focus = txt(im.focus);
        if (focus && !/^\d{1,3}% \d{1,3}%$/.test(focus)) { warn(n + " focus ignored: use two percentages like \"50% 20%\""); focus = ""; }
        imgs.push({ focus: focus, w: size ? w : 0, h: size ? h : 0, src: txt(im.src), full: full, alt: txt(im.alt), eyebrow: txt(im.eyebrow), title: txt(im.title), caption: txt(im.caption) });
      });
      if (!imgs.length) { warn(who + " skipped: it has no pictures with an https:// src and alt text"); return; }
      out[k] = { overline: txt(g.overline), heading: txt(g.heading), intro: txt(g.intro), label: txt(g.label) || txt(g.heading) || "Photo gallery", layout: layout, ratio: ratio, accent: accent, columns: cols, images: imgs };
    });
    return out;
  }

  /* Girls in the Game camps. A camp stays up until 6 hours after its start time. */
  var CAMP_HOURS = 6;
  function camps(raw) {
    var list = raw && Array.isArray(raw.camps) ? raw.camps : [];
    if (raw && !Array.isArray(raw.camps)) warn("girlsInTheGame has no camps list");
    var out = [];
    list.forEach(function (c, i) {
      var who = "Girls in the Game camp " + (i + 1), why = [];
      if (!c || typeof c !== "object") { warn(who + " skipped: not a camp line"); return; }
      if (!realDate(c.date)) why.push("date \"" + c.date + "\" is not a real YYYY-MM-DD date");
      if (!TIME.test(c.time)) why.push("time \"" + c.time + "\" is not HH:MM");
      if (typeof c.venue !== "string" || !c.venue.trim()) why.push("venue is empty");
      if (c.rego && !okUrl(c.rego)) why.push("rego is not an https:// link");
      if (why.length) { warn(who + " skipped: " + why.join("; ")); return; }
      out.push({ date: c.date, time: c.time, venue: c.venue.trim(), rego: c.rego || "",
        details: typeof c.details === "string" ? c.details.trim() : "",
        _end: toUtc(c.date, c.time) + CAMP_HOURS * 3600000 });
    });
    return out.sort(function (a, b) { return a._end - b._end; });
  }

  /* Game MVP vote windows: every game, home and away. Voting opens at tip-off and closes at
     closeTime (Sydney) closeDaysAfter days after the game date. Missing section = never open. */
  function mvpVote(raw) {
    var out = { image: "", windows: [] };
    if (!raw) return out;
    if (raw.image && okUrl(raw.image)) out.image = raw.image;
    else if (raw.image) warn("mvpVote.image ignored: not an https:// link");
    var days = raw.closeDaysAfter, close = raw.closeTime;
    if (!(typeof days === "number" && days >= 0 && Math.floor(days) === days)) { warn("mvpVote.closeDaysAfter should be a whole number; using 2"); days = 2; }
    if (!TIME.test(close)) { warn("mvpVote.closeTime \"" + close + "\" is not HH:MM; using 15:00"); close = "15:00"; }
    (Array.isArray(raw.games) ? raw.games : []).forEach(function (g, i) {
      var who = "MVP vote game in position " + (i + 1), why = [];
      if (!g || typeof g !== "object") { warn(who + " skipped: not a game line"); return; }
      if (!realDate(g.date)) why.push("date \"" + g.date + "\" is not a real YYYY-MM-DD date");
      if (!TIME.test(g.tip)) why.push("tip \"" + g.tip + "\" is not HH:MM");
      if (typeof g.opp !== "string" || !g.opp.trim()) why.push("opp (opponent) is empty");
      if (why.length) { warn(who + " skipped: " + why.join("; ")); return; }
      var d = g.date.split("-").map(Number), c = new Date(Date.UTC(d[0], d[1] - 1, d[2] + days));
      var cd = c.getUTCFullYear() + "-" + ("0" + (c.getUTCMonth() + 1)).slice(-2) + "-" + ("0" + c.getUTCDate()).slice(-2);
      out.windows.push({ date: g.date, tip: g.tip, opp: g.opp.trim(), round: Number.isInteger(g.round) && g.round > 0 ? g.round : 0, _open: toUtc(g.date, g.tip), _close: toUtc(cd, close) });
    });
    if (raw.games && !Array.isArray(raw.games)) warn("mvpVote has no games list");
    return out;
  }
  /* The game whose vote is open now (the most recent tip-off if two overlap), or null. */
  function mvpOpen(now) {
    var w = H.data.mvpVote.windows, hit = null;
    for (var i = 0; i < w.length; i++) if (w[i]._open <= now && now < w[i]._close && (!hit || w[i]._open > hit._open)) hit = w[i];
    return hit;
  }
  /* The next game whose vote hasn't opened yet, or null after the last game. */
  function mvpNext(now) {
    var w = H.data.mvpVote.windows, hit = null;
    for (var i = 0; i < w.length; i++) if (w[i]._open > now && (!hit || w[i]._open < hit._open)) hit = w[i];
    return hit;
  }
  /* "Friday 7:30pm" within the next six days, otherwise "Friday 4th December, 7:30pm". */
  function mvpWhen(w, now) {
    var t = U.time(w.tip), soon = w._open - now < 6 * 86400000;
    return (soon ? fmt(w.date, { weekday: "long" }) : U.longDate(w.date) + ",") + " " + t;
  }
  /* Prize line shown with the vote in mvp-vote and trivia-mvp. */
  var MVP_PRIZE = "One lucky winner will win a Hawks cap after each game, and every voter goes into the draw to win $5000 at the end of the season.";
  /* The prize line as HTML, with the amount picked out (red on the black panels it appears on). cls is the module's amount class. */
  function prizeHtml(cls) { return esc(MVP_PRIZE).replace("$5000", function () { return '<span class="' + cls + '">$5000</span>'; }); }
  H.mvpOpen = mvpOpen;

  /* Hawks in Business events. An event is past (shown grey) from its end time, or from midnight
     after its date when it has no end time; an event with only a month is past when that month ends. */
  function ymd(y, m, d) { var x = new Date(Date.UTC(y, m - 1, d)); return x.getUTCFullYear() + "-" + ("0" + (x.getUTCMonth() + 1)).slice(-2) + "-" + ("0" + x.getUTCDate()).slice(-2); }
  function biz(raw, games) {
    var out = { tickets: "", events: [] };
    if (!raw) return out;
    if (raw.tickets && okUrl(raw.tickets)) out.tickets = raw.tickets;
    else if (raw.tickets) warn("hawksInBusiness.tickets ignored: not an https:// link");
    if (raw.events && !Array.isArray(raw.events)) warn("hawksInBusiness has no events list");
    function txt(v) { return typeof v === "string" ? v.trim() : ""; }
    (Array.isArray(raw.events) ? raw.events : []).forEach(function (e, i) {
      var who = "Hawks in Business event " + (i + 1), why = [];
      if (!e || typeof e !== "object") { warn(who + " skipped: not an event line"); return; }
      var start = txt(e.start), end = txt(e.end), d, c;
      if (e.date != null) { if (!realDate(e.date)) why.push("date \"" + e.date + "\" is not a real YYYY-MM-DD date"); }
      else if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(e.month)) why.push("needs a date (YYYY-MM-DD) or a month (YYYY-MM)");
      if (!txt(e.title)) why.push("title is empty");
      if (start && start !== "TBC" && !TIME.test(start)) why.push("start \"" + start + "\" is not HH:MM or TBC");
      if (end && !(TIME.test(end) && TIME.test(start))) why.push("end \"" + end + "\" needs to be HH:MM, with a start time");
      if (why.length) { warn(who + " skipped: " + why.join("; ")); return; }
      c = { date: e.date || "", month: e.date ? e.date.slice(0, 7) : e.month, title: txt(e.title), venue: txt(e.venue), start: start, end: end,
        price: txt(e.price), presenter: txt(e.presenter), cw: "", _cwOff: 0,
        details: (Array.isArray(e.details) ? e.details : [e.details]).map(txt).filter(Boolean) };
      if (e.game != null) {
        var g = games.filter(function (x) { return x.n === e.game; })[0];
        if (g && g.courtWalk) { c.cw = g.courtWalk; c._cwOff = g._cwOff; c.cwLabel = courtWalkLabel(g); }
        else warn(who + ": game " + e.game + " has no Court Walk link in the games list, so no Court Walk button");
      }
      d = c.month.split("-").map(Number);
      c._end = c.date ? (end ? toUtc(c.date, end) : toUtc(ymd(d[0], d[1], +c.date.slice(8) + 1), "00:00")) : toUtc(ymd(d[0], d[1] + 1, 1), "00:00");
      c._key = c.date || c.month + "-99";
      c._i = i;
      out.events.push(c);
    });
    out.events.sort(function (a, b) { return a._key < b._key ? -1 : a._key > b._key ? 1 : a._i - b._i; });
    return out;
  }

  /* ---------------- Shared game state ---------------- */

  /* The active game is the first that hasn't finished (2 hours after tip-off, GAME_HOURS).
     phase: "countdown" before tip-off, "live" from tip-off until then, "wrap" after the season. */
  function state() {
    var now = U.now(), G = H.data.games;
    for (var i = 0; i < G.length; i++) {
      if (G[i]._end > now) return { i: i, game: G[i], now: now, phase: now >= G[i]._tip ? "live" : "countdown" };
    }
    return { i: -1, game: null, now: now, phase: "wrap" };
  }
  H.state = state;

  var last = null, timer = null;
  function tick() {
    var s = state(), changed = !last || s.i !== last.i;
    last = s;
    H.instances.forEach(function (x) {
      if (!x.update) return;
      try { x.update(s, changed); } catch (e) { fail("update failed for " + x.name + ": " + e.message); }
    });
  }

  /* ---------------- Styles and fonts (once per page) ---------------- */

  var styleEl = null, cssDone = {};
  function addCss(name, css) {
    if (cssDone[name]) return;
    cssDone[name] = true;
    if (!styleEl) { styleEl = D.createElement("style"); styleEl.id = "hawks-embeds-css"; D.head.appendChild(styleEl); }
    styleEl.appendChild(D.createTextNode(css + "\n"));
  }
  function addFonts() {
    if (D.querySelector('link[href*="fonts.googleapis.com"][href*="Anton"]')) return;
    [["preconnect", "https://fonts.googleapis.com"], ["preconnect", "https://fonts.gstatic.com", true],
     ["stylesheet", "https://fonts.googleapis.com/css2?family=Anton&family=Poppins:wght@400;700&display=swap"]].forEach(function (a) {
      var l = D.createElement("link"); l.rel = a[0]; l.href = a[1]; if (a[2]) l.crossOrigin = "anonymous"; D.head.appendChild(l);
    });
  }

  /* ---------------- Rendering placeholders ---------------- */

  var primaries = {};
  /* The primary instance of a module owns the page-level anchors (#game-N, #plan-*).
     It is the one marked data-hawks-primary, otherwise the first on the page. */
  function pickPrimaries() {
    [].forEach.call(D.querySelectorAll("[data-hawks]"), function (el) {
      var n = el.getAttribute("data-hawks");
      if (!primaries[n]) primaries[n] = D.querySelector('[data-hawks="' + n + '"][data-hawks-primary]') || el;
    });
  }

  function scan() {
    if (!H.data) return;
    pickPrimaries();
    var s = state(), added = false;
    [].forEach.call(D.querySelectorAll("[data-hawks]:not([data-hawks-ready])"), function (el) {
      var name = el.getAttribute("data-hawks"), mod = own(H.modules, name), extra;
      if (mod && mod.extra) {
        /* This module has its own data file: load it the first time it's needed, render when it arrives. */
        extra = loadExtra(mod.extra);
        if (extra === LOADING) return;
      }
      el.setAttribute("data-hawks-ready", "");
      if (!mod) { warn("unknown embed \"" + name + "\"; leaving its fallback link in place. Check the spelling in the placeholder."); return; }
      if (mod.extra && !extra) return;
      var orig = el.innerHTML;
      try {
        addFonts();
        addCss("_host", ".hk-host{display:block;container-type:inline-size;margin:0;padding:0;}");
        addCss(mod.cssKey || name, mod.css);
        el.classList.add("hk-host");
        var x = mod.render(el, { primary: primaries[name] === el, state: s, data: H.data, extra: extra, theme: el.getAttribute("data-hawks-theme") === "light" ? "light" : "dark" }) || {};
        x.name = name; x.el = el; x.primary = primaries[name] === el;
        H.instances.push(x);
        added = true;
      } catch (e) {
        el.innerHTML = orig;
        el.classList.remove("hk-host");
        fail("could not render \"" + name + "\": " + e.message + ". Leaving its fallback link in place.");
      }
    });
    if (added) {
      last = null; tick();
      if (!timer) timer = setInterval(tick, 1000);
      route();
    }
  }
  H.scan = scan;

  /* Module data files (for example top10.js), loaded only on pages that use that module.
     Returns LOADING while the file is on its way, the checked data once it has arrived,
     or null if it failed (the placeholder then keeps its fallback link). */
  var LOADING = {}, extras = {};
  function loadExtra(spec) {
    var f = spec.file;
    if (f in extras) return extras[f];
    extras[f] = LOADING;
    loadFile(f, function () {
      var raw = W[spec.global];
      if (!raw) fail(f + " did not set window." + spec.global + ". Check " + f + " for a typo (a missing comma or quote mark).");
      extras[f] = raw ? spec.validate(raw) : null;
      scan();
    }, function (src) { fail("could not load " + src + ". Those embeds are showing their fallback links."); extras[f] = null; scan(); });
    return LOADING;
  }

  /* ---------------- Hash links ---------------- */

  function first(name) { for (var i = 0; i < H.instances.length; i++) if (H.instances[i].name === name && H.instances[i].primary) return H.instances[i]; return null; }
  function route() {
    var h = location.hash;
    if (!h) return;
    var m = /^#game-(\d+)$/.exec(h);
    if (m) {
      var n = +m[1], s = state(), up = first("upcoming-games"), ng = first("next-game");
      if (up && up.openGame && up.openGame(n)) return;
      if (s.game && s.game.n === n && ng) ng.el.scrollIntoView({ block: "start" });
      return;
    }
    H.instances.forEach(function (x) { if (x.primary && x.onHash) x.onHash(h); });
  }
  W.addEventListener("hashchange", route);

  /* ================================================================
     MODULES
     Each module: H.modules[name] = { css: "...", render(el, ctx) }.
     render() fills el and returns an instance object with optional
     update(state, gameChanged), onHash(hash) and openGame(n).
     ================================================================ */
  var M = H.modules;

  /* MODULES:START */

  /* Key times list items for a game, shared by next-game and upcoming-games. */
  /* A game's Court Walk link while it's still on sale, otherwise "". */
  function courtWalkFor(g, now) { return g.courtWalk && now < g._cwOff ? g.courtWalk : ""; }
  /* Sydney time zone name at a game's tip-off: AEDT in daylight saving, AEST otherwise. */
  function tzName(g) {
    var d = g.date.split("-").map(Number), t = g.tip.split(":").map(Number);
    return Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1]) - g._tip === 11 * 3600000 ? "AEDT" : "AEST";
  }
  /* Where-to-watch line (NBL broadcast wording: "Watch live on" must stay word for word).
     Before tip-off: "Watch live on ESPN from 7:30pm AEDT."; during the game: "Watch live on ESPN." */
  function watchLine(g, live) { return g.watch ? "Watch live on " + g.watch + (live ? "." : " from " + U.time(g.tip) + " " + tzName(g) + ".") : ""; }
  function courtWalkLabel(g) { return "Court Walk tickets: Hawks v " + g.opp + ", " + U.longDate(g.date); }

  /* Pre-game function tickets (links.functionTickets, the club's Eventbrite page):
     a "Buy ticket" link under that time, or null if there's no link. */
  function fnTickets(g, cls) {
    var fn = H.data.links.functionTickets;
    return fn ? '<a class="' + cls + '"' + ext(fn) + ' aria-label="Buy ticket: pre-game function, Hawks v ' + esc(g.opp) + '">Buy ticket</a>' : "";
  }

  /* A small link to one FAQ answer (data.js faqLinks + links.faqPage), or "" if either is missing. */
  function faqUrl(key) {
    var id = H.data.faqLinks && H.data.faqLinks[key], page = H.data.links.faqPage;
    return id && page ? page + "#faq-" + id : "";
  }
  function faqLink(key, cls, text, label) {
    var u = faqUrl(key);
    return u ? '<a class="' + cls + '"' + ext(u) + (label ? ' aria-label="' + esc(label) + '"' : "") + ">" + esc(text) + "</a>" : "";
  }
  /* Extra links under key times: Buy ticket and "What's included?" under the pre-game function,
     "When does it finish?" under tip-off. p is the module's class prefix. */
  function timeExtras(g, p) {
    return {
      func: fnTickets(g, p + "__tbuy") + faqLink("preGame", p + "__tfaq", "What's included?", "What's included? Pre-game function FAQ"),
      tip: faqLink("finish", p + "__tfaq", "When does it finish?", "When does it finish? Game finish time FAQ")
    };
  }

  /* extra (optional): HTML to add under a time's label, keyed by time field, e.g. { func: "<a ...>" }. */
  function keyTimes(g, p, extra) {
    return H.data.times.map(function (t) {
      return g[t[0]] ? '<li><span class="' + p + '__t">' + esc(U.time(g[t[0]])) + '</span><span class="' + p + '__tl">' + esc(t[1]) + "</span>" + ((extra && extra[t[0]]) || "") + "</li>" : "";
    }).join("");
  }

  /* ---------------- next-game (.hkng) ----------------
     Next home game, preview link (once set), countdown, key times, ticket panels. */
  M["next-game"] = {
    css: [
      ".hkng{--r:#FF0013;--dr:#BF0000;--k:#000;--w:#FFF;--t:#4FC3BE;--e:cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;display:block;background:var(--k);color:var(--w);padding:48px 32px;margin:0;border-top:6px solid var(--r);text-align:center;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.4;scroll-margin-top:120px;}",
      ".hkng *,.hkng *::before,.hkng *::after{box-sizing:border-box;}",
      ".hkng[hidden],.hkng [hidden]{display:none !important;}",
      ".hkng .hkng__inner{max-width:800px;margin:0 auto;}",
      ".hkng .hkng__over{font-weight:700;font-size:12px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:var(--r);margin:0 0 12px;}",
      ".hkng .hkng__head,.hkng .hkng__num,.hkng .hkng__status,.hkng .hkng__oh{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:0.01em;}",
      ".hkng .hkng__head{line-height:0.95;font-size:clamp(28px,4.5cqw,40px);color:var(--w);margin:0 0 10px;padding:0;}",
      ".hkng .hkng__meta{font-size:16px;line-height:1.55;color:#D8D8D8;margin:0 0 28px;}",
      ".hkng .hkng__meta--tight{margin-bottom:8px;}",
      ".hkng .hkng__pv{font-size:16px;line-height:1.5;margin:0 0 28px;}",
      ".hkng .hkng__pv--tight{margin-bottom:8px;}",
      /* Where to watch, under the date: during the game, and any time a game is sold out. */
      ".hkng .hkng__tvt{font-weight:700;font-size:clamp(17px,2.2cqw,20px);line-height:1.4;color:var(--w);margin:0 0 28px;}",
      ".hkng .hkng__pvl,.hkng .hkng__pvl:link,.hkng .hkng__pvl:visited{font-weight:700;color:var(--w);text-decoration:underline;text-underline-offset:3px;}",
      ".hkng .hkng__pvl:hover{color:var(--r);text-decoration:underline;}",
      ".hkng .hkng__pvl:focus-visible{outline:2px solid var(--w);outline-offset:2px;}",
      ".hkng .hkng__timer{display:flex;justify-content:center;gap:12px;margin:0;padding:0;list-style:none;}",
      ".hkng .hkng__unit{flex:0 1 112px;min-width:0;padding:16px 4px 12px;border:2px solid rgba(255,255,255,0.2);margin:0;line-height:1;list-style:none;}",
      ".hkng .hkng__num{display:block;font-size:clamp(36px,8cqw,64px);line-height:1;color:var(--w);}",
      ".hkng .hkng__lbl{display:block;font-weight:700;font-size:12px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:var(--r);margin-top:8px;}",
      ".hkng .hkng__status{font-size:clamp(36px,8cqw,64px);line-height:0.95;color:var(--r);margin:0;}",
      ".hkng .hkng__times{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));list-style:none;margin:28px 0 0;padding:20px 0 0;border-top:2px solid rgba(255,255,255,0.2);gap:16px 8px;}",
      ".hkng .hkng__times li{margin:0;padding:0;line-height:1.2;list-style:none;}",
      ".hkng .hkng__t{display:block;font-weight:700;font-size:20px;line-height:1.2;color:var(--w);}",
      ".hkng .hkng__tl{display:block;font-size:13px;line-height:1.3;color:#D8D8D8;margin-top:4px;}",
      ".hkng .hkng__tbuy,.hkng .hkng__tbuy:link,.hkng .hkng__tbuy:visited{display:inline-block;margin-top:6px;font-weight:700;font-size:13px;line-height:1.3;color:var(--w);text-decoration:underline;text-underline-offset:3px;}",
      ".hkng .hkng__tbuy:hover{color:var(--r);text-decoration:underline;}",
      ".hkng .hkng__tbuy:focus-visible{outline:2px solid var(--w);outline-offset:2px;}",
      /* FAQ links: quieter than Buy ticket (regular weight, body colour), same tab. */
      ".hkng .hkng__tfaq,.hkng .hkng__tfaq:link,.hkng .hkng__tfaq:visited{display:block;width:max-content;max-width:100%;margin:6px auto 0;font-weight:400;font-size:13px;line-height:1.3;color:#D8D8D8;text-decoration:underline;text-underline-offset:3px;}",
      ".hkng .hkng__tfaq:hover{color:var(--w);text-decoration:underline;}",
      ".hkng .hkng__tfaq:focus-visible{outline:2px solid var(--w);outline-offset:2px;}",
      ".hkng .hkng__cwq{margin:10px 0 0;font-size:13px;line-height:1.3;}",
      ".hkng .hkng__btn{display:inline-block;background:var(--r);color:var(--w);font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:16px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;text-decoration:none;padding:16px 28px;margin:0;border:2px solid var(--r);border-radius:0;transition:background-color 120ms var(--e),border-color 120ms var(--e),color 120ms var(--e),transform 100ms var(--e);}",
      ".hkng .hkng__btn:link,.hkng .hkng__btn:visited{color:var(--w);text-decoration:none;}",
      ".hkng .hkng__btn:hover{background:var(--dr);border-color:var(--dr);color:var(--w);text-decoration:none;}",
      ".hkng .hkng__btn:active{transform:scale(0.98);}",
      ".hkng .hkng__btn:focus-visible{outline:2px solid var(--w);outline-offset:2px;}",
      ".hkng .hkng__btn--inv,.hkng .hkng__btn--inv:link,.hkng .hkng__btn--inv:visited{background:var(--w);border-color:var(--w);color:var(--k);}",
      ".hkng .hkng__btn--inv:hover{background:var(--k);border-color:var(--k);color:var(--w);}",
      /* Secondary outline button (white on black); hover fills white. */
      ".hkng .hkng__btn--sec,.hkng .hkng__btn--sec:link,.hkng .hkng__btn--sec:visited{background:transparent;border-color:var(--w);color:var(--w);}",
      ".hkng .hkng__btn--sec:hover{background:var(--w);border-color:var(--w);color:var(--k);}",
      ".hkng .hkng__gd{margin:24px 0 0;}",
      /* Court Walk: teal with black text (white on teal fails contrast); hover goes white. */
      ".hkng .hkng__cw{margin:28px 0 0;}",
      ".hkng .hkng__btn--cw,.hkng .hkng__btn--cw:link,.hkng .hkng__btn--cw:visited{background:var(--t);border-color:var(--t);color:var(--k);}",
      ".hkng .hkng__btn--cw:hover{background:var(--w);border-color:var(--w);color:var(--k);}",
      ".hkng .hkng__tix{display:grid;grid-template-columns:repeat(3,1fr);margin-top:32px;}",
      ".hkng .hkng__tix--two{grid-template-columns:repeat(2,1fr);}",
      ".hkng .hkng__tix--one{grid-template-columns:1fr;}",
      ".hkng .hkng__opt{display:flex;flex-direction:column;align-items:center;gap:18px;padding:32px 16px;border:2px solid transparent;margin:0;}",
      ".hkng .hkng__opt--r{background:var(--r);}",
      ".hkng .hkng__opt--w{background:var(--w);}",
      ".hkng .hkng__opt--k{background:var(--k);border-color:rgba(255,255,255,0.2);}",
      ".hkng .hkng__oh{font-size:clamp(20px,2.4cqw,24px);line-height:1;margin:0;padding:0;color:var(--w);}",
      /* One panel: bigger heading; the line is 19px bold because white on red only passes contrast as large text. */
      ".hkng .hkng__tix--one .hkng__oh{font-size:clamp(28px,4cqw,36px);}",
      ".hkng .hkng__ol{font-weight:700;font-size:19px;line-height:1.4;color:var(--w);max-width:560px;margin:0;}",
      ".hkng .hkng__opt--w .hkng__oh{color:var(--k);}",
      ".hkng .hkng__opt--k .hkng__oh{color:var(--r);}",
      ".hkng .hkng__opt--r .hkng__btn:focus-visible{outline-color:var(--w);}",
      ".hkng .hkng__opt--w .hkng__btn:focus-visible{outline-color:var(--k);}",
      ".hkng .hkng__opt--k .hkng__btn--inv:hover{background:var(--r);border-color:var(--r);color:var(--w);}",
      /* Where to watch on game day with tickets on sale: an information line under the tickets, not a button. */
      ".hkng .hkng__tv{font-size:16px;line-height:1.5;color:#D8D8D8;margin:28px 0 0;}",
      ".hkng .hkng__pk{font-size:15px;line-height:1.5;color:#D8D8D8;margin:24px 0 0;}",
      ".hkng .hkng__pick,.hkng .hkng__pick:link,.hkng .hkng__pick:visited{font-weight:700;color:var(--w);text-decoration:underline;text-underline-offset:3px;}",
      ".hkng .hkng__pick:hover{color:var(--r);text-decoration:underline;}",
      ".hkng .hkng__pick:focus-visible{outline:2px solid var(--w);outline-offset:2px;}",
      "@container (max-width:700px){",
      ".hkng{padding:36px 16px;}",
      ".hkng .hkng__timer{gap:8px;}",
      ".hkng .hkng__unit{padding:12px 2px 10px;}",
      ".hkng .hkng__lbl{font-size:11px;}",
      ".hkng .hkng__tix{grid-template-columns:1fr;}",
      ".hkng .hkng__opt{padding:24px 16px;gap:14px;}",
      ".hkng .hkng__btn{display:block;width:100%;padding:16px 20px;}",
      "}",
      "@media (prefers-reduced-motion:reduce){.hkng .hkng__btn{transition:none;}.hkng .hkng__btn:active{transform:none;}}"
    ].join("\n"),

    render: function (el, ctx) {
      var L = ctx.data.links, hide = function (url) { return url ? "" : " hidden"; };
      function ticketPanels() {
        /* Season membership: with links.member empty (between seasons), the panel and the
           membership line underneath are left out, and the other two panels share the row. */
        return '<div class="hkng__tix' + (L.member ? "" : " hkng__tix--two") + '">' +
        '<div class="hkng__opt hkng__opt--r"><h3 class="hkng__oh">Single game ticket</h3>' +
        '<a class="hkng__btn hkng__btn--inv" data-k="single" href="#">Buy tickets</a></div>' +
        '<div class="hkng__opt hkng__opt--w"><h3 class="hkng__oh">3 &amp; 5 game Flexi pack</h3>' +
        '<a class="hkng__btn" data-k="flexi"' + ext(L.flexi) + ' aria-label="Pick your games: 3 and 5 game Flexi pack"' + hide(L.flexi) + '>Pick your games</a></div>' +
        (L.member ? '<div class="hkng__opt hkng__opt--k"><h3 class="hkng__oh">Season membership</h3>' +
          '<a class="hkng__btn hkng__btn--inv" data-k="member"' + ext(L.member) + ' aria-label="Join now: season membership">Join now</a></div>' : "") +
        "</div>" +
        (L.member ? '<p class="hkng__pk"' + hide(L.picker) + '>Not sure which option suits you? <a class="hkng__pick" data-k="picker"' + ext(L.picker) + ">Try our membership picker</a>" +
          (faqUrl("memberships") ? " or " + faqLink("memberships", "hkng__pick", "compare memberships") : "") + "</p>" : "");
      }
      el.innerHTML =
        '<section class="hkng" aria-label="Next home game">' +
        '<div class="hkng__inner">' +
        '<p class="hkng__over">Next home game</p>' +
        '<h2 class="hkng__head" data-k="head"></h2>' +
        '<p class="hkng__meta" data-k="meta"></p>' +
        '<p class="hkng__pv" data-k="pv" hidden><a class="hkng__pvl" data-k="prev" href="#"></a></p>' +
        '<p class="hkng__tvt" data-k="tvt" hidden></p>' +
        '<ul class="hkng__timer" data-k="timer" role="timer" aria-live="off" aria-label="Time until tip-off" hidden>' +
        '<li class="hkng__unit"><span class="hkng__num" data-k="d">00</span><span class="hkng__lbl">Days</span></li>' +
        '<li class="hkng__unit"><span class="hkng__num" data-k="h">00</span><span class="hkng__lbl">Hours</span></li>' +
        '<li class="hkng__unit"><span class="hkng__num" data-k="m">00</span><span class="hkng__lbl">Mins</span></li>' +
        '<li class="hkng__unit"><span class="hkng__num" data-k="s">00</span><span class="hkng__lbl">Secs</span></li>' +
        "</ul>" +
        '<p class="hkng__status" data-k="status" hidden></p>' +
        /* Game Day Guide button, on every page except the guide itself (links.gameDayGuide). */
        (L.gameDayGuide && pageKey(L.gameDayGuide) !== pageKey(location.href)
          ? '<div class="hkng__gd" data-k="gd"><a class="hkng__btn hkng__btn--sec"' + ext(L.gameDayGuide) + ">Game Day Guide</a></div>" : "") +
        '<ul class="hkng__times" data-k="times"></ul>' +
        '<div class="hkng__cw" data-k="cw" hidden><a class="hkng__btn hkng__btn--cw" data-k="cwa" href="#">Court Walk tickets</a>' +
        (faqUrl("courtWalk") ? '<p class="hkng__cwq">' + faqLink("courtWalk", "hkng__tfaq", "What's a Court Walk?") + "</p>" : "") + "</div>" +
        '<div data-k="tix">' +
        /* One panel to the tickets page (links.ticketsPage). With that link empty, or on the
           tickets page itself, the separate single game, Flexi and membership panels show instead. */
        (L.ticketsPage && pageKey(L.ticketsPage) !== pageKey(location.href)
          ? '<div class="hkng__tix hkng__tix--one"><div class="hkng__opt hkng__opt--r"><h3 class="hkng__oh">Get your tickets</h3>' +
            (ctx.data.ticketsLine ? '<p class="hkng__ol">' + esc(ctx.data.ticketsLine) + "</p>" : "") +
            '<a class="hkng__btn hkng__btn--inv" data-k="options"' + ext(L.ticketsPage) + ">See ticket options</a></div></div>"
          : ticketPanels()) +
        "</div>" +
        '<p class="hkng__tv" data-k="tv" hidden></p>' +
        "</div></section>";

      var root = el.firstChild, k = {};
      [].forEach.call(root.querySelectorAll("[data-k]"), function (n) { k[n.getAttribute("data-k")] = n; });
      var lastTv = null;
      function pad(n) { return (n < 10 ? "0" : "") + n; }

      function fill(g) {
        k.head.textContent = "Hawks v " + g.opp;
        k.meta.textContent = U.longDate(g.date) + ", " + ctx.data.venue;
        k.times.innerHTML = keyTimes(g, "hkng", timeExtras(g, "hkng"));
        k.times.hidden = false;
        if (k.single) {
          var t = U.tickets(g);
          if (t) { setLink(k.single, t); k.single.hidden = false; } else k.single.hidden = true;
          k.single.setAttribute("aria-label", "Buy tickets: single game, Hawks v " + g.opp);
        }
        /* Preview link under the date, only once a preview is set in data.js. */
        var pv = previewFor(g);
        if (pv) { setLink(k.prev, pv); k.prev.textContent = "Read the Hawks v " + g.opp + " preview"; k.pv.hidden = false; }
        else k.pv.hidden = true;
        tight();
      }
      /* The date line sits close to whatever follows it (preview link, where-to-watch line). */
      function tight() {
        k.meta.classList.toggle("hkng__meta--tight", !k.pv.hidden || !k.tvt.hidden);
        k.pv.classList.toggle("hkng__pv--tight", !k.pv.hidden && !k.tvt.hidden);
      }
      function wrap() {
        k.head.textContent = "That's a wrap on the home season";
        k.meta.textContent = "Thanks for every minute of noise, Hawkheads.";
        k.timer.hidden = k.status.hidden = k.times.hidden = k.tix.hidden = k.pv.hidden = k.cw.hidden = k.tv.hidden = k.tvt.hidden = true;
        if (k.gd) k.gd.hidden = true;
        k.meta.classList.remove("hkng__meta--tight");
      }

      return {
        update: function (s, changed) {
          if (s.phase === "wrap") { if (changed) wrap(); return; }
          if (changed) fill(s.game);
          k.tix.hidden = s.game.soldOut;
          /* Court Walk button: checked every tick, so it goes 4 hours before the Court Walk. */
          var cw = courtWalkFor(s.game, s.now);
          if (cw && k.cwa.getAttribute("href") !== cw) { setLink(k.cwa, cw); k.cwa.setAttribute("aria-label", courtWalkLabel(s.game)); }
          k.cw.hidden = !cw;
          /* Where to watch. During the game, or any time a game is sold out: under the date
             ("Watch live on ESPN." / "Sold out. Watch live on ESPN from 7:30pm AEDT.").
             Tickets on sale: "Can't make it..." under the tickets, only in the last WATCH_HOURS. */
          var live = s.phase === "live", w = watchLine(s.game, live), top = live || s.game.soldOut,
            tv = !w ? "" : live ? w : s.game.soldOut ? "Sold out. " + w
            : s.game._tip - s.now <= WATCH_HOURS * 3600000 ? "Can't make it to " + ctx.data.venue + "? " + w : "",
            key = (top ? "t" : "b") + tv;
          if (key !== lastTv) {
            lastTv = key;
            k.tvt.textContent = top ? tv : ""; k.tvt.hidden = !(top && tv);
            k.tv.textContent = top ? "" : tv; k.tv.hidden = top || !tv;
            tight();
          }
          if (s.phase === "live") { k.timer.hidden = true; k.status.textContent = "Game on"; k.status.hidden = false; return; }
          var n = Math.floor((s.game._tip - s.now) / 1000);
          k.d.textContent = pad(Math.floor(n / 86400)); k.h.textContent = pad(Math.floor(n % 86400 / 3600));
          k.m.textContent = pad(Math.floor(n % 3600 / 60)); k.s.textContent = pad(n % 60);
          k.timer.hidden = false; k.status.hidden = true;
        }
      };
    }
  };


  /* ---------------- upcoming-games (.hksl) ----------------
     Collapsed list of home games from the next game onwards (the next game stays until
     2 hours after its tip-off), each with tickets and key times. */
  M["upcoming-games"] = {
    css: [
      ".hksl{--r:#FF0013;--dr:#BF0000;--k:#000000;--w:#FFFFFF;--t:#4FC3BE;--e:cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;display:block;background:var(--w);color:var(--k);padding:32px;margin:0;border-top:6px solid var(--k);font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.4;text-align:left;}",
      ".hksl *,.hksl *::before,.hksl *::after{box-sizing:border-box;}",
      ".hksl .hksl__inner{max-width:880px;margin:0 auto;}",
      ".hksl[hidden],.hksl [hidden]{display:none !important;}",
      ".hksl .hksl__h{margin:0;padding:0;font-size:inherit;line-height:inherit;font-weight:400;}",
      ".hksl .hksl__bar{display:flex;align-items:center;gap:16px;width:100%;margin:0;padding:18px 20px;background:var(--w);color:var(--k);border:2px solid var(--k);border-radius:0;cursor:pointer;text-align:left;font-family:'Poppins',Arial,sans-serif;font-size:16px;line-height:1.2;transition:background-color 120ms var(--e),color 120ms var(--e);}",
      ".hksl .hksl__bar:hover,.hksl .hksl__bar[aria-expanded=\"true\"]{background:var(--k);color:var(--w);}",
      ".hksl .hksl__bar:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hksl .hksl__bt{flex:1 1 auto;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:clamp(20px,2.6cqw,26px);line-height:1;text-transform:uppercase;letter-spacing:0.01em;}",
      ".hksl .hksl__bc{flex:0 0 auto;font-weight:700;font-size:13px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:var(--r);}",
      ".hksl .hksl__ic{flex:0 0 auto;position:relative;width:16px;height:16px;}",
      ".hksl .hksl__ic::before,.hksl .hksl__ic::after{content:\"\";position:absolute;background:currentColor;left:0;top:7px;width:16px;height:2px;transition:transform 120ms var(--e);}",
      ".hksl .hksl__ic::after{transform:rotate(90deg);}",
      ".hksl .hksl__bar[aria-expanded=\"true\"] .hksl__ic::after{transform:rotate(0deg);}",
      ".hksl .hksl__list{list-style:none;margin:0;padding:0;border:2px solid var(--k);border-top:0;}",
      ".hksl .hksl__row{margin:0;padding:0 20px;border-bottom:1px solid #CFCFCF;scroll-margin-top:120px;list-style:none;line-height:1.4;}",
      ".hksl .hksl__row:last-child{border-bottom:0;}",
      ".hksl .hksl__main{display:grid;grid-template-columns:76px 1fr auto;gap:20px;align-items:center;padding:14px 0;}",
      ".hksl .hksl__date{border:2px solid var(--k);padding:6px 4px;text-align:center;}",
      ".hksl .hksl__dow{display:block;font-weight:700;font-size:12px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:var(--r);}",
      ".hksl .hksl__dm{display:block;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:20px;line-height:1;text-transform:uppercase;color:var(--k);margin-top:2px;white-space:nowrap;}",
      ".hksl .hksl__opp{font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:clamp(18px,2.2cqw,22px);line-height:1;text-transform:uppercase;color:var(--k);margin:0;}",
      ".hksl .hksl__info .hksl__meta{font-size:14px;line-height:1.4;color:#373737;margin:4px 0 0;}",
      ".hksl .hksl__acts{display:flex;gap:8px;}",
      ".hksl .hksl__btn{display:inline-block;background:var(--r);color:var(--w);font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:14px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;text-decoration:none;text-align:center;padding:12px 18px;margin:0;border:2px solid var(--r);border-radius:0;cursor:pointer;transition:background-color 120ms var(--e),border-color 120ms var(--e),color 120ms var(--e),transform 100ms var(--e);}",
      ".hksl .hksl__btn:link,.hksl .hksl__btn:visited{color:var(--w);text-decoration:none;}",
      ".hksl .hksl__btn:hover{background:var(--dr);border-color:var(--dr);color:var(--w);text-decoration:none;}",
      ".hksl .hksl__btn:active{transform:scale(0.98);}",
      ".hksl .hksl__btn:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hksl .hksl__btn--sec,.hksl .hksl__btn--sec:link,.hksl .hksl__btn--sec:visited{background:transparent;border-color:var(--k);color:var(--k);}",
      ".hksl .hksl__btn--sec:hover,.hksl .hksl__btn--sec[aria-expanded=\"true\"]{background:var(--k);border-color:var(--k);color:var(--w);}",
      /* Court Walk: teal with black text (white on teal fails contrast); hover inverts to black.
         After the general button rules so it wins the colour tie. */
      ".hksl .hksl__btn--cw,.hksl .hksl__btn--cw:link,.hksl .hksl__btn--cw:visited{background:var(--t);border-color:var(--t);color:var(--k);}",
      ".hksl .hksl__btn--cw:hover{background:var(--k);border-color:var(--k);color:var(--t);}",
      /* Sold out label: sits where Tickets was; not a button, so no hover, press or pointer. */
      ".hksl .hksl__btn--sold,.hksl .hksl__btn--sold:hover{background:transparent;border-color:transparent;color:var(--k);cursor:default;}",
      ".hksl .hksl__btn--sold:active{transform:none;}",
      ".hksl .hksl__panel{padding:0 0 18px 96px;}",
      ".hksl .hksl__times{display:flex;flex-wrap:wrap;gap:12px 32px;list-style:none;margin:0;padding:0;}",
      ".hksl .hksl__times li{margin:0;padding:0;list-style:none;line-height:1.2;}",
      ".hksl .hksl__t{display:block;font-weight:700;font-size:18px;line-height:1.2;color:var(--k);}",
      ".hksl .hksl__tl{display:block;font-size:13px;line-height:1.3;color:#373737;margin-top:2px;}",
      ".hksl .hksl__tbuy,.hksl .hksl__tbuy:link,.hksl .hksl__tbuy:visited{display:inline-block;margin-top:6px;font-weight:700;font-size:13px;line-height:1.3;color:var(--k);text-decoration:underline;text-underline-offset:3px;}",
      ".hksl .hksl__tbuy:hover{color:var(--dr);text-decoration:underline;}",
      ".hksl .hksl__tbuy:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      /* FAQ links: quieter than Buy ticket (regular weight, body colour), same tab. */
      ".hksl .hksl__tfaq,.hksl .hksl__tfaq:link,.hksl .hksl__tfaq:visited{display:block;width:max-content;max-width:100%;margin:6px 0 0;font-weight:400;font-size:13px;line-height:1.3;color:#373737;text-decoration:underline;text-underline-offset:3px;}",
      ".hksl .hksl__tfaq:hover{color:var(--k);text-decoration:underline;}",
      ".hksl .hksl__tfaq:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hksl .hksl__pfaq{margin:12px 0 0;font-size:13px;line-height:1.3;}",
      ".hksl .hksl__panel .hksl__btn{margin-top:16px;}",
      /* Rows with a Court Walk have three buttons: below 860px they move under the game,
         Tickets and Key times side by side, Court Walk full width underneath. */
      "@container (max-width:860px){",
      ".hksl .hksl__row--cw .hksl__acts{grid-column:1 / -1;display:grid;grid-template-columns:1fr 1fr;gap:8px;}",
      ".hksl .hksl__row--cw .hksl__btn--cw{grid-column:1 / -1;order:3;}",
      "}",
      "@container (max-width:600px){",
      ".hksl{padding:24px 16px;}",
      ".hksl .hksl__bar{padding:16px;gap:12px;}",
      ".hksl .hksl__row{padding:0 14px;}",
      ".hksl .hksl__main{grid-template-columns:72px 1fr;gap:12px 14px;}",
      ".hksl .hksl__dm{font-size:18px;}",
      ".hksl .hksl__acts{grid-column:1 / -1;}",
      ".hksl .hksl__acts .hksl__btn{flex:1 1 0;}",
      ".hksl .hksl__panel{padding:0 0 18px;}",
      ".hksl .hksl__times{display:grid;grid-template-columns:1fr 1fr;gap:12px 16px;}",
      "}",
      "@media (prefers-reduced-motion:reduce){.hksl .hksl__btn,.hksl .hksl__bar,.hksl .hksl__ic::before,.hksl .hksl__ic::after{transition:none;}.hksl .hksl__btn:active{transform:none;}}"
    ].join("\n"),

    render: function (el, ctx) {
      var listId = uid("upcoming");
      el.innerHTML =
        '<section class="hksl" hidden><div class="hksl__inner">' +
        '<h2 class="hksl__h"><button class="hksl__bar" type="button" aria-expanded="false" aria-controls="' + listId + '">' +
        '<span class="hksl__bt">Upcoming home games</span><span class="hksl__bc"></span><span class="hksl__ic" aria-hidden="true"></span>' +
        '</button></h2><ul class="hksl__list" id="' + listId + '" hidden></ul></div></section>';
      var root = el.firstChild, bar = root.querySelector(".hksl__bar"), list = root.querySelector(".hksl__list");

      function toggle(btn, panel, open) { btn.setAttribute("aria-expanded", String(open)); panel.hidden = !open; }
      bar.addEventListener("click", function () { toggle(bar, list, bar.getAttribute("aria-expanded") !== "true"); });

      function row(g) {
        var rowId = ctx.primary ? "game-" + g.n : uid("game-" + g.n), pid = ctx.primary ? "game-" + g.n + "-times" : uid("game-" + g.n + "-times");
        var t = U.tickets(g);
        var li = D.createElement("li");
        var cw = courtWalkFor(g, U.now());
        li.className = "hksl__row" + (cw ? " hksl__row--cw" : ""); li.id = rowId; li.setAttribute("data-n", g.n);
        li.innerHTML =
          '<div class="hksl__main">' +
          '<div class="hksl__date"><span class="hksl__dow">' + esc(U.dow(g.date)) + '</span><span class="hksl__dm">' + esc(U.dm(g.date)) + "</span></div>" +
          '<div class="hksl__info"><p class="hksl__opp">v ' + esc(g.opp) + '</p><p class="hksl__meta">Game ' + g.n + ", " + esc(U.time(g.tip)) + " tip-off</p></div>" +
          '<div class="hksl__acts">' +
          '<span class="hksl__btn hksl__btn--sold"' + (g.soldOut ? "" : " hidden") + ">Sold out</span>" +
          (t ? '<a class="hksl__btn hksl__btn--tix"' + (g.soldOut ? " hidden" : "") + ext(t) + ' aria-label="Tickets for Hawks v ' + esc(g.opp) + ", " + esc(U.longDate(g.date)) + '">Tickets</a>' : "") +
          (cw ? '<a class="hksl__btn hksl__btn--cw" data-off="' + g._cwOff + '"' + ext(cw) + ' aria-label="' + esc(courtWalkLabel(g)) + '">Court Walk tickets</a>' : "") +
          '<button class="hksl__btn hksl__btn--sec" type="button" aria-expanded="false" aria-controls="' + pid + '" aria-label="Key times for Hawks v ' + esc(g.opp) + '">Key times</button>' +
          "</div></div>" +
          '<div class="hksl__panel" id="' + pid + '" hidden><ul class="hksl__times">' + keyTimes(g, "hksl", timeExtras(g, "hksl")) + "</ul>" +
          (cw ? '<p class="hksl__pfaq">' + faqLink("courtWalk", "hksl__tfaq", "What's a Court Walk?") + "</p>" : "") +
          (previewFor(g) ? '<a class="hksl__btn hksl__btn--sec"' + ext(previewFor(g)) + ' aria-label="Read the game preview: Hawks v ' + esc(g.opp) + '">Read the game preview</a>' : "") +
          "</div>";
        var tog = li.querySelector("button"), panel = li.querySelector(".hksl__panel");
        tog.addEventListener("click", function () { toggle(tog, panel, tog.getAttribute("aria-expanded") !== "true"); });
        return li;
      }

      function build(s) {
        var games = s.i < 0 ? [] : H.data.games.slice(s.i);
        list.innerHTML = "";
        toggle(bar, list, false);
        root.hidden = !games.length;
        if (!games.length) return;
        root.querySelector(".hksl__bc").textContent = games.length + (games.length === 1 ? " game" : " games");
        games.forEach(function (g) { list.appendChild(row(g)); });
      }

      return {
        update: function (s, changed) {
          if (changed) build(s);
          /* The next game can be on today: its Court Walk button goes 4 hours before the Court Walk. */
          [].forEach.call(list.querySelectorAll(".hksl__btn--cw:not([hidden])"), function (a) {
            if (s.now >= +a.getAttribute("data-off")) a.hidden = true;
          });
          /* Sold out: the Tickets button becomes a "Sold out" label, without closing an open list. */
          if (s.i >= 0) H.data.games.slice(s.i).forEach(function (g) {
            var li = list.querySelector('[data-n="' + g.n + '"]'), tix = li && li.querySelector(".hksl__btn--tix");
            if (!li) return;
            li.querySelector(".hksl__btn--sold").hidden = !g.soldOut;
            if (tix) tix.hidden = g.soldOut;
          });
        },
        openGame: function (n) {
          var li = list.querySelector('[data-n="' + n + '"]');
          if (!li || root.hidden) return false;
          toggle(bar, list, true);
          var b = li.querySelector("button[aria-expanded]");
          toggle(b, li.querySelector(".hksl__panel"), true);
          li.scrollIntoView({ block: "start" });
          return true;
        }
      };
    }
  };


  /* ---------------- plan-your-night (.hkpn) ----------------
     Three disclosure toggles, all closed on load, one open at a time.
     Copy is approved club copy from the reference embed. Links come from data.js. */
  M["plan-your-night"] = {
    css: [
      ".hkpn{--r:#FF0013;--dr:#BF0000;--k:#000;--w:#FFF;--g:#373737;--e:cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;display:block;background:var(--w);color:var(--k);padding:48px 32px;margin:0;border-top:6px solid var(--k);font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;text-align:left;scroll-margin-top:120px;}",
      ".hkpn *,.hkpn *::before,.hkpn *::after{box-sizing:border-box;}",
      ".hkpn[hidden],.hkpn [hidden]{display:none !important;}",
      ".hkpn .hkpn__inner{max-width:880px;margin:0 auto;}",
      ".hkpn .hkpn__top{text-align:center;margin:0 0 28px;}",
      ".hkpn .hkpn__hint{font-size:15px;line-height:1.5;color:var(--g);margin:10px 0 0;}",
      ".hkpn .hkpn__over{font-weight:700;font-size:12px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:var(--r);margin:0 0 12px;}",
      ".hkpn .hkpn__head,.hkpn .hkpn__h3,.hkpn .hkpn__card-h{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:0.01em;color:var(--k);padding:0;}",
      ".hkpn .hkpn__head{line-height:0.95;font-size:clamp(28px,4.5cqw,40px);margin:0;}",
      ".hkpn .hkpn__tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin:0;padding:0;}",
      ".hkpn .hkpn__tab{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:0;padding:16px 12px;background:var(--w);color:var(--k);border:2px solid var(--k);border-left-width:0;border-radius:0;cursor:pointer;font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:14px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;text-align:center;transition:background-color 120ms var(--e),color 120ms var(--e);}",
      ".hkpn .hkpn__ic{flex:0 0 auto;position:relative;width:12px;height:12px;}",
      ".hkpn .hkpn__ic::before,.hkpn .hkpn__ic::after{content:\"\";position:absolute;left:0;top:5px;width:12px;height:2px;background:currentColor;transition:transform 120ms var(--e);}",
      ".hkpn .hkpn__ic::after{transform:rotate(90deg);}",
      ".hkpn .hkpn__tab[aria-expanded=\"true\"] .hkpn__ic::after{transform:rotate(0deg);}",
      ".hkpn .hkpn__tab:first-child{border-left-width:2px;}",
      ".hkpn .hkpn__tab:hover{background:#EDEDED;}",
      ".hkpn .hkpn__tab[aria-expanded=\"true\"]{background:var(--k);color:var(--w);}",
      ".hkpn .hkpn__tab:focus-visible{outline:2px solid var(--r);outline-offset:2px;position:relative;z-index:1;}",
      ".hkpn .hkpn__panel{border:2px solid var(--k);border-top:0;padding:32px;margin:0;scroll-margin-top:120px;}",
      ".hkpn .hkpn__lead{font-size:16px;line-height:1.55;color:var(--g);margin:0 0 24px;}",
      ".hkpn .hkpn__cols{display:grid;grid-template-columns:1fr 1fr;gap:32px;}",
      ".hkpn .hkpn__h3{font-size:22px;line-height:1;margin:0 0 12px;}",
      ".hkpn .hkpn__h3--gap{margin-top:28px;}",
      ".hkpn .hkpn__p{font-size:15px;line-height:1.55;color:var(--g);margin:0 0 12px;}",
      ".hkpn .hkpn__p--gap{margin-top:12px;}",
      ".hkpn .hkpn__label{font-weight:700;font-size:12px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:var(--r);margin:16px 0 6px;}",
      ".hkpn .hkpn__list{list-style:none;margin:0;padding:0;}",
      ".hkpn .hkpn__list li{font-size:15px;line-height:1.45;color:var(--g);margin:0;padding:6px 0;border-bottom:1px solid #E2E2E2;list-style:none;}",
      ".hkpn .hkpn__list li:last-child{border-bottom:0;}",
      ".hkpn .hkpn__cards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:0 0 24px;}",
      ".hkpn .hkpn__card{border-top:4px solid var(--r);background:#F4F4F4;padding:20px;margin:0;}",
      ".hkpn .hkpn__card-h{font-size:20px;line-height:1;margin:0 0 10px;}",
      ".hkpn .hkpn__card p{font-size:15px;line-height:1.55;color:var(--g);margin:0;}",
      ".hkpn .hkpn__extra{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin:0 0 24px;}",
      ".hkpn .hkpn__btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px;}",
      ".hkpn .hkpn__btn{display:inline-block;background:var(--r);color:var(--w);font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:14px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;text-decoration:none;text-align:center;padding:14px 22px;margin:0;border:2px solid var(--r);border-radius:0;transition:background-color 120ms var(--e),border-color 120ms var(--e),color 120ms var(--e),transform 100ms var(--e);}",
      ".hkpn .hkpn__btn:link,.hkpn .hkpn__btn:visited{color:var(--w);text-decoration:none;}",
      ".hkpn .hkpn__btn:hover{background:var(--dr);border-color:var(--dr);color:var(--w);text-decoration:none;}",
      ".hkpn .hkpn__btn:active{transform:scale(0.98);}",
      ".hkpn .hkpn__btn:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hkpn .hkpn__btn--sec,.hkpn .hkpn__btn--sec:link,.hkpn .hkpn__btn--sec:visited{background:transparent;border-color:var(--k);color:var(--k);}",
      ".hkpn .hkpn__btn--sec:hover{background:var(--k);border-color:var(--k);color:var(--w);}",
      ".hkpn .hkpn__faq{margin:16px 0 0;font-size:15px;line-height:1.5;}",
      ".hkpn .hkpn__faql,.hkpn .hkpn__faql:link,.hkpn .hkpn__faql:visited{font-weight:700;color:var(--k);text-decoration:underline;text-underline-offset:3px;}",
      ".hkpn .hkpn__faql:hover{color:var(--dr);text-decoration:underline;}",
      ".hkpn .hkpn__faql:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      "@container (max-width:700px){",
      ".hkpn{padding:36px 16px;}",
      ".hkpn .hkpn__tab{padding:14px 6px;font-size:12px;letter-spacing:0.02em;}",
      ".hkpn .hkpn__panel{padding:24px 16px;}",
      ".hkpn .hkpn__cols,.hkpn .hkpn__cards,.hkpn .hkpn__extra{grid-template-columns:1fr;}",
      ".hkpn .hkpn__cols{gap:28px;}",
      ".hkpn .hkpn__btn{display:block;width:100%;}",
      "}",
      "@media (prefers-reduced-motion:reduce){.hkpn .hkpn__btn,.hkpn .hkpn__tab,.hkpn .hkpn__ic::before,.hkpn .hkpn__ic::after{transition:none;}.hkpn .hkpn__btn:active{transform:none;}}"
    ].join("\n"),

    render: function (el, ctx) {
      var L = ctx.data.links;
      var names = ["plan-getting-here", "plan-eat-drink", "plan-upgrade"];
      var pid = names.map(function (n) { return ctx.primary ? n : uid(n); });
      var tid = names.map(function (n) { return uid(n + "-tab"); });
      var headId = uid("plan-head");
      function btn(url, cls, text) { return url ? '<a class="hkpn__btn' + (cls ? " " + cls : "") + '"' + ext(url) + ">" + text + "</a>" : ""; }
      function tel(url, text) { return url ? '<a class="hkpn__btn hkpn__btn--sec" href="' + esc(url) + '">' + text + "</a>" : ""; }
      function tab(i, text) {
        return '<button class="hkpn__tab" type="button" id="' + tid[i] + '" aria-controls="' + pid[i] + '" aria-expanded="false"><span>' + text + '</span><span class="hkpn__ic" aria-hidden="true"></span></button>';
      }
      function panel(i, body) { return '<div class="hkpn__panel" id="' + pid[i] + '" aria-labelledby="' + tid[i] + '" role="region" hidden>' + body + "</div>"; }

      el.innerHTML =
        '<section class="hkpn" aria-labelledby="' + headId + '"><div class="hkpn__inner">' +
        '<div class="hkpn__top"><p class="hkpn__over">Before you arrive</p><h2 class="hkpn__head" id="' + headId + '">Plan your night</h2><p class="hkpn__hint">Choose what you need.</p></div>' +
        '<div class="hkpn__tabs">' + tab(0, "Getting here") + tab(1, "Eat and drink") + tab(2, "Upgrade") + "</div>" +

        panel(0,
          '<p class="hkpn__lead">WIN Entertainment Centre sits in the Lower Crown Quarter, right in the Wollongong CBD. Give yourself extra time on game night.</p>' +
          '<div class="hkpn__cols"><div>' +
          '<h3 class="hkpn__h3">Driving and parking</h3>' +
          '<p class="hkpn__p">Take the M1 Princes Motorway into Wollongong. There are around 1,200 parking spaces within a short walk of the venue, and special event rates apply at some car parks.</p>' +
          '<p class="hkpn__label">Closest to the venue</p>' +
          '<ul class="hkpn__list"><li>Stewart Street car parks</li><li>Salvation Army car park</li><li>St Francis Xavier Cathedral, limited spaces</li><li>Woolworths car park, Burelli Street</li></ul>' +
          '<p class="hkpn__label">In the city centre</p>' +
          '<ul class="hkpn__list"><li>Market Street</li><li>Wollongong Central</li><li>Crown Central, north and south</li><li>Wollongong Station car park</li></ul>' +
          '<p class="hkpn__p hkpn__p--gap">Parking on the street? Check the signs before you walk away.</p>' +
          "</div><div>" +
          '<h3 class="hkpn__h3">Train and bus</h3>' +
          '<p class="hkpn__p">Wollongong Station is about a 15 minute walk from the venue. Check train times before you head out.</p>' +
          '<p class="hkpn__p">Several bus routes stop near WIN Entertainment Centre. Check the Transport for NSW timetable for your route.</p>' +
          '<h3 class="hkpn__h3 hkpn__h3--gap">Taxis and drop-off</h3>' +
          '<p class="hkpn__p">The venue has taxi ranks and a drop-off zone. Find the details on the venue\'s transport page.</p>' +
          "</div></div>" +
          '<div class="hkpn__btns">' + btn(L.map, "", "Open in Google Maps") + btn(L.transport, "hkpn__btn--sec", "Full venue transport info") + "</div>" +
          (faqUrl("accessible") ? '<p class="hkpn__faq">' + faqLink("accessible", "hkpn__faql", "Accessible parking and drop-off") + "</p>" : "")) +

        panel(1,
          '<p class="hkpn__lead">Game night starts long before tip-off. Everything sits inside the Lower Crown Quarter, with the ocean at the end of the street and food and drinks a few minutes from your seat.</p>' +
          '<div class="hkpn__cards">' +
          '<div class="hkpn__card"><h3 class="hkpn__card-h">Families</h3><p>Family-friendly spots for a quick dinner sit a short walk from the venue. Eat early, get in before tip-off and keep an eye out for Tomahawk.</p></div>' +
          '<div class="hkpn__card"><h3 class="hkpn__card-h">Mates</h3><p>Plenty of pubs, bars and places to eat sit within walking distance of the doors. Grab a feed and a drink with your crew, then walk straight in.</p></div>' +
          '<div class="hkpn__card"><h3 class="hkpn__card-h">Date night</h3><p>The Lower Crown Quarter has plenty of spots for dinner and a drink before the game. Pick your place, then walk to the venue together.</p></div>' +
          "</div>" +
          '<div class="hkpn__extra">' +
          '<div><h3 class="hkpn__h3">Inside the venue</h3><p class="hkpn__p">Bars and canteens run throughout WIN Entertainment Centre. Grab food early, because queues build the closer it gets to tip-off.</p></div>' +
          '<div><h3 class="hkpn__h3">After the final buzzer</h3><p class="hkpn__p">The Quarter stays open after the game. Celebrating a win or arguing about the fourth quarter, the bars are a short walk from the doors.</p></div>' +
          "</div>" +
          '<div class="hkpn__btns">' + btn(L.instagram, "", "Explore Lower Crown Quarter") + "</div>") +

        panel(2,
          '<p class="hkpn__lead">If the night is worth marking, upgrade it. A Corporate Box or a Hollywood seat turns a game into an occasion, and both work as well for a client as they do for a birthday.</p>' +
          '<p class="hkpn__p">Entertaining people you want to impress? This is the version of game night that does it.</p>' +
          '<p class="hkpn__p">Want to talk it through? Call the club office on 1300 1HAWKS and we\'ll get you sorted.</p>' +
          '<div class="hkpn__btns">' + btn(L.hospitality, "", "Explore hospitality") + tel(L.phone, "Call 1300 1HAWKS") + "</div>") +

        "</div></section>";

      var root = el.firstChild;
      var tabs = [].slice.call(root.querySelectorAll(".hkpn__tab"));
      var panels = [].slice.call(root.querySelectorAll(".hkpn__panel"));
      function show(i) {
        tabs.forEach(function (b, j) { b.setAttribute("aria-expanded", String(j === i)); panels[j].hidden = j !== i; });
      }
      tabs.forEach(function (b, i) {
        b.addEventListener("click", function () { show(b.getAttribute("aria-expanded") === "true" ? -1 : i); });
      });

      return {
        onHash: function (h) {
          var i = pid.indexOf(h.slice(1));
          if (i < 0) return;
          show(i);
          root.scrollIntoView({ block: "start" });
        }
      };
    }
  };


  /* ---------------- trivia-mvp (.hkpv) ----------------
     Two-panel slab: red panel (Fan Engagement Hub, or Hawks trivia) and Game MVP vote (black).
     The vote button follows the mvp-vote windows in data.js.
     Stays on after the season. With links.gamesHub set, the red panel says "Your move,
     Hawkheads" with a "Visit the Fan Engagement Hub" button; without it, Hawks trivia shows "Coming soon"
     until links.trivia is set. */
  M["trivia-mvp"] = {
    css: [
      ".hkpv{--r:#FF0013;--dr:#BF0000;--k:#000;--w:#FFF;--e:cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;display:grid;grid-template-columns:1fr 1fr;margin:0;padding:0;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.4;text-align:center;}",
      ".hkpv *,.hkpv *::before,.hkpv *::after{box-sizing:border-box;}",
      ".hkpv[hidden],.hkpv [hidden]{display:none !important;}",
      ".hkpv .hkpv__panel{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;padding:56px 32px;margin:0;}",
      ".hkpv .hkpv__panel--k{background:var(--k);color:var(--w);border-top:6px solid var(--r);}",
      ".hkpv .hkpv__panel--r{background:var(--r);color:var(--w);border-top:6px solid var(--k);}",
      ".hkpv .hkpv__head{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:0.01em;line-height:0.95;font-size:clamp(36px,5cqw,56px);color:var(--w);margin:0;padding:0;}",
      ".hkpv .hkpv__img{display:block;width:100%;max-width:320px;height:auto;aspect-ratio:1 / 1;margin:0;border:0;}",
      ".hkpv .hkpv__btn{display:inline-block;font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:16px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;text-decoration:none;padding:16px 28px;margin:0;border:2px solid var(--w);border-radius:0;background:var(--w);color:var(--k);transition:background-color 120ms var(--e),border-color 120ms var(--e),color 120ms var(--e),transform 100ms var(--e);}",
      ".hkpv a.hkpv__btn:link,.hkpv a.hkpv__btn:visited{color:var(--k);text-decoration:none;}",
      ".hkpv a.hkpv__btn:hover{background:var(--k);border-color:var(--k);color:var(--w);text-decoration:none;}",
      ".hkpv .hkpv__panel--k a.hkpv__btn:hover{background:var(--r);border-color:var(--r);color:var(--w);}",
      ".hkpv a.hkpv__btn:active{transform:scale(0.98);}",
      ".hkpv a.hkpv__btn:focus-visible{outline:2px solid var(--w);outline-offset:2px;}",
      /* Black on red: white text on Hawks red is 3.99:1, below AA for 16px text. */
      /* Long button text wraps into even lines on phones. */
      ".hkpv .hkpv__btn{text-wrap:balance;}",
      ".hkpv .hkpv__prize{max-width:320px;font-size:14px;font-weight:700;line-height:1.5;color:#D8D8D8;margin:0;}",
      ".hkpv .hkpv__prize .hkpv__amt{color:#FF0013;}",
      ".hkpv .hkpv__soon{background:transparent;border-color:var(--k);color:var(--k);cursor:default;}",
      "@container (max-width:700px){",
      ".hkpv{grid-template-columns:1fr;}",
      ".hkpv .hkpv__panel{padding:40px 16px;gap:20px;}",
      ".hkpv .hkpv__btn{display:block;width:100%;max-width:320px;}",
      "}",
      "@media (prefers-reduced-motion:reduce){.hkpv .hkpv__btn{transition:none;}.hkpv a.hkpv__btn:active{transform:none;}}"
    ].join("\n"),

    render: function (el, ctx) {
      var L = ctx.data.links;
      el.innerHTML =
        '<section class="hkpv" aria-label="' + (L.gamesHub ? "GameLab" : "Hawks trivia") + ' and Game MVP vote">' +
        '<div class="hkpv__panel hkpv__panel--r hkpv__trivia">' +
        (L.gamesHub
          ? '<h2 class="hkpv__head">Your move, Hawkheads</h2>' +
            (L.gameLabImage ? '<img class="hkpv__img" src="' + esc(L.gameLabImage) + '" width="1080" height="1080" loading="lazy" alt="GameLab. Beat the buzzer. Beat your mates. Climb the leaderboard. Win prizes! A Hawks player holds up a phone showing one of the GameLab games.">' : "") +
            '<a class="hkpv__btn"' + ext(L.gamesHub) + ">Visit GameLab</a>"
          : '<h2 class="hkpv__head">Hawks trivia</h2>' +
            (L.trivia ? '<a class="hkpv__btn"' + ext(L.trivia) + ">Test your knowledge</a>" : '<span class="hkpv__btn hkpv__soon">Coming soon</span>')) +
        "</div>" +
        '<div class="hkpv__panel hkpv__panel--k hkpv__mvp">' +
        (L.mvpImage ? '<img class="hkpv__img" src="' + esc(L.mvpImage) + '" width="1080" height="1080" loading="lazy" alt="Vote for your Greater Bank Game MVP">' : "") +
        '<p class="hkpv__prize">' + prizeHtml("hkpv__amt") + "</p>" +
        (L.mvpVote ? '<a class="hkpv__btn"' + ext(L.mvpVote) + '><span class="hkpv__vote"></span></a>' : "") +
        "</div></section>";
      /* Same voting window as mvp-vote: "Pick your MVP" while a vote is open, otherwise "See past winners". */
      var vote = el.querySelector(".hkpv__vote"), shown;
      return {
        update: function (s) {
          if (!vote) return;
          var g = mvpOpen(s.now);
          if (g === shown && shown !== undefined) return;
          shown = g;
          vote.textContent = g ? "Pick your MVP" : "See past winners";
        }
      };
    }
  };


  /* ---------------- game-preview (.hkgp) ----------------
     One button for the active game's preview. With no preview yet it links to
     the News listing instead. Hidden after the season. */
  M["game-preview"] = {
    css: [
      ".hkgp{--r:#FF0013;--dr:#BF0000;--k:#000;--w:#FFF;--e:cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;display:block;margin:0;padding:0;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.4;text-align:center;}",
      ".hkgp *,.hkgp *::before,.hkgp *::after{box-sizing:border-box;}",
      ".hkgp[hidden],.hkgp [hidden]{display:none !important;}",
      ".hkgp .hkgp__btn{display:inline-block;background:var(--r);color:var(--w);font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:16px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;text-decoration:none;text-align:center;padding:16px 28px;margin:0;border:2px solid var(--r);border-radius:0;transition:background-color 120ms var(--e),border-color 120ms var(--e),color 120ms var(--e),transform 100ms var(--e);}",
      ".hkgp .hkgp__btn:link,.hkgp .hkgp__btn:visited{color:var(--w);text-decoration:none;}",
      ".hkgp .hkgp__btn:hover{background:var(--dr);border-color:var(--dr);color:var(--w);text-decoration:none;}",
      ".hkgp .hkgp__btn:active{transform:scale(0.98);}",
      ".hkgp .hkgp__btn:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      "@container (max-width:600px){.hkgp .hkgp__btn{display:block;width:100%;padding:16px 20px;}}",
      "@media (prefers-reduced-motion:reduce){.hkgp .hkgp__btn{transition:none;}.hkgp .hkgp__btn:active{transform:none;}}"
    ].join("\n"),

    render: function (el, ctx) {
      el.innerHTML = '<div class="hkgp" hidden><a class="hkgp__btn" href="#"></a></div>';
      var root = el.firstChild, a = root.firstChild, news = ctx.data.links.newsListing;
      return {
        update: function (s, changed) {
          if (!changed) return;
          var g = s.game;
          if (g && previewFor(g)) { setLink(a, previewFor(g)); a.textContent = "Read the Hawks v " + g.opp + " preview"; root.hidden = false; }
          else if (g && news) { setLink(a, news); a.textContent = "Read the latest Hawks news"; root.hidden = false; }
          else root.hidden = true;
        }
      };
    }
  };


  /* ---------------- CTA block (.hkscta), shared by girls-in-the-game and newsletter ----------------
     Dark by default; data-hawks-theme="light" on the placeholder gives the white version. */
  var CTA_CSS = [
    ".hkscta{--r:#FF0013;--dr:#BF0000;--k:#000000;--w:#FFFFFF;--e:cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;display:block;background:var(--k);color:var(--w);padding:48px 32px;margin:0;border-top:6px solid var(--r);text-align:center;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;}",
    ".hkscta *,.hkscta *::before,.hkscta *::after{box-sizing:border-box;}",
    ".hkscta[hidden],.hkscta [hidden]{display:none !important;}",
    ".hkscta .hkscta__inner{max-width:640px;margin:0 auto;}",
    ".hkscta .hkscta__overline{font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:12px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:var(--r);margin:0 0 12px;}",
    ".hkscta .hkscta__heading{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:0.95;letter-spacing:0.01em;font-size:clamp(28px,4.5cqw,40px);color:var(--w);margin:0 0 14px;padding:0;}",
    ".hkscta .hkscta__body{font-size:16px;line-height:1.55;color:#D8D8D8;margin:0 0 28px;}",
    ".hkscta .hkscta__camps{display:flex;flex-wrap:wrap;justify-content:center;gap:16px;margin:0 0 28px;}",
    ".hkscta .hkscta__camp{flex:1 1 240px;max-width:300px;display:flex;flex-direction:column;align-items:stretch;border:2px solid #373737;padding:24px 20px;text-align:center;}",
    ".hkscta .hkscta__when{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:24px;line-height:1.05;letter-spacing:0.01em;color:var(--w);margin:0 0 10px;}",
    ".hkscta .hkscta__where{font-size:15px;line-height:1.5;color:#D8D8D8;margin:0 0 20px;flex:1 1 auto;}",
    ".hkscta .hkscta__camp .hkscta__button{display:block;width:100%;padding:16px 20px;}",
    ".hkscta.hkscta--light .hkscta__camp{border-color:#D8D8D8;}",
    ".hkscta.hkscta--light .hkscta__when{color:var(--k);}",
    ".hkscta.hkscta--light .hkscta__where{color:#373737;}",
    ".hkscta .hkscta__buttons{display:flex;justify-content:center;gap:16px;flex-wrap:wrap;}",
    ".hkscta .hkscta__button{display:inline-block;background:var(--r);color:var(--w);font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:17px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;text-decoration:none;padding:18px 32px;margin:0;border:2px solid var(--r);border-radius:0;transition:background-color 120ms var(--e),border-color 120ms var(--e),color 120ms var(--e),transform 100ms var(--e);}",
    ".hkscta .hkscta__button:link,.hkscta .hkscta__button:visited{color:var(--w);text-decoration:none;}",
    ".hkscta .hkscta__button:hover{background:var(--dr);border-color:var(--dr);color:var(--w);text-decoration:none;}",
    ".hkscta .hkscta__button:active{transform:scale(0.98);}",
    ".hkscta .hkscta__button:focus-visible{outline:2px solid var(--r);outline-offset:2px;}",
    ".hkscta .hkscta__button--secondary{background:transparent;border-color:var(--w);color:var(--w);}",
    ".hkscta .hkscta__button--secondary:link,.hkscta .hkscta__button--secondary:visited{color:var(--w);}",
    ".hkscta .hkscta__button--secondary:hover{background:var(--w);border-color:var(--w);color:var(--k);}",
    ".hkscta.hkscta--light{background:var(--w);color:var(--k);border-top-color:var(--k);}",
    ".hkscta.hkscta--light .hkscta__heading{color:var(--k);}",
    ".hkscta.hkscta--light .hkscta__body{color:#373737;}",
    ".hkscta.hkscta--light .hkscta__button--secondary,.hkscta.hkscta--light .hkscta__button--secondary:link,.hkscta.hkscta--light .hkscta__button--secondary:visited{border-color:var(--k);color:var(--k);}",
    ".hkscta.hkscta--light .hkscta__button--secondary:hover{background:var(--k);border-color:var(--k);color:var(--w);}",
    ".hkscta.hkscta--light .hkscta__button:focus-visible{outline-color:var(--k);}",
    "@container (max-width:600px){",
    ".hkscta{padding:36px 20px;}",
    ".hkscta .hkscta__buttons{gap:12px;}",
    ".hkscta .hkscta__button{display:block;width:100%;padding:18px 20px;font-size:17px;}",
    "}",
    "@media (prefers-reduced-motion:reduce){.hkscta .hkscta__button{transition:none;}.hkscta .hkscta__button:active{transform:none;}}"
  ].join("\n");

  /* Builds the CTA shell and returns its parts for the module to fill. */
  function ctaShell(el, ctx, overline, heading) {
    el.innerHTML =
      '<section class="hkscta' + (ctx.theme === "light" ? " hkscta--light" : "") + '"><div class="hkscta__inner">' +
      '<p class="hkscta__overline">' + esc(overline) + '</p><h2 class="hkscta__heading">' + esc(heading) + "</h2>" +
      '<p class="hkscta__body"></p><div class="hkscta__buttons"></div></div></section>';
    var root = el.firstChild;
    return { root: root, body: root.querySelector(".hkscta__body"), buttons: root.querySelector(".hkscta__buttons") };
  }
  function ctaButton(url, text, secondary) {
    return url ? '<a class="hkscta__button' + (secondary ? " hkscta__button--secondary" : "") + '"' + ext(url) + ">" + esc(text) + "</a>" : "";
  }

  /* ---------------- girls-in-the-game ----------------
     Every camp from data.js (girlsInTheGame.camps) that has not finished. A camp stays up until
     6 hours after its start. One camp: the original one line layout. Two or more: a card for each
     (date and time, venue, details, its own Register now button), then the mailing list button.
     With no camp to show: a "check back" line and the mailing list. */
  M["girls-in-the-game"] = {
    cssKey: "hkscta",
    css: CTA_CSS,
    render: function (el, ctx) {
      var c = ctaShell(el, ctx, "Girls in the Game", "Get her on the court"), shown = null;
      var camps = document.createElement("div");
      camps.className = "hkscta__camps";
      camps.hidden = true;
      c.body.parentNode.insertBefore(camps, c.buttons);
      function upcoming(now) {
        return H.data.girlsInTheGame.camps.filter(function (k) { return k._end > now; });
      }
      return {
        update: function (s) {
          var list = upcoming(s.now), key = list.map(function (k) { return k.date + k.time; }).join("|");
          if (key === shown) return;
          shown = key;
          camps.hidden = list.length < 2;
          c.body.hidden = list.length > 1;
          camps.innerHTML = "";
          if (list.length > 1) {
            list.forEach(function (camp) {
              var card = document.createElement("div");
              card.className = "hkscta__camp";
              card.innerHTML = '<p class="hkscta__when"></p><p class="hkscta__where"></p>' +
                ctaButton(camp.rego, "Register now");
              card.querySelector(".hkscta__when").textContent = U.longDate(camp.date) + ", " + U.time(camp.time);
              card.querySelector(".hkscta__where").textContent = camp.venue + "." + (camp.details ? " " + camp.details : "");
              var a = card.querySelector("a");
              if (a) a.setAttribute("aria-label", "Register now: Girls in the Game, " + U.longDate(camp.date) + ", " + camp.venue);
              camps.appendChild(card);
            });
            c.buttons.innerHTML = ctaButton(H.data.links.newsletter, "Join the mailing list", true);
          } else if (list.length === 1) {
            var camp = list[0];
            c.body.textContent = U.longDate(camp.date) + ", " + U.time(camp.time) + " at " + camp.venue + "." + (camp.details ? " " + camp.details : "");
            c.buttons.innerHTML = ctaButton(camp.rego, "Register now") + ctaButton(H.data.links.newsletter, "Join the mailing list", true);
            var reg = c.buttons.querySelector("a:not(.hkscta__button--secondary)");
            if (reg) reg.setAttribute("aria-label", "Register now: Girls in the Game, " + U.longDate(camp.date));
          } else {
            c.body.textContent = "Check back later in the term for dates for the next camp.";
            /* On its own, the mailing list is the main action, so it becomes the solid red button. */
            c.buttons.innerHTML = ctaButton(H.data.links.newsletter, "Join the mailing list");
          }
        }
      };
    }
  };

  /* ---------------- tickets (.hkt) ----------------
     The central tickets page, for linking from articles. Hero, then every upcoming home game with
     its own Tickets, Court Walk, pre-game function and preview links (finished games drop off
     2 hours after tip-off, like every other embed), then the ways to buy that are not tied to
     one game. Everything comes from data.js: games, links.* and defaultTickets. A card whose link
     is empty in data.js is left out. */
  var HKT_SHOW = 2;
  M["tickets"] = {
    css: [
      ".hkt{--r:#FF0013;--dr:#BF0000;--k:#000;--w:#FFF;--g:#373737;--mute:#6B6B6B;--line:#E2E2E2;--soft:#F4F4F4;--e:cubic-bezier(0.22,1,0.36,1);--sp:cubic-bezier(0.34,1.56,0.64,1);box-sizing:border-box;display:block;max-width:870px;margin:0 auto;padding:0;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:var(--k);text-align:left;-webkit-font-smoothing:antialiased;}",
      ".hkt *,.hkt *::before,.hkt *::after{box-sizing:border-box;}",
      ".hkt[hidden],.hkt [hidden]{display:none !important;}",
      ".hkt h2,.hkt h3,.hkt p,.hkt ul,.hkt li{margin:0;padding:0;}",
      ".hkt .hkt__hero{position:relative;overflow:hidden;isolation:isolate;background:#0B0B0B;color:var(--w);padding:44px 40px 40px;border-top:6px solid var(--r);}",
      ".hkt .hkt__hero::before{content:\"\";position:absolute;z-index:-1;top:-40%;right:-20%;width:70%;aspect-ratio:1;border-radius:50%;background:radial-gradient(closest-side,rgba(255,0,19,0.5),rgba(255,0,19,0));}",
      ".hkt .hkt__over{font-weight:700;font-size:13px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:#FF5A66;margin:0 0 10px;}",
      ".hkt .hkt__h1{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:clamp(44px,9cqw,76px);line-height:0.95;letter-spacing:-0.005em;max-width:12ch;color:var(--w);}",
      ".hkt .hkt__lede{font-size:18px;line-height:1.5;color:#D8D8D8;max-width:46ch;margin:20px 0 0;}",
      ".hkt .hkt__acts{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;margin-top:28px;}",
      ".hkt .hkt__btn,.hkt .hkt__btn:link,.hkt .hkt__btn:visited{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:12px 24px;border:2px solid var(--r);border-radius:0;background:var(--r);color:var(--w);font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:14px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;text-decoration:none;text-align:center;cursor:pointer;transition:background-color 120ms var(--e),border-color 120ms var(--e),transform 350ms var(--sp);}",
      ".hkt .hkt__btn:hover{background:var(--dr);border-color:var(--dr);color:var(--w);}",
      ".hkt .hkt__btn:active{transform:scale(0.96);transition-duration:80ms;}",
      ".hkt .hkt__btn--ghost,.hkt .hkt__btn--ghost:link,.hkt .hkt__btn--ghost:visited{background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.35);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);}",
      ".hkt .hkt__btn--ghost:hover{background:rgba(255,255,255,0.2);border-color:rgba(255,255,255,0.5);}",
      ".hkt .hkt__btn--dark,.hkt .hkt__btn--dark:link,.hkt .hkt__btn--dark:visited{background:var(--k);border-color:var(--k);}",
      ".hkt .hkt__btn--dark:hover{background:var(--g);border-color:var(--g);}",
      ".hkt .hkt__btn--sm,.hkt .hkt__btn--sm:link,.hkt .hkt__btn--sm:visited{min-height:44px;padding:10px 18px;font-size:13px;}",
      ".hkt .hkt__link,.hkt .hkt__link:link,.hkt .hkt__link:visited{font-weight:700;font-size:14px;line-height:1.3;color:inherit;text-decoration:underline;text-underline-offset:4px;}",
      ".hkt .hkt__sec{margin:48px 0 0;}",
      ".hkt .hkt__jump{display:flex;flex-wrap:wrap;align-items:center;gap:6px 22px;margin:26px 0 0;padding:18px 0 0;border-top:1px solid rgba(255,255,255,0.2);}",
      ".hkt .hkt__jl{font-weight:700;font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#FF5A66;}",
      ".hkt .hkt__jump a,.hkt .hkt__jump a:link,.hkt .hkt__jump a:visited{display:inline-block;padding:6px 0;font-weight:700;font-size:14px;line-height:1.3;color:var(--w);text-decoration:none;border-bottom:2px solid rgba(255,255,255,0.35);transition:border-color 150ms var(--e),color 150ms var(--e);}",
      ".hkt .hkt__jump a:hover{border-bottom-color:var(--r);color:var(--w);}",
      ".hkt [data-jump]{scroll-margin-top:96px;}",
      ".hkt .hkt__flash{animation:hkt-flash 1200ms var(--e);}",
      "@keyframes hkt-flash{0%{box-shadow:0 0 0 0 rgba(255,0,19,0.7);}100%{box-shadow:0 0 0 14px rgba(255,0,19,0);}}",
      ".hkt .hkt__sh{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin:0 0 14px;}",
      ".hkt .hkt__h2{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:clamp(28px,5cqw,38px);line-height:1;letter-spacing:0.005em;color:var(--k);}",
      ".hkt .hkt__sub{font-size:14px;color:var(--mute);}",
      ".hkt .hkt__games{list-style:none;border-top:4px solid var(--k);}",
      ".hkt .hkt__game{display:grid;grid-template-columns:84px 1fr auto;align-items:center;gap:12px 20px;padding:18px 16px;border-bottom:1px solid var(--line);list-style:none;}",
      ".hkt .hkt__game--next{background:var(--soft);box-shadow:inset 4px 0 0 var(--r);}",
      ".hkt .hkt__dow{display:block;font-weight:700;font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:var(--mute);}",
      ".hkt .hkt__dm{display:block;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:24px;line-height:1;text-transform:uppercase;white-space:nowrap;}",
      ".hkt .hkt__opp{font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:clamp(20px,3cqw,26px);line-height:1.05;text-transform:uppercase;letter-spacing:0.005em;}",
      ".hkt .hkt__meta{font-size:14px;line-height:1.4;color:var(--g);margin-top:4px;}",
      ".hkt .hkt__tag{display:inline-block;margin:0 0 6px;padding:2px 8px;background:var(--r);color:var(--w);font-weight:700;font-size:11px;letter-spacing:0.06em;text-transform:uppercase;line-height:1.5;}",
      ".hkt .hkt__ga{display:flex;flex-direction:column;align-items:flex-end;gap:8px;}",
      ".hkt .hkt__more{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px 14px;}",
      ".hkt .hkt__sold{display:inline-block;padding:11px 18px;border:2px solid var(--k);font-weight:700;font-size:13px;letter-spacing:0.04em;text-transform:uppercase;line-height:1.2;}",
      ".hkt .hkt__showall{display:block;width:100%;margin-top:14px;}",
      ".hkt .hkt__grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;list-style:none;}",
      ".hkt .hkt__grid--3{grid-template-columns:repeat(3,minmax(0,1fr));}",
      ".hkt .hkt__card{display:flex;list-style:none;}",
      ".hkt .hkt__card a,.hkt .hkt__card a:link,.hkt .hkt__card a:visited{display:flex;flex-direction:column;width:100%;padding:22px 22px 20px;background:var(--soft);color:var(--k);text-decoration:none;border-top:4px solid var(--k);transition:transform 400ms var(--sp),background-color 200ms var(--e),box-shadow 300ms var(--e);}",
      ".hkt .hkt__card a:hover{background:#ECECEC;transform:translateY(-3px);box-shadow:0 14px 30px -14px rgba(0,0,0,0.28);}",
      ".hkt .hkt__card a:active{transform:scale(0.975);transition-duration:80ms;}",
      ".hkt .hkt__ct{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:26px;line-height:1;letter-spacing:0.005em;margin:0 0 8px;}",
      ".hkt .hkt__cd{display:block;font-size:15px;line-height:1.45;color:var(--g);flex:1 1 auto;}",
      ".hkt .hkt__cg{display:flex;align-items:center;justify-content:space-between;margin-top:16px;font-weight:700;font-size:13px;letter-spacing:0.04em;text-transform:uppercase;}",
      ".hkt .hkt__cg i{display:inline-grid;place-items:center;width:30px;height:30px;background:var(--k);color:var(--w);font-style:normal;font-size:15px;transition:transform 400ms var(--sp),background-color 200ms var(--e);}",
      ".hkt .hkt__card a:hover .hkt__cg i{background:var(--r);transform:translateX(3px);}",
      ".hkt .hkt__card--feat a,.hkt .hkt__card--feat a:link,.hkt .hkt__card--feat a:visited{background:var(--k);color:var(--w);border-top-color:var(--r);}",
      ".hkt .hkt__card--feat a:hover{background:#1C1C1C;}",
      ".hkt .hkt__card--feat .hkt__cd{color:#D8D8D8;}",
      ".hkt .hkt__card--feat .hkt__cg i{background:var(--r);}",
      ".hkt .hkt__price{display:block;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:64px;line-height:0.9;color:var(--r);margin:0 0 10px;}",
      ".hkt .hkt__price sup{font-size:0.45em;vertical-align:0.85em;margin-right:2px;}",
      ".hkt .hkt__group{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 24px;padding:24px 26px;background:var(--soft);border-top:4px solid var(--k);}",
      ".hkt .hkt__group p{max-width:44ch;color:var(--g);font-size:15px;}",
      ".hkt .hkt__group .hkt__ct{margin:0 0 6px;}",
      ".hkt .hkt__gb{display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;}",
      ".hkt .hkt__foot{display:flex;flex-wrap:wrap;gap:8px 24px;margin-top:36px;padding-top:20px;border-top:1px solid var(--line);font-size:14px;color:var(--mute);}",
      ".hkt .hkt__foot a{color:var(--k);font-weight:700;}",
      ".hkt a:focus-visible,.hkt button:focus-visible{outline:3px solid var(--r);outline-offset:3px;}",
      "@container (max-width:700px){",
      ".hkt .hkt__hero{padding:32px 24px 28px;}",
      ".hkt .hkt__lede{font-size:16px;}",
      ".hkt .hkt__grid,.hkt .hkt__grid--3{grid-template-columns:1fr;}",
      ".hkt .hkt__sh{flex-direction:column;gap:2px;}",
      ".hkt .hkt__game{grid-template-columns:64px 1fr;}",
      ".hkt .hkt__ga{grid-column:1 / -1;flex-direction:row;flex-wrap:wrap;align-items:center;gap:8px 14px;}",
      ".hkt .hkt__ga .hkt__btn{flex:1 1 100%;}",
      ".hkt .hkt__more{justify-content:flex-start;}",
      ".hkt .hkt__game{padding:18px 12px;}",
      "}",
      "@media (prefers-reduced-motion:reduce){.hkt .hkt__btn,.hkt .hkt__card a,.hkt .hkt__cg i{transition:none;}.hkt .hkt__flash{animation:none;}.hkt .hkt__btn:active,.hkt .hkt__card a:hover,.hkt .hkt__card a:active,.hkt .hkt__card a:hover .hkt__cg i{transform:none;}}",
      "@media (prefers-reduced-transparency:reduce){.hkt .hkt__btn--ghost{-webkit-backdrop-filter:none;backdrop-filter:none;background:#333;}}",
      "@media (prefers-contrast:more){.hkt .hkt__card a{outline:2px solid var(--k);}}"
    ].join("\n"),

    render: function (el, ctx) {
      var L = H.data.links;
      function card(url, title, desc, go, cls, pre, jump) {
        if (!url) return "";
        return '<li class="hkt__card' + (cls ? " " + cls : "") + '"' + (jump ? ' data-jump="' + jump + '"' : "") + '><a' + ext(url) + ">" + (pre || "") +
          '<span class="hkt__ct">' + esc(title) + '</span><span class="hkt__cd">' + esc(desc) + '</span><span class="hkt__cg">' + esc(go) + ' <i aria-hidden="true">&rarr;</i></span></a></li>';
      }
      function section(title, sub, cards, cols3) {
        var inner = cards.join("");
        return inner ? '<div class="hkt__sec"><div class="hkt__sh"><h2 class="hkt__h2">' + esc(title) + '</h2><p class="hkt__sub">' + esc(sub) + '</p></div><ul class="hkt__grid' + (cols3 ? " hkt__grid--3" : "") + '">' + inner + "</ul></div>" : "";
      }
      var buy = H.data.defaultTickets, guide = L.gameDayGuide;
      var jumpLinks = [["hollywood", "Hollywood", L.hollywoodSeats], ["pregame", "VIP Pre-Game", L.preGameFunctionPage], ["courtwalk", "Court Walk", L.courtWalkPage],
        ["flexi", "Flexi", L.flexiPage], ["groups", "Groups", L.groupForm || L.phone]].map(function (j) {
        return j[2] ? '<a href="#' + j[0] + '" data-to="' + j[0] + '">' + j[1] + "</a>" : "";
      }).join("");
      var html =
        '<section class="hkt" aria-labelledby="hkt-title">' +
        '<header class="hkt__hero"><p class="hkt__over">Illawarra Hawks home games</p><h1 class="hkt__h1" id="hkt-title">Get your tickets</h1>' +
        '<p class="hkt__lede">Every way to be at ' + esc(H.data.venue) + ", from $19.79 seats to courtside. Pick your game, or pick what suits your night.</p>" +
        '<div class="hkt__acts">' + (buy ? '<a class="hkt__btn"' + ext(buy) + ">Buy tickets on Ticketmaster</a>" : "") +
        (guide ? '<a class="hkt__btn hkt__btn--ghost"' + ext(guide) + ">Game Day Guide</a>" : "") + "</div>" +
        '<nav class="hkt__jump" aria-label="Jump to a ticket option" hidden><span class="hkt__jl">Jump to</span>' + jumpLinks + "</nav></header>" +
        '<div class="hkt__sec hkt__gsec" hidden><div class="hkt__sh"><h2 class="hkt__h2">Pick your game</h2><p class="hkt__sub hkt__gcount"></p></div><ul class="hkt__games"></ul>' +
        '<button class="hkt__btn hkt__btn--dark hkt__showall" type="button" hidden></button></div>' +
        section("Grab your seats", "Straight to the seats", [
          card(L.tickets1979Page, "$19.79 Tickets", "One price for Ruby and Ruby Plus seats. Limited numbers at each home game.", "See how it works", "hkt__card--feat", '<span class="hkt__price"><sup>$</sup>19.79</span>'),
          card(L.generalAdmissionPage, "Family and Mates", "General admission for the family or the whole group of mates. See the details, then book on Ticketmaster.", "See the details")
        ]) +
        section("Upgrade your night", "Closer to the action", [
          card(L.hollywoodSeats, "Hollywood Seats", "Courtside seats with in-seat service and a membership pack. Book by enquiry.", "Enquire", "", "", "hollywood"),
          card(L.preGameFunctionPage, "VIP Pre-Game Function", "Start your night before tip-off. Book through Eventbrite.", "See the function", "", "", "pregame"),
          card(L.courtWalkPage, "Court Walk", "Step onto the court at " + H.data.venue + ". Details and tickets.", "Court Walk", "", "", "courtwalk")
        ], true) +
        section("Come all season", "For the regulars", [
          card(L.flexiPage, "3 or 5 Game Flexi", "Pick the games that suit you with a 3 or 5 game Flexi Membership.", "Explore Flexi", "", "", "flexi"),
          card(L.picker, "Find my membership", "Answer a few quick questions and we'll match you with the membership that suits how you follow the club.", "Start the picker")
        ]) +
        (L.groupForm || L.phone ? '<div class="hkt__sec" data-jump="groups"><div class="hkt__group"><div><h2 class="hkt__ct">Bringing a crowd?</h2><p>Group bookings for clubs, schools, workplaces and mates. Send an enquiry and the team will come back to you.</p></div><div class="hkt__gb">' +
          (L.groupForm ? '<a class="hkt__btn hkt__btn--dark"' + ext(L.groupForm) + ">Group enquiry</a>" : "") +
          (L.phone ? '<a class="hkt__link" href="' + esc(L.phone) + '">' + esc(L.phone.replace(/^tel:/, "").replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3")) + "</a>" : "") + "</div></div></div>" : "") +
        '<footer class="hkt__foot"><span>Questions about game day?</span>' +
        (L.faqPage ? '<a' + ext(L.faqPage) + ">Read the FAQs</a>" : "") + (guide ? '<a' + ext(guide) + ">Game Day Guide</a>" : "") + "</footer></section>";
      el.innerHTML = html;
      var root = el.firstChild, gsec = root.querySelector(".hkt__gsec"), list = root.querySelector(".hkt__games"),
          count = root.querySelector(".hkt__gcount"), showAll = root.querySelector(".hkt__showall"), key = null, expanded = false;

      var jump = root.querySelector(".hkt__jump");
      jump.hidden = !jump.querySelector("a");
      jump.addEventListener("click", function (e) {
        var a = e.target.closest ? e.target.closest("a[data-to]") : null;
        if (!a) return;
        var t = root.querySelector('[data-jump="' + a.getAttribute("data-to") + '"]');
        if (!t) return;
        e.preventDefault();
        var calm = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
        t.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
        var link = t.querySelector("a") || t;
        try { link.focus({ preventScroll: true }); } catch (x) { link.focus(); }
        t.classList.remove("hkt__flash"); void t.offsetWidth; t.classList.add("hkt__flash");
      });

      function row(g, first, now) {
        var t = U.tickets(g), cw = courtWalkFor(g, now), fn = g.functionTickets || L.functionTickets, pv = previewFor(g);
        var li = D.createElement("li");
        li.className = "hkt__game" + (first ? " hkt__game--next" : ""); li.setAttribute("data-n", g.n);
        var more = (cw ? '<a class="hkt__link"' + ext(cw) + ' aria-label="' + esc(courtWalkLabel(g)) + '">Court Walk</a>' : "") +
          (fn ? '<a class="hkt__link"' + ext(fn) + ' aria-label="Pre-game function tickets: Hawks v ' + esc(g.opp) + '">Pre-game function</a>' : "") +
          (pv ? '<a class="hkt__link"' + ext(pv) + ' aria-label="Read the game preview: Hawks v ' + esc(g.opp) + '">Preview</a>' : "");
        li.innerHTML =
          '<div><span class="hkt__dow">' + esc(U.dow(g.date)) + '</span><span class="hkt__dm">' + esc(U.dm(g.date)) + "</span></div>" +
          "<div>" + (first ? '<span class="hkt__tag">Next home game</span>' : "") + '<p class="hkt__opp">v ' + esc(g.opp) + '</p><p class="hkt__meta">' + esc(U.time(g.tip)) + " tip-off, " + esc(H.data.venue) + "</p></div>" +
          '<div class="hkt__ga">' +
          (g.soldOut ? '<span class="hkt__sold">Sold out</span>' : t ? '<a class="hkt__btn hkt__btn--sm"' + ext(t) + ' aria-label="Tickets for Hawks v ' + esc(g.opp) + ", " + esc(U.longDate(g.date)) + '">Tickets</a>' : "") +
          (more ? '<span class="hkt__more">' + more + "</span>" : "") + "</div>";
        return li;
      }
      function build(s) {
        var games = s.i < 0 ? [] : H.data.games.slice(s.i);
        gsec.hidden = !games.length;
        list.innerHTML = "";
        if (!games.length) return;
        count.textContent = games.length + (games.length === 1 ? " home game to go" : " home games to go");
        games.forEach(function (g, i) {
          var li = row(g, i === 0, s.now);
          if (i >= HKT_SHOW && !expanded) li.hidden = true;
          list.appendChild(li);
        });
        var hid = Math.max(0, games.length - HKT_SHOW);
        showAll.hidden = !hid || expanded;
        showAll.textContent = "Show all " + games.length + " games";
        showAll.setAttribute("aria-expanded", String(expanded));
      }
      showAll.addEventListener("click", function () {
        expanded = true;
        [].forEach.call(list.children, function (li) { li.hidden = false; });
        showAll.hidden = true;
      });
      return {
        update: function (s, changed) {
          /* Rebuild when the next game changes, or a shown game sells out or its Court Walk goes off sale. */
          var k = s.i + "|" + (s.i < 0 ? "" : H.data.games.slice(s.i).map(function (g) { return (courtWalkFor(g, s.now) ? 1 : 0) + (g.soldOut ? 2 : 0); }).join(""));
          if (k !== key) { key = k; build(s); }
        }
      };
    }
  };

  /* ---------------- newsletter ----------------
     Fixed copy; the mailing list link comes from data.js (links.newsletter). */
  M["newsletter"] = {
    cssKey: "hkscta",
    css: CTA_CSS,
    render: function (el, ctx) {
      var c = ctaShell(el, ctx, "Hawks Newsletter", "Be the first to know");
      c.body.textContent = "Team news, ticket releases and game day updates, straight from us to your inbox. Sign up in seconds and stay in the loop all season.";
      c.buttons.innerHTML = ctaButton(H.data.links.newsletter, "Join the mailing list");
      return {};
    }
  };

  /* ---------------- mvp-vote (.hkmvp) ----------------
     Greater Bank Game MVP vote, keeping the original embed's look (reference/mvp-vote.html).
     While a vote is open (tip-off until 3pm two days after the game, from data.js mvpVote)
     it shows "Voting open now" and "Pick your MVP"; otherwise the badge names the next tip-off
     and the button reads "See past winners" (same link, which lists every past MVP). */
  M["mvp-vote"] = {
    css: [
      ".hkmvp{--r:#FF0013;--k:#000;--w:#FFF;--e:cubic-bezier(.22,1,.36,1);position:relative;overflow:hidden;box-sizing:border-box;display:block;background:var(--k);color:var(--w);margin:0;padding:clamp(32px,6cqw,64px) clamp(16px,5cqw,48px);font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;text-align:left;}",
      ".hkmvp *,.hkmvp *::before,.hkmvp *::after{box-sizing:border-box;}",
      ".hkmvp[hidden],.hkmvp [hidden]{display:none !important;}",
      ".hkmvp .hkmvp__court{position:absolute;top:50%;right:18%;width:620px;max-width:none;height:620px;transform:translateY(-50%);opacity:.07;pointer-events:none;}",
      ".hkmvp .hkmvp__inner{position:relative;max-width:1080px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:clamp(28px,5cqw,56px);}",
      ".hkmvp .hkmvp__art{flex:1 1 280px;max-width:440px;display:block;line-height:0;margin:0;border:0;text-decoration:none;box-shadow:0 12px 32px rgba(0,0,0,.5);transition:transform 360ms var(--e),box-shadow 360ms var(--e);}",
      ".hkmvp .hkmvp__art:hover{transform:rotate(-2deg) translateY(-6px);box-shadow:0 24px 60px rgba(0,0,0,.6);}",
      ".hkmvp .hkmvp__img{display:block;width:100%;height:auto;aspect-ratio:1 / 1;object-fit:cover;margin:0;border:0;}",
      ".hkmvp .hkmvp__copy{flex:999 1 340px;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:20px;}",
      ".hkmvp .hkmvp__badge{display:inline-flex;align-items:center;gap:10px;margin:0;padding:6px 14px 6px 12px;border:1px solid var(--r);font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;line-height:1.2;color:var(--w);}",
      ".hkmvp .hkmvp__dot{flex:none;display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--r);animation:hkmvp-dot 1.4s ease-in-out infinite;}",
      ".hkmvp .hkmvp__title{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:clamp(40px,9cqw,92px);line-height:.95;letter-spacing:.01em;color:var(--w);margin:0;padding:0;}",
      ".hkmvp .hkmvp__title span{color:var(--r);}",
      ".hkmvp .hkmvp__prize{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:clamp(36px,7cqw,64px);line-height:.95;letter-spacing:.01em;color:var(--w);margin:0;padding:0;}",
      ".hkmvp .hkmvp__prize span{color:var(--r);}",
      ".hkmvp .hkmvp__body{max-width:34em;font-size:clamp(16px,1.8cqw,18px);line-height:1.55;color:#E2E2E2;margin:0;}",
      ".hkmvp .hkmvp__body strong{color:var(--w);font-weight:700;}",
      ".hkmvp .hkmvp__body strong .hkmvp__amt{color:var(--r);}",
      ".hkmvp .hkmvp__terms{max-width:40em;font-size:12px;line-height:1.5;color:#B8B8B8;margin:0;}",
      ".hkmvp .hkmvp__btn{position:relative;overflow:hidden;isolation:isolate;display:inline-flex;align-items:center;gap:16px;min-height:72px;margin:8px 0 0;padding:14px 32px 14px 26px;background:var(--r);color:var(--w);border:0;border-radius:0;text-decoration:none;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:clamp(26px,3.5cqw,36px);line-height:1;letter-spacing:.03em;text-transform:uppercase;transition:transform 200ms cubic-bezier(.5,1.4,.5,1),color 120ms var(--e);animation:hkmvp-pulse 2.2s var(--e) infinite;}",
      ".hkmvp .hkmvp__btn:link,.hkmvp .hkmvp__btn:visited{color:var(--w);text-decoration:none;}",
      ".hkmvp .hkmvp__btn::before{content:\"\";position:absolute;inset:0;background:var(--w);z-index:-1;transform:translateX(-101%);transition:transform 360ms var(--e);}",
      ".hkmvp .hkmvp__btn::after{content:\"\";position:absolute;top:0;bottom:0;left:0;width:30%;z-index:-1;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.45),rgba(255,255,255,0));transform:translateX(-120%) skewX(-20deg);}",
      ".hkmvp .hkmvp__btn:hover,.hkmvp .hkmvp__btn:focus-visible{color:var(--k);text-decoration:none;transform:translateY(-3px) scale(1.04);animation:none;}",
      ".hkmvp .hkmvp__btn:hover::before,.hkmvp .hkmvp__btn:focus-visible::before{transform:translateX(0);}",
      ".hkmvp .hkmvp__btn:hover::after{animation:hkmvp-shine 700ms var(--e) 1;}",
      ".hkmvp .hkmvp__btn svg{flex:none;display:block;}",
      ".hkmvp .hkmvp__ball,.hkmvp .hkmvp__arrow{transition:transform 200ms var(--e),color 120ms;}",
      ".hkmvp .hkmvp__btn:hover .hkmvp__ball,.hkmvp .hkmvp__btn:focus-visible .hkmvp__ball{animation:hkmvp-dribble 650ms var(--e) infinite;color:var(--r);}",
      ".hkmvp .hkmvp__btn:hover .hkmvp__arrow,.hkmvp .hkmvp__btn:focus-visible .hkmvp__arrow{transform:translateX(8px);}",
      ".hkmvp .hkmvp__btn:active{transform:translateY(0) scale(.98);transition-duration:100ms;}",
      ".hkmvp .hkmvp__btn:focus-visible,.hkmvp .hkmvp__art:focus-visible{outline:2px solid var(--r);outline-offset:4px;}",
      "@keyframes hkmvp-pulse{0%{box-shadow:0 0 0 0 rgba(255,0,19,.55)}70%{box-shadow:0 0 0 22px rgba(255,0,19,0)}100%{box-shadow:0 0 0 0 rgba(255,0,19,0)}}",
      "@keyframes hkmvp-dot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.7)}}",
      "@keyframes hkmvp-dribble{0%{transform:translateY(0) rotate(0)}30%{transform:translateY(-7px) rotate(120deg)}55%{transform:translateY(3px) rotate(220deg) scaleY(.88)}75%{transform:translateY(-3px) rotate(300deg)}100%{transform:translateY(0) rotate(360deg)}}",
      "@keyframes hkmvp-shine{0%{transform:translateX(-120%) skewX(-20deg)}100%{transform:translateX(320%) skewX(-20deg)}}",
      "@container (max-width:600px){",
      ".hkmvp .hkmvp__btn{display:flex;width:100%;justify-content:center;padding:14px 20px;gap:12px;}",
      "}",
      "@media (prefers-reduced-motion:reduce){",
      ".hkmvp .hkmvp__btn,.hkmvp .hkmvp__dot,.hkmvp .hkmvp__btn:hover .hkmvp__ball,.hkmvp .hkmvp__btn:focus-visible .hkmvp__ball,.hkmvp .hkmvp__btn:hover::after{animation:none !important;}",
      ".hkmvp .hkmvp__btn,.hkmvp .hkmvp__art,.hkmvp .hkmvp__btn::before{transition-duration:1ms !important;}",
      "}"
    ].join("\n"),

    render: function (el, ctx) {
      var url = ctx.data.links.mvpVote, img = ctx.data.mvpVote.image, id = uid("mvp-title");
      el.innerHTML =
        '<section class="hkmvp" aria-labelledby="' + id + '">' +
        '<svg class="hkmvp__court" aria-hidden="true" focusable="false" viewBox="0 0 600 600"><circle cx="300" cy="300" r="290" fill="none" stroke="#fff" stroke-width="4"/><circle cx="300" cy="300" r="110" fill="none" stroke="#fff" stroke-width="4"/><line x1="300" y1="0" x2="300" y2="600" stroke="#fff" stroke-width="4"/></svg>' +
        '<div class="hkmvp__inner">' +
        (img ? '<a class="hkmvp__art"' + ext(url) + '><img class="hkmvp__img" src="' + esc(img) + '" width="1080" height="1080" loading="lazy" alt="Vote for your Greater Bank Game MVP. Illawarra Hawks and Greater Bank. Stronger. Louder. Together."></a>' : "") +
        '<div class="hkmvp__copy">' +
        '<p class="hkmvp__badge" hidden><span class="hkmvp__dot" aria-hidden="true"></span><span class="hkmvp__badge-text"></span></p>' +
        '<h2 class="hkmvp__title" id="' + id + '">Your vote,<br><span>Hawkheads.</span></h2>' +
        '<p class="hkmvp__prize">Win <span>$5000</span></p>' +
        '<p class="hkmvp__body"></p>' +
        (url ? '<a class="hkmvp__btn"' + ext(url) + '>' +
          '<svg class="hkmvp__ball" aria-hidden="true" focusable="false" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2v20"/><path d="M4.9 4.9c2.9 2.9 2.9 11.3 0 14.2"/><path d="M19.1 4.9c-2.9 2.9-2.9 11.3 0 14.2"/></svg>' +
          '<span class="hkmvp__label"></span>' +
          '<svg class="hkmvp__arrow" aria-hidden="true" focusable="false" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg></a>' : "") +
        '<p class="hkmvp__terms">Open to NSW &amp; QLD residents aged 14+. Promotion ends 15/02/2027.</p>' +
        "</div></div></section>";
      var root = el.firstChild, badge = root.querySelector(".hkmvp__badge"), dot = root.querySelector(".hkmvp__dot"),
        badgeText = root.querySelector(".hkmvp__badge-text"), body = root.querySelector(".hkmvp__body"),
        btn = root.querySelector(".hkmvp__btn"), label = root.querySelector(".hkmvp__label"), shown;
      var PARTNER = "<strong>Greater Bank Game MVP</strong>, presented by our Platinum Partner, ";
      return {
        update: function (s) {
          var g = mvpOpen(s.now), next = g ? null : mvpNext(s.now);
          /* The same game is "next" before tip-off and "open" after it, so the key includes which. */
          var key = g ? "open " + g._open : next ? "next " + next._open + " " + (next._open - s.now < 6 * 86400000) : "none";
          if (key === shown) return;
          shown = key;
          /* Open: "Voting open now" with the pulsing dot. Closed: when the next vote opens, no dot.
             After the last game: no badge. */
          badge.hidden = !(g || next);
          dot.hidden = !g;
          badgeText.textContent = g ? "Voting open now" : next ? "Next vote opens " + mvpWhen(next, s.now) : "";
          body.innerHTML = "Voting for the " + PARTNER + (g ? "is open now." : "opens at tip-off of every game.") + " <strong>" + prizeHtml("hkmvp__amt") + "</strong>";
          if (!btn) return;
          label.textContent = g ? "Pick your MVP" : "See past winners";
          btn.setAttribute("aria-label", g ? "Pick your MVP: Greater Bank Game MVP, Hawks v " + g.opp : "See past winners: Greater Bank Game MVP");
        }
      };
    }
  };

  /* ---------------- top-10 (.hksfeats) ----------------
     All-time top 10 single-game feats, one table per stat. Data in top10.js,
     loaded only on pages with this embed. Every row that equals the record is highlighted. */
  function checkTop10(raw) {
    var out = { note: typeof raw.note === "string" ? raw.note : "", categories: [] };
    (Array.isArray(raw.categories) ? raw.categories : []).forEach(function (c, i) {
      var who = "top10.js category " + (c && c.tab ? "\"" + c.tab + "\"" : i + 1);
      if (!c || typeof c.tab !== "string" || typeof c.label !== "string" || !Array.isArray(c.rows)) { warn(who + " skipped: needs tab, label and rows"); return; }
      var rows = [];
      c.rows.forEach(function (r, j) {
        if (Array.isArray(r) && r.length === 5 && typeof r[0] === "string" && r[0].trim() && typeof r[1] === "number" && isFinite(r[1]) &&
            typeof r[2] === "string" && typeof r[3] === "string" && typeof r[4] === "string") rows.push(r);
        else warn(who + " row " + (j + 1) + " skipped: expected [\"Player\", number, \"Date\", \"Opponent\", \"Result\"]");
      });
      if (!rows.length) { warn(who + " skipped: no valid rows"); return; }
      out.categories.push({ tab: c.tab, label: c.label, record: String(c.record || ""), recordDetail: String(c.recordDetail || ""), rows: rows });
    });
    if (!out.categories.length) { fail("top10.js has no valid categories"); return null; }
    return out;
  }

  M["top-10"] = {
    extra: { file: "top10.js", global: "HAWKS_TOP10", validate: checkTop10 },
    css: [
      ".hksfeats{--r:#FF0013;--k:#000000;--w:#FFFFFF;--row:#111111;--row-alt:#0A0A0A;--line:#222222;--muted:#9A9A9A;--body:#D8D8D8;--strong:#FFFFFF;--e:cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;display:block;background:var(--k);color:var(--w);padding:48px 32px;margin:0;border-top:6px solid var(--r);font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.4;text-align:left;}",
      ".hksfeats *,.hksfeats *::before,.hksfeats *::after{box-sizing:border-box;}",
      ".hksfeats[hidden],.hksfeats [hidden]{display:none !important;}",
      ".hksfeats.hksfeats--light{background:var(--w);color:var(--k);border-top-color:var(--k);--row:#F5F5F5;--row-alt:#FFFFFF;--line:#E2E2E2;--muted:#6B6B6B;--body:#373737;--strong:#000000;}",
      ".hksfeats .hksfeats__inner{max-width:860px;margin:0 auto;}",
      ".hksfeats .hksfeats__overline{font-weight:700;font-size:12px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:var(--r);margin:0 0 12px;text-align:center;}",
      ".hksfeats .hksfeats__heading{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:0.95;letter-spacing:0.01em;font-size:clamp(28px,4.5cqw,40px);color:var(--strong);margin:0 0 14px;padding:0;text-align:center;}",
      ".hksfeats .hksfeats__intro{font-size:15px;line-height:1.55;color:var(--body);margin:0 auto 28px;max-width:560px;text-align:center;}",
      ".hksfeats .hksfeats__tabs{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:0 0 24px;padding:0;}",
      ".hksfeats .hksfeats__tab{font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:13px;line-height:1.2;letter-spacing:0.05em;text-transform:uppercase;color:var(--strong);background:transparent;border:2px solid var(--line);border-radius:0;padding:10px 16px;margin:0;cursor:pointer;transition:background-color 120ms var(--e),border-color 120ms var(--e),color 120ms var(--e),transform 100ms var(--e);}",
      ".hksfeats .hksfeats__tab:hover{border-color:var(--r);}",
      ".hksfeats .hksfeats__tab:active{transform:scale(0.98);}",
      ".hksfeats .hksfeats__tab:focus-visible{outline:2px solid var(--r);outline-offset:2px;}",
      ".hksfeats .hksfeats__tab[aria-pressed=\"true\"]{background:var(--r);border-color:var(--r);color:var(--w);}",
      ".hksfeats .hksfeats__record{display:flex;align-items:baseline;justify-content:center;gap:14px;flex-wrap:wrap;border:2px solid var(--r);padding:16px 20px;margin:0 0 20px;}",
      ".hksfeats .hksfeats__record-label{font-weight:700;font-size:11px;line-height:1.3;letter-spacing:0.08em;text-transform:uppercase;color:var(--r);}",
      ".hksfeats .hksfeats__record-stat{font-family:'Anton',Impact,sans-serif;font-size:clamp(22px,3.2cqw,30px);text-transform:uppercase;line-height:1;color:var(--strong);}",
      ".hksfeats .hksfeats__record-detail{font-size:13px;line-height:1.4;color:var(--muted);}",
      ".hksfeats .hksfeats__tablewrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:0;}",
      ".hksfeats .hksfeats__table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.4;margin:0;background:transparent;border:0;}",
      ".hksfeats .hksfeats__caption{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;}",
      ".hksfeats .hksfeats__table th{font-weight:700;font-size:11px;line-height:1.3;letter-spacing:0.08em;text-transform:uppercase;color:var(--muted);text-align:left;padding:10px 12px;border:0;border-bottom:2px solid var(--r);white-space:nowrap;background:transparent;}",
      ".hksfeats .hksfeats__table td{font-size:14px;line-height:1.4;padding:12px;border:0;border-bottom:1px solid var(--line);color:var(--body);white-space:nowrap;text-align:left;}",
      ".hksfeats .hksfeats__table tbody tr:nth-child(odd){background:var(--row);}",
      ".hksfeats .hksfeats__table tbody tr:nth-child(even){background:var(--row-alt);}",
      ".hksfeats .hksfeats__table .hksfeats__rank{font-family:'Anton',Impact,sans-serif;font-size:18px;line-height:1.2;color:var(--muted);width:44px;text-align:center;}",
      ".hksfeats .hksfeats__table .hksfeats__player{font-weight:700;color:var(--strong);}",
      ".hksfeats .hksfeats__table .hksfeats__stat{font-family:'Anton',Impact,sans-serif;font-size:18px;line-height:1.2;color:var(--strong);letter-spacing:0.02em;}",
      /* Record rows: a red left edge and full-strength text (no dark red background). */
      ".hksfeats .hksfeats__table tr.hksfeats__row--record td{color:var(--strong);}",
      ".hksfeats .hksfeats__table tr.hksfeats__row--record td:first-child{box-shadow:inset 4px 0 0 var(--r);}",
      ".hksfeats .hksfeats__note{font-size:13px;line-height:1.5;color:var(--muted);margin:18px 0 0;text-align:center;}",
      "@container (max-width:600px){",
      ".hksfeats{padding:36px 16px;}",
      ".hksfeats .hksfeats__table th.hksfeats__col--extra,.hksfeats .hksfeats__table td.hksfeats__col--extra{display:none;}",
      ".hksfeats .hksfeats__table td,.hksfeats .hksfeats__table th{padding:10px 8px;}",
      "}",
      /* Small phones: tighter cells, and long names wrap so the table fits without sideways scrolling. */
      "@container (max-width:420px){",
      ".hksfeats .hksfeats__table td,.hksfeats .hksfeats__table th{padding:9px 5px;}",
      ".hksfeats .hksfeats__table td{font-size:13px;}",
      ".hksfeats .hksfeats__table .hksfeats__rank{width:26px;font-size:16px;}",
      ".hksfeats .hksfeats__table .hksfeats__stat{font-size:16px;}",
      ".hksfeats .hksfeats__table .hksfeats__player{white-space:normal;min-width:72px;}",
      "}",
      "@media (prefers-reduced-motion:reduce){.hksfeats .hksfeats__tab{transition:none;}.hksfeats .hksfeats__tab:active{transform:none;}}"
    ].join("\n"),

    render: function (el, ctx) {
      var T = ctx.extra, groupId = uid("top10-cats");
      el.innerHTML =
        '<section class="hksfeats' + (ctx.theme === "light" ? " hksfeats--light" : "") + '"><div class="hksfeats__inner">' +
        '<p class="hksfeats__overline">Hawks History</p>' +
        '<h2 class="hksfeats__heading">All-Time Top 10 Single-Game Feats</h2>' +
        '<p class="hksfeats__intro">The biggest individual performances in Hawks history - every game since 1979, one table per stat. Pick a category.</p>' +
        '<div class="hksfeats__tabs" role="group" aria-label="Stat categories" id="' + groupId + '">' +
        T.categories.map(function (c, i) { return '<button class="hksfeats__tab" type="button" aria-pressed="' + (i === 0) + '" data-i="' + i + '">' + esc(c.tab) + "</button>"; }).join("") +
        "</div>" +
        '<div class="hksfeats__record" aria-live="polite"><span class="hksfeats__record-label">Club record</span><span class="hksfeats__record-stat"></span><span class="hksfeats__record-detail"></span></div>' +
        '<div class="hksfeats__tablewrap"><table class="hksfeats__table"><caption class="hksfeats__caption"></caption><thead><tr>' +
        '<th scope="col">#</th><th scope="col">Player</th><th scope="col" class="hksfeats__statcol"></th><th scope="col">Date</th>' +
        '<th scope="col" class="hksfeats__col--extra">Opponent</th><th scope="col" class="hksfeats__col--extra">Result</th>' +
        "</tr></thead><tbody></tbody></table></div>" +
        (T.note ? '<p class="hksfeats__note">' + esc(T.note) + "</p>" : "") +
        "</div></section>";
      var root = el.firstChild, q = function (c) { return root.querySelector(c); };
      var tabs = [].slice.call(root.querySelectorAll(".hksfeats__tab"));

      function show(i) {
        var c = T.categories[i], top = c.rows[0][1];
        tabs.forEach(function (b, j) { b.setAttribute("aria-pressed", String(j === i)); });
        q(".hksfeats__record-stat").textContent = c.record;
        q(".hksfeats__record-detail").textContent = c.recordDetail;
        q(".hksfeats__record").hidden = !c.record;
        q(".hksfeats__caption").textContent = "Top 10 single-game feats: " + c.tab;
        q(".hksfeats__statcol").textContent = c.label;
        q("tbody").innerHTML = c.rows.map(function (r, n) {
          return "<tr" + (r[1] === top ? ' class="hksfeats__row--record"' : "") + ">" +
            '<td class="hksfeats__rank">' + (n + 1) + '</td><td class="hksfeats__player">' + esc(r[0]) + '</td><td class="hksfeats__stat">' + r[1] + "</td>" +
            "<td>" + esc(r[2]) + '</td><td class="hksfeats__col--extra">' + esc(r[3]) + '</td><td class="hksfeats__col--extra">' + esc(r[4]) + "</td></tr>";
        }).join("");
      }
      tabs.forEach(function (b, i) { b.addEventListener("click", function () { show(i); }); });
      show(0);
      return {};
    }
  };

  /* ---------------- hawks-in-business (.hkbiz) ----------------
     Hawks in Business events from data.js (hawksInBusiness.events), grouped by month like the
     flyer and EDM list. Finished events move, in grey, under a collapsed "Past events" bar. The Court Walk row gets the teal
     button from its game's courtWalk link; "Book now" (hawksInBusiness.tickets) sits underneath. */
  M["hawks-in-business"] = {
    css: [
      ".hkbiz{--r:#FF0013;--dr:#BF0000;--k:#000000;--w:#FFFFFF;--t:#4FC3BE;--bg:#000000;--fg:#FFFFFF;--body:#D8D8D8;--line:#2A2A2A;--past:#8C8C8C;--by:#FF0013;--e:cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;display:block;background:var(--bg);color:var(--fg);padding:48px 32px;margin:0;border-top:6px solid var(--r);font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.4;text-align:left;}",
      ".hkbiz *,.hkbiz *::before,.hkbiz *::after{box-sizing:border-box;}",
      ".hkbiz[hidden],.hkbiz [hidden]{display:none !important;}",
      ".hkbiz.hkbiz--light{--bg:#FFFFFF;--fg:#000000;--body:#373737;--line:#E2E2E2;--past:#767676;--by:#000000;border-top-color:var(--k);}",
      ".hkbiz .hkbiz__inner{max-width:880px;margin:0 auto;}",
      ".hkbiz .hkbiz__heading{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:0.95;letter-spacing:0.01em;font-size:clamp(28px,4.5cqw,40px);color:var(--fg);margin:0 0 8px;padding:0;}",
      ".hkbiz .hkbiz__month{margin:28px 0 0;padding:0;}",
      ".hkbiz .hkbiz__mh{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:0.95;letter-spacing:0.01em;font-size:24px;color:var(--r);margin:0 0 4px;padding:0;}",
      ".hkbiz .hkbiz__list{list-style:none;margin:0;padding:0;}",
      ".hkbiz .hkbiz__ev{display:grid;grid-template-columns:76px minmax(0,1fr) auto;column-gap:18px;row-gap:6px;align-items:start;margin:0;padding:14px 0;border-bottom:1px solid var(--line);}",
      ".hkbiz .hkbiz__ev::before,.hkbiz .hkbiz__ev::marker{content:none;}",
      ".hkbiz .hkbiz__date{grid-column:1;grid-row:1 / span 2;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:64px;padding:6px 4px;margin:0;background:var(--r);color:var(--w);border:2px solid var(--r);text-align:center;}",
      ".hkbiz .hkbiz__dd{display:block;font-family:'Anton',Impact,sans-serif;font-size:30px;line-height:1;letter-spacing:0.01em;}",
      ".hkbiz .hkbiz__my{display:block;font-weight:700;font-size:11px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;margin:4px 0 0;}",
      ".hkbiz .hkbiz__main{grid-column:2;grid-row:1;min-width:0;}",
      ".hkbiz .hkbiz__title{font-weight:700;font-size:17px;line-height:1.3;color:var(--fg);margin:0;padding:0;}",
      ".hkbiz .hkbiz__line{font-size:14px;line-height:1.5;color:var(--body);margin:2px 0 0;padding:0;}",
      ".hkbiz .hkbiz__by{grid-column:3;grid-row:1;font-weight:700;font-size:14px;line-height:1.3;color:var(--by);text-align:right;margin:0;padding:2px 0 0;max-width:180px;}",
      ".hkbiz .hkbiz__byl{display:block;font-weight:400;font-size:11px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;margin:0 0 2px;}",
      ".hkbiz .hkbiz__sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;}",
      ".hkbiz .hkbiz__btn{display:inline-block;background:var(--r);color:var(--w);font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:14px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;text-decoration:none;text-align:center;padding:12px 18px;margin:10px 0 0;border:2px solid var(--r);border-radius:0;cursor:pointer;transition:background-color 120ms var(--e),border-color 120ms var(--e),color 120ms var(--e),transform 100ms var(--e);}",
      ".hkbiz .hkbiz__btn:link,.hkbiz .hkbiz__btn:visited{color:var(--w);text-decoration:none;}",
      ".hkbiz .hkbiz__btn:hover{background:var(--dr);border-color:var(--dr);color:var(--w);text-decoration:none;}",
      ".hkbiz .hkbiz__btn:active{transform:scale(0.98);}",
      ".hkbiz .hkbiz__btn:focus-visible{outline:2px solid var(--fg);outline-offset:2px;}",
      ".hkbiz .hkbiz__btn--cw,.hkbiz .hkbiz__btn--cw:link,.hkbiz .hkbiz__btn--cw:visited{background:var(--t);border-color:var(--t);color:var(--k);}",
      ".hkbiz .hkbiz__btn--cw:hover{background:var(--fg);border-color:var(--fg);color:var(--bg);}",
      ".hkbiz .hkbiz__cta{margin:28px 0 0;}",
      ".hkbiz .hkbiz__past{margin:36px 0 0;}",
      ".hkbiz .hkbiz__ph{margin:0;padding:0;font-size:inherit;line-height:inherit;font-weight:400;}",
      ".hkbiz .hkbiz__bar{display:flex;align-items:center;gap:16px;width:100%;margin:0;padding:16px 20px;background:transparent;color:var(--fg);border:2px solid var(--fg);border-radius:0;cursor:pointer;text-align:left;font-family:'Poppins',Arial,sans-serif;font-size:16px;line-height:1.2;transition:background-color 120ms var(--e),color 120ms var(--e);}",
      ".hkbiz .hkbiz__bar:hover,.hkbiz .hkbiz__bar[aria-expanded=\"true\"]{background:var(--fg);color:var(--bg);}",
      ".hkbiz .hkbiz__bar:focus-visible{outline:2px solid var(--fg);outline-offset:2px;}",
      ".hkbiz .hkbiz__bt{flex:1 1 auto;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:22px;line-height:1;text-transform:uppercase;letter-spacing:0.01em;}",
      ".hkbiz .hkbiz__bc{flex:0 0 auto;font-weight:700;font-size:14px;line-height:1.3;}",
      ".hkbiz .hkbiz__ic{flex:0 0 auto;position:relative;width:16px;height:16px;}",
      ".hkbiz .hkbiz__ic::before,.hkbiz .hkbiz__ic::after{content:\"\";position:absolute;background:currentColor;left:0;top:7px;width:16px;height:2px;transition:transform 120ms var(--e);}",
      ".hkbiz .hkbiz__ic::after{transform:rotate(90deg);}",
      ".hkbiz .hkbiz__bar[aria-expanded=\"true\"] .hkbiz__ic::after{transform:rotate(0deg);}",
      ".hkbiz .hkbiz__cta .hkbiz__btn{font-size:17px;padding:18px 32px;margin:0;}",
      /* Past events: grey text, and an outline date block instead of red. */
      ".hkbiz .hkbiz__ev--past .hkbiz__title,.hkbiz .hkbiz__ev--past .hkbiz__line,.hkbiz .hkbiz__ev--past .hkbiz__by{color:var(--past);}",
      ".hkbiz .hkbiz__ev--past .hkbiz__date{background:transparent;border-color:var(--past);color:var(--past);}",
      "@container (max-width:600px){",
      ".hkbiz{padding:36px 16px;}",
      ".hkbiz .hkbiz__ev{grid-template-columns:64px minmax(0,1fr);column-gap:14px;}",
      ".hkbiz .hkbiz__date{grid-row:1 / span 2;min-height:58px;}",
      ".hkbiz .hkbiz__dd{font-size:26px;}",
      ".hkbiz .hkbiz__by{grid-column:2;grid-row:2;text-align:left;max-width:none;padding:0;}",
      ".hkbiz .hkbiz__byl{display:inline;font-size:inherit;font-weight:700;letter-spacing:0;text-transform:none;margin:0;}",
      ".hkbiz .hkbiz__title{font-size:16px;}",
      ".hkbiz .hkbiz__btn{display:block;width:100%;}",
      ".hkbiz .hkbiz__cta .hkbiz__btn{padding:18px 20px;}",
      "}",
      "@media (prefers-reduced-motion:reduce){.hkbiz .hkbiz__btn,.hkbiz .hkbiz__bar,.hkbiz .hkbiz__ic::before,.hkbiz .hkbiz__ic::after{transition:none;}.hkbiz .hkbiz__btn:active{transform:none;}}"
    ].join("\n"),

    render: function (el, ctx) {
      var B = ctx.data.hawksInBusiness, rows = [];
      function monthName(m) { return fmt(m + "-01", { month: "long" }) + " " + m.slice(0, 4); }
      function when(e) { return e.date ? U.longDate(e.date) : monthName(e.month) + ", date TBC"; }
      /* "Sage Hotel · 7:30am · Tickets $65pp"; side-by-side TBCs merge: "Venue, time and tickets TBC". */
      function info(e) {
        var parts = [], tbc = [];
        function flush() {
          if (!tbc.length) return;
          var s = tbc.length === 1 ? tbc[0] : tbc.slice(0, -1).join(", ") + " and " + tbc[tbc.length - 1];
          parts.push(s.charAt(0).toUpperCase() + s.slice(1) + " TBC"); tbc = [];
        }
        [["venue", e.venue, e.venue], ["time", e.start, e.start && e.start !== "TBC" ? U.time(e.start) + (e.end ? " to " + U.time(e.end) : "") : ""],
         ["tickets", e.price, "Tickets " + e.price]].forEach(function (p) {
          if (!p[1]) return;
          if (p[1] === "TBC") { tbc.push(p[0]); return; }
          flush(); parts.push(p[2]);
        });
        flush();
        return parts.join(" · ");
      }
      function line(t) { return '<p class="hkbiz__line">' + esc(t) + "</p>"; }
      function row(e) {
        var i = info(e);
        return '<li class="hkbiz__ev">' +
          '<div class="hkbiz__date" aria-hidden="true"><span class="hkbiz__dd">' + (e.date ? +e.date.slice(8) : "TBC") + '</span><span class="hkbiz__my">' +
          esc(fmt(e.month + "-01", { month: "short" }).replace(".", "") + " " + e.month.slice(0, 4)) + "</span></div>" +
          '<div class="hkbiz__main"><p class="hkbiz__title"><span class="hkbiz__sr">' + esc(when(e)) + ": </span>" + esc(e.title) + "</p>" +
          (i ? line(i) : "") + e.details.map(line).join("") +
          (e.cw ? '<a class="hkbiz__btn hkbiz__btn--cw"' + ext(e.cw) + ' aria-label="' + esc(e.cwLabel) + '">Court Walk tickets</a>' : "") +
          "</div>" +
          (e.presenter ? '<p class="hkbiz__by"><span class="hkbiz__byl">Presented by </span>' + esc(e.presenter) + "</p>" : "") +
          "</li>";
      }
      var listId = uid("biz-past");
      el.innerHTML =
        '<section class="hkbiz' + (ctx.theme === "light" ? " hkbiz--light" : "") + '"><div class="hkbiz__inner">' +
        '<h2 class="hkbiz__heading">Hawks in Business NBL27</h2><div class="hkbiz__up"></div>' +
        (B.tickets ? '<div class="hkbiz__cta"><a class="hkbiz__btn"' + ext(B.tickets) + ' aria-label="Book now: Hawks in Business events">Book now</a></div>' : "") +
        '<div class="hkbiz__past" hidden><h3 class="hkbiz__ph"><button class="hkbiz__bar" type="button" aria-expanded="false" aria-controls="' + listId + '">' +
        '<span class="hkbiz__bt">Past events</span><span class="hkbiz__bc"></span><span class="hkbiz__ic" aria-hidden="true"></span></button></h3>' +
        '<ul class="hkbiz__list hkbiz__plist" id="' + listId + '" hidden></ul></div>' +
        "</div></section>";
      var root = el.firstChild, up = root.querySelector(".hkbiz__up"), cta = root.querySelector(".hkbiz__cta"),
        pastBox = root.querySelector(".hkbiz__past"), bar = root.querySelector(".hkbiz__bar"), plist = root.querySelector(".hkbiz__plist"),
        tmp = D.createElement("ul"), key = null;
      bar.addEventListener("click", function () {
        var open = bar.getAttribute("aria-expanded") !== "true";
        bar.setAttribute("aria-expanded", String(open)); plist.hidden = !open;
      });
      /* One list item per event, built once and moved between the two sections as events finish. */
      B.events.forEach(function (e) {
        tmp.innerHTML = row(e);
        rows.push({ e: e, li: tmp.firstChild, cw: tmp.firstChild.querySelector(".hkbiz__btn--cw") });
      });
      /* Upcoming events by month, in date order; past events under the collapsed bar, most recent first. */
      function place(now) {
        var upc = rows.filter(function (r) { return now < r.e._end; }), past = rows.filter(function (r) { return now >= r.e._end; }).reverse();
        up.innerHTML = "";
        upc.forEach(function (r, i) {
          if (!i || upc[i - 1].e.month !== r.e.month) {
            var m = D.createElement("div");
            m.className = "hkbiz__month";
            m.innerHTML = '<h3 class="hkbiz__mh">' + esc(monthName(r.e.month)) + '</h3><ul class="hkbiz__list"></ul>';
            up.appendChild(m);
          }
          r.li.classList.remove("hkbiz__ev--past");
          up.lastChild.lastChild.appendChild(r.li);
        });
        past.forEach(function (r) { r.li.classList.add("hkbiz__ev--past"); plist.appendChild(r.li); });
        pastBox.hidden = !past.length;
        root.querySelector(".hkbiz__bc").textContent = "(" + past.length + ")";
        if (cta) cta.hidden = !upc.length;
      }
      return {
        update: function (s) {
          var k = rows.map(function (r) { return s.now >= r.e._end ? 1 : 0; }).join("");
          rows.forEach(function (r) { if (r.cw) r.cw.hidden = s.now >= r.e._end || s.now >= r.e._cwOff; });
          if (k !== key) { key = k; place(s.now); }
        }
      };
    }
  };

  /* ---------------- faq (.hkfaq) ----------------
     Unlike the other modules, the questions and answers are already in the placeholder as plain
     HTML (built from the FAQ tracker by scripts/build-faq.mjs), so search engines and AI crawlers
     can read them. This adds the styling, the accordion, search, topic filters and #faq-xx-nn links.
     Answers use hidden="until-found", so the browser's own find (Ctrl+F) can still open them.
     No background of its own: it sits on the page (light grey #F5F5F5 on hawks.com.au), with a white search box. */
  var FAQ_STOP = " a an and are at be can do does for get how i if in is it me my of on or our the there to we what when where which who why will with you your ";
  function faqNorm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ']/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  function faqTerms(q) {
    var all = faqNorm(q).split(" ").filter(Boolean), key = all.filter(function (t) { return FAQ_STOP.indexOf(" " + t + " ") < 0; });
    return (key.length ? key : all).map(function (t) { return t.length > 3 && /[^s]s$/.test(t) ? t.slice(0, -1) : t; });
  }
  /* Fan words that should also find the FAQ's own words. Keys are in search form: lower case,
     with a trailing s dropped from words over 3 letters ("kids" is "kid", "colours" is "colour").
     Values are bits of FAQ text ("famil" finds family and families). */
  var FAQ_SYN = {
    tix: ["ticket"], ticket: ["tix"], stroller: ["pram"], pushchair: ["pram"], buggy: ["pram"], pram: ["stroller"],
    wheelchair: ["accessible"], disabled: ["accessible"], disability: ["accessible"], mobility: ["accessible"], access: ["accessible"],
    car: ["park"], carpark: ["park"], parking: ["park"],
    refund: ["exchange", "cancel"], money: ["refund"], exchange: ["refund", "swap"], swap: ["exchange"],
    kid: ["child", "famil"], child: ["kid"], children: ["kid"], baby: ["babie", "child"], babie: ["child"], toddler: ["child", "kid"], infant: ["babie", "child"],
    eat: ["food"], hungry: ["food"], snack: ["food"], beer: ["drink", "alcohol"], alcohol: ["drink"],
    backpack: ["bag"], handbag: ["bag"],
    uber: ["taxi", "drop"], rideshare: ["taxi", "drop"], cab: ["taxi"], transport: ["train", "bus"],
    merch: ["shop", "store"], merchandise: ["merch", "shop", "store"], jersey: ["wear", "shop"], shirt: ["wear", "shop"], singlet: ["wear", "shop"], store: ["shop"],
    start: ["tip"], tipoff: ["tip"], begin: ["tip", "door"], end: ["finish"],
    gate: ["door"], entry: ["door", "entr"], missing: ["lost"],
    dog: ["animal"], pet: ["animal"],
    pensioner: ["concession"], student: ["concession"], senior: ["concession"], discount: ["concession"], cheap: ["concession", "value"],
    corporate: ["group"], party: ["group"], birthday: ["group"], school: ["group"],
    tv: ["watch"], stream: ["watch"], broadcast: ["watch"],
    phone: ["call", "contact"], email: ["contact"], office: ["contact"], replay: ["highlight"],
    seating: ["seat"], seatmap: ["seat"], cash: ["cashless"], eftpos: ["cashless", "card"],
    banned: ["allowed", "prohibited"], rule: ["allowed", "conduct"],
    dress: ["wear"], colour: ["wear"]
  };
  /* Damerau-Levenshtein distance (a swap of two letters counts as one typo), stopping early past max. */
  function faqDist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) {
      var low = max + 1;
      for (j = 1; j <= b.length; j++) {
        var c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        if (d[i][j] < low) low = d[i][j];
      }
      if (low > max) return max + 1;
    }
    return d[a.length][b.length];
  }
  /* Analytics: sent through the site's own Google Analytics (gtag) when it's on the page; otherwise nothing is sent.
     Email addresses and long numbers (phones, orders) are removed from search wording first. */
  function faqTrack(name, params) { try { if (typeof W.gtag === "function") W.gtag("event", name, params); } catch (e) { /* analytics must never break the FAQ */ } }
  function faqRedact(s) { return s.replace(/\S+@\S+/g, "[email]").replace(/\d[\d\s.-]{3,}\d/g, "[number]").replace(/\s+/g, " ").trim().slice(0, 100); }

  /* FAQPage structured data for Google, built from the questions in the embed (newer embeds leave it out
     to stay under Webflow's 50,000 character limit). Skipped when the page already has it. Answers keep
     their links; everything else is plain text. */
  function faqLdHtml(p) {
    return [].map.call(p.childNodes, function (n) {
      if (n.nodeType === 3) return esc(n.nodeValue);
      if (n.nodeType !== 1 || (n.classList && n.classList.contains("hkfaq__nt"))) return "";
      var t = n.cloneNode(true);
      [].forEach.call(t.querySelectorAll(".hkfaq__nt"), function (x) { x.parentNode.removeChild(x); });
      return n.tagName === "A" ? '<a href="' + esc(n.getAttribute("href")) + '">' + esc(t.textContent) + "</a>" : esc(t.textContent);
    }).join("");
  }
  function faqSchema(el) {
    var has = [].some.call(D.querySelectorAll('script[type="application/ld+json"]'), function (x) { return /"FAQPage"/.test(x.textContent); });
    if (has) return;
    var page = el.getAttribute("data-hawks-faq-page") || "";
    if (!/^https:\/\/[^\s"'<>#]+$/.test(page)) page = "";
    var ld = { "@context": "https://schema.org", "@type": "FAQPage" };
    if (page) ld.url = page;
    ld.mainEntity = [].map.call(el.querySelectorAll(".hkfaq__item"), function (it) {
      var q = { "@type": "Question" }, h = it.querySelector(".hkfaq__q"), a = it.querySelector(".hkfaq__a");
      if (page && it.id) q.url = page + "#" + it.id;
      q.name = h ? h.textContent.trim() : "";
      q.acceptedAnswer = { "@type": "Answer", text: a ? [].map.call(a.querySelectorAll("p"), function (p) { return "<p>" + faqLdHtml(p) + "</p>"; }).join("") : "" };
      return q;
    }).filter(function (q) { return q.name && q.acceptedAnswer.text; });
    var sc = D.createElement("script");
    sc.type = "application/ld+json";
    sc.textContent = JSON.stringify(ld);
    D.head.appendChild(sc);
  }

  /* Wrap matches of the search words in <mark>, inside text only (never inside tags). */
  function faqMark(node, terms) {
    if (!terms.length) return;
    var re = new RegExp("(" + terms.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")", "gi");
    var w = D.createTreeWalker(node, NodeFilter.SHOW_TEXT, null), list = [], t;
    while ((t = w.nextNode())) if (!t.parentNode.closest(".hkfaq__nt")) list.push(t);
    list.forEach(function (n) {
      var s = n.nodeValue; re.lastIndex = 0;
      if (!re.test(s)) return;
      var f = D.createDocumentFragment(), i = 0; re.lastIndex = 0;
      s.replace(re, function (m, g, at) {
        if (at > i) f.appendChild(D.createTextNode(s.slice(i, at)));
        var mk = D.createElement("mark"); mk.className = "hkfaq__mk"; mk.textContent = m; f.appendChild(mk);
        i = at + m.length;
      });
      if (i < s.length) f.appendChild(D.createTextNode(s.slice(i)));
      n.parentNode.replaceChild(f, n);
    });
  }
  function faqUnmark(node) {
    [].forEach.call(node.querySelectorAll("mark.hkfaq__mk"), function (mk) { var p = mk.parentNode; p.replaceChild(D.createTextNode(mk.textContent), mk); p.normalize(); });
  }

  M.faq = {
    css: [
      ".hkfaq{--r:#FF0013;--dr:#BF0000;--k:#000000;--w:#FFFFFF;--body:#373737;--line:#D8D8D8;--muted:#6B6B6B;--e:cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;display:block;background:transparent;color:var(--k);padding:32px 0 8px;margin:0;border-top:6px solid var(--k);font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;text-align:left;}",
      ".hkfaq *,.hkfaq *::before,.hkfaq *::after{box-sizing:border-box;}",
      ".hkfaq[hidden],.hkfaq [hidden]:not([hidden=\"until-found\"]){display:none !important;}",
      ".hkfaq .hkfaq__sr,.hkfaq .hkfaq__nt{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;}",
      ".hkfaq .hkfaq__label{display:block;font-weight:700;font-size:13px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:var(--k);margin:0 0 8px;padding:0;}",
      ".hkfaq .hkfaq__form{display:flex;gap:12px;margin:0;padding:0;}",
      ".hkfaq .hkfaq__field{position:relative;flex:1 1 auto;min-width:0;margin:0;padding:0;}",
      ".hkfaq .hkfaq__go{flex:0 0 auto;height:56px;margin:0;padding:0 28px;background:var(--r);color:var(--w);font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:16px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;border:2px solid var(--r);border-radius:0;cursor:pointer;transition:background-color 120ms var(--e),border-color 120ms var(--e),transform 100ms var(--e);}",
      ".hkfaq .hkfaq__go:hover{background:var(--dr);border-color:var(--dr);color:var(--w);}",
      ".hkfaq .hkfaq__go:active{transform:scale(0.98);}",
      ".hkfaq .hkfaq__go:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hkfaq .hkfaq__input{display:block;width:100%;height:56px;margin:0;padding:0 16px;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:17px;line-height:1.3;color:var(--k);background:var(--w);border:2px solid var(--k);border-radius:0;box-shadow:none;-webkit-appearance:none;appearance:none;}",
      ".hkfaq .hkfaq__input::placeholder{color:var(--muted);opacity:1;}",
      ".hkfaq .hkfaq__input:focus{outline:none;}",
      ".hkfaq .hkfaq__input:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hkfaq .hkfaq__cats{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 0;padding:0;}",
      ".hkfaq .hkfaq__cat{font-family:'Poppins',Arial,Helvetica,sans-serif;font-weight:700;font-size:13px;line-height:1.2;letter-spacing:0.05em;text-transform:uppercase;color:var(--k);background:transparent;border:2px solid var(--k);border-radius:0;padding:9px 14px;margin:0;cursor:pointer;transition:background-color 120ms var(--e),color 120ms var(--e),transform 100ms var(--e);}",
      ".hkfaq .hkfaq__cat:hover{background:var(--k);color:var(--w);}",
      ".hkfaq .hkfaq__cat[aria-pressed=\"true\"]{background:var(--k);color:var(--w);}",
      ".hkfaq .hkfaq__cat:active{transform:scale(0.98);}",
      ".hkfaq .hkfaq__cat:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hkfaq .hkfaq__status{font-size:14px;line-height:1.4;color:var(--muted);margin:16px 0 0;padding:0;min-height:1.4em;}",
      ".hkfaq .hkfaq__none{margin:24px 0 0;padding:24px;border:2px solid var(--line);}",
      ".hkfaq .hkfaq__none p{font-size:16px;line-height:1.5;color:var(--body);margin:0 0 16px;padding:0;}",
      ".hkfaq .hkfaq__clear{display:inline-block;font-family:'Poppins',Arial,Helvetica,sans-serif;font-weight:700;font-size:14px;line-height:1.2;letter-spacing:0.05em;text-transform:uppercase;color:var(--k);background:transparent;border:2px solid var(--k);border-radius:0;padding:12px 20px;margin:0;cursor:pointer;transition:background-color 120ms var(--e),color 120ms var(--e),transform 100ms var(--e);}",
      ".hkfaq .hkfaq__clear:hover{background:var(--k);color:var(--w);}",
      ".hkfaq .hkfaq__clear:active{transform:scale(0.98);}",
      ".hkfaq .hkfaq__clear:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hkfaq .hkfaq__src{display:block;margin:0;padding:0;}",
      ".hkfaq .hkfaq__sec{display:block;margin:40px 0 0;padding:0;}",
      ".hkfaq .hkfaq__sh{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:0.95;letter-spacing:0.01em;font-size:clamp(26px,4cqw,34px);color:var(--k);margin:0;padding:0 0 12px;border-bottom:2px solid var(--k);}",
      ".hkfaq .hkfaq__item{margin:0;padding:0;border-bottom:1px solid var(--line);scroll-margin-top:120px;}",
      ".hkfaq .hkfaq__q{font-family:'Poppins',Arial,Helvetica,sans-serif;font-weight:700;font-size:17px;line-height:1.35;text-transform:none;letter-spacing:0;color:var(--k);margin:0;padding:0;}",
      ".hkfaq .hkfaq__btn{display:flex;align-items:flex-start;gap:16px;width:100%;margin:0;padding:18px 0;background:transparent;color:var(--k);border:0;border-radius:0;cursor:pointer;text-align:left;font:inherit;line-height:1.35;transition:color 120ms var(--e);}",
      ".hkfaq .hkfaq__btn:hover{color:var(--dr);}",
      ".hkfaq .hkfaq__btn:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hkfaq .hkfaq__qt{flex:1 1 auto;min-width:0;}",
      ".hkfaq .hkfaq__ic{flex:0 0 auto;position:relative;width:16px;height:16px;margin:4px 0 0;color:var(--r);}",
      ".hkfaq .hkfaq__ic::before,.hkfaq .hkfaq__ic::after{content:\"\";position:absolute;background:currentColor;left:0;top:7px;width:16px;height:2px;transition:transform 120ms var(--e);}",
      ".hkfaq .hkfaq__ic::after{transform:rotate(90deg);}",
      ".hkfaq .hkfaq__btn[aria-expanded=\"true\"] .hkfaq__ic::after{transform:rotate(0deg);}",
      ".hkfaq .hkfaq__a{margin:0;padding:0;}",
      ".hkfaq .hkfaq__a:not([hidden]){padding:0 32px 22px 0;}",
      ".hkfaq .hkfaq__a p{font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:var(--body);margin:0 0 12px;padding:0;}",
      ".hkfaq .hkfaq__a p:last-child{margin-bottom:0;}",
      ".hkfaq .hkfaq__a a,.hkfaq .hkfaq__a a:link,.hkfaq .hkfaq__a a:visited{color:var(--k);text-decoration:underline;text-decoration-color:var(--r);text-decoration-thickness:2px;text-underline-offset:3px;font-weight:700;}",
      ".hkfaq .hkfaq__a a:hover{color:var(--dr);}",
      ".hkfaq .hkfaq__a a:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hkfaq .hkfaq__a a[target=\"_blank\"]::after{content:\"\";display:inline-block;width:0.75em;height:0.75em;margin:0 0 0 0.3em;vertical-align:0;background:currentColor;-webkit-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M4 1h7v7M11 1 1 11' fill='none' stroke='black' stroke-width='2'/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M4 1h7v7M11 1 1 11' fill='none' stroke='black' stroke-width='2'/%3E%3C/svg%3E\") center/contain no-repeat;}",
      ".hkfaq .hkfaq__a .hkfaq__more{font-weight:400;color:var(--k);}",
      ".hkfaq mark.hkfaq__mk{background:var(--line);color:inherit;font-weight:700;padding:0;}",
      ".hkfaq .hkfaq__status{scroll-margin-top:120px;}",
      "@container (max-width:480px){.hkfaq .hkfaq__a:not([hidden]){padding-right:0;}.hkfaq .hkfaq__q{font-size:16px;}.hkfaq .hkfaq__form{flex-direction:column;}.hkfaq .hkfaq__go{width:100%;}}",
      "@media (prefers-reduced-motion:reduce){.hkfaq .hkfaq__cat,.hkfaq .hkfaq__clear,.hkfaq .hkfaq__go,.hkfaq .hkfaq__btn,.hkfaq .hkfaq__ic::before,.hkfaq .hkfaq__ic::after{transition:none;}.hkfaq .hkfaq__cat:active,.hkfaq .hkfaq__clear:active,.hkfaq .hkfaq__go:active{transform:none;}}"
    ].join("\n"),

    render: function (el, ctx) {
      var src = el.querySelector(".hkfaq__src");
      if (!src || !src.querySelector(".hkfaq__item")) throw new Error("no questions found in the placeholder. Paste the whole of faq/faq-embed.html");
      if (ctx.primary) { try { faqSchema(el); } catch (e) { warn("could not add the FAQ structured data: " + e.message); } }
      var inputId = uid("faq-search"), statusId = uid("faq-status");
      var secs = [].slice.call(src.querySelectorAll(".hkfaq__sec")).map(function (s) {
        var h = s.querySelector(".hkfaq__sh");
        return { el: s, name: h ? h.textContent.trim() : "", items: [] };
      });
      var items = [];
      secs.forEach(function (s) {
        [].forEach.call(s.el.querySelectorAll(".hkfaq__item"), function (it) {
          var h = it.querySelector(".hkfaq__q"), a = it.querySelector(".hkfaq__a");
          if (!h || !a) return;
          a.id = uid("faq-a");
          var b = D.createElement("button");
          b.type = "button"; b.className = "hkfaq__btn";
          b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", a.id);
          b.innerHTML = '<span class="hkfaq__qt"></span><span class="hkfaq__ic" aria-hidden="true"></span>';
          b.firstChild.textContent = h.textContent.trim();
          h.textContent = ""; h.appendChild(b);
          a.setAttribute("hidden", "until-found");
          var x = { el: it, btn: b, a: a, sec: s, text: faqNorm(s.name + " " + b.textContent + " " + a.textContent) };
          x.q = faqNorm(b.textContent);
          b.addEventListener("click", function () {
            var open = b.getAttribute("aria-expanded") !== "true";
            set(x, open);
            if (open) opened(x, input.value.trim() ? "search" : "browse");
          });
          /* Find in page (Ctrl+F) reveals a closed answer: keep the button in step. */
          a.addEventListener("beforematch", function () { b.setAttribute("aria-expanded", "true"); opened(x, "find"); });
          s.items.push(x); items.push(x);
        });
      });
      var contact = el.querySelector("#faq-gn-01") ? "faq-gn-01" : "";
      /* Every word in the FAQ, for typo matching. */
      var vocab = {};
      items.forEach(function (x) { x.text.split(" ").forEach(function (w) { if (w.length > 3) vocab[w] = 1; }); });
      vocab = Object.keys(vocab);

      var root = D.createElement("div");
      root.className = "hkfaq";
      root.innerHTML =
        '<label class="hkfaq__label" for="' + inputId + '">Search our FAQs</label>' +
        '<form class="hkfaq__form" role="search">' +
        '<div class="hkfaq__field">' +
        '<input class="hkfaq__input" id="' + inputId + '" type="search" autocomplete="off" spellcheck="false" placeholder="Try parking, tickets or prams" aria-describedby="' + statusId + '"></div>' +
        '<button class="hkfaq__go" type="submit">Search</button></form>' +
        '<div class="hkfaq__cats" role="group" aria-label="Filter by topic">' +
        '<button class="hkfaq__cat" type="button" aria-pressed="true" data-i="-1">All</button>' +
        secs.map(function (s, i) { return '<button class="hkfaq__cat" type="button" aria-pressed="false" data-i="' + i + '">' + esc(s.name) + "</button>"; }).join("") +
        "</div>" +
        '<p class="hkfaq__status" id="' + statusId + '" aria-live="polite"></p>' +
        '<div class="hkfaq__none" hidden><p class="hkfaq__nt1"></p><button class="hkfaq__clear" type="button">Clear search</button></div>';
      root.appendChild(src);
      el.innerHTML = "";
      el.appendChild(root);

      var input = root.querySelector(".hkfaq__input"), status = root.querySelector(".hkfaq__status");
      var none = root.querySelector(".hkfaq__none"), cats = [].slice.call(root.querySelectorAll(".hkfaq__cat"));
      var cat = -1, said = null, lastMsg = "";

      function set(x, open) {
        x.btn.setAttribute("aria-expanded", String(open));
        if (open) x.a.removeAttribute("hidden"); else x.a.setAttribute("hidden", "until-found");
      }
      function plural(n) { return n + (n === 1 ? " question" : " questions"); }
      /* Each search word becomes a list of things to look for: the word, its fan synonyms, and,
         if none of those appear anywhere in the FAQ, the FAQ words one typo away (two for long words). */
      function expand(t) {
        var alts = [t].concat(FAQ_SYN[t] || []);
        if (t.length < 4 || items.some(function (x) { return alts.some(function (a) { return x.text.indexOf(a) >= 0; }); })) return alts;
        var max = t.length >= 8 ? 2 : 1;
        return alts.concat(vocab.filter(function (w) { return faqDist(t, w, max) <= max; }));
      }
      function hit(text, alts) { return alts.some(function (a) { return text.indexOf(a) >= 0; }); }
      var result = { q: "", n: 0, match: "" };
      function apply() {
        var q = input.value.trim(), terms = q ? faqTerms(q).map(expand) : [], marks = [].concat.apply([], terms), n = 0;
        var pool = items.filter(function (x) { return cat < 0 || secs[cat] === x.sec; });
        var shown = pool.filter(function (x) { return terms.every(function (alts) { return hit(x.text, alts); }); });
        var close = false;
        if (!shown.length && terms.length) {
          /* No question matches every word: show the 3 that match the most. A word found in the question
             counts double, and rarer words count for more ("dog" beats "bring"). */
          var rare = terms.map(function (alts) { return 1 / Math.max(1, items.filter(function (x) { return hit(x.text, alts); }).length); });
          shown = pool.map(function (x, i) {
            var sc = 0;
            terms.forEach(function (alts, k) { sc += (hit(x.q, alts) ? 2 : hit(x.text, alts) ? 1 : 0) * rare[k]; });
            return { x: x, sc: sc, i: i };
          }).filter(function (r) { return r.sc > 0; }).sort(function (a, b) { return b.sc - a.sc || a.i - b.i; }).slice(0, 3).map(function (r) { return r.x; });
          close = shown.length > 0;
        }
        items.forEach(function (x) {
          var show = shown.indexOf(x) >= 0;
          x.el.hidden = !show;
          faqUnmark(x.btn); faqUnmark(x.a);
          if (show) { n++; faqMark(x.btn.firstChild, marks); faqMark(x.a, marks); }
        });
        secs.forEach(function (s) { s.el.hidden = !s.items.some(function (x) { return !x.el.hidden; }); });
        cats.forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-i") === cat)); });
        var where = cat < 0 ? "" : " in " + secs[cat].name;
        none.hidden = n > 0 && !close;
        if (!n || close) {
          var p = none.querySelector("p");
          p.textContent = close
            ? "No exact match for “" + q + "”. " + (n === 1 ? "This question" : "These questions") + " might help" + (contact ? ", or " : ".")
            : "No questions" + where + " match “" + q + "”. Try a different word" + (contact ? ", or " : ".");
          if (contact) {
            var a = D.createElement("a"); a.href = "#" + contact; a.textContent = "get in touch with us";
            a.addEventListener("click", function (e) { e.preventDefault(); go(contact, "no_results"); });
            p.appendChild(a); p.appendChild(D.createTextNode("."));
          }
        }
        var msg = !q && cat < 0 ? "" : close ? "No exact match for “" + q + "”. Showing " + plural(n) + " that might help" :
          n ? plural(n) + where + (q ? (n === 1 ? " matches" : " match") + " “" + q + "”" : "") : "No questions" + where + " match “" + q + "”";
        /* Wait for a pause in typing so screen readers don't hear every keystroke. */
        clearTimeout(said);
        lastMsg = msg;
        said = setTimeout(function () { status.textContent = msg; }, q ? 500 : 0);
        result = { q: q, n: close ? 0 : n, match: !q ? "" : close ? "closest" : n ? "exact" : "none" };
        clearTimeout(pend);
        if (q) pend = setTimeout(report, 1500);
      }
      /* Report a search once the fan stops typing (or leaves the box, or opens an answer).
         search_term is GA4's own name for it; faq_no_results flags the searches the FAQ can't answer yet. */
      var pend = null, sent = "";
      function report() {
        clearTimeout(pend);
        var r = result, term = faqRedact(r.q);
        if (term.length < 2 || term + "|" + cat === sent) return;
        sent = term + "|" + cat;
        var p = { search_term: term, faq_results: r.n, faq_match: r.match, faq_topic: cat < 0 ? "All" : secs[cat].name };
        faqTrack("search", p);
        if (!r.n) faqTrack("faq_no_results", p);
      }
      function opened(x, via) {
        if (via === "search") report();
        faqTrack("faq_open", { faq_id: x.el.id.replace(/^faq-/, "").toUpperCase(), faq_question: x.btn.textContent.slice(0, 100), faq_via: via });
      }
      function clear() { input.value = ""; cat = -1; apply(); }
      function go(id, via) {
        var x = null;
        items.forEach(function (y) { if (y.el.id === id) x = y; });
        if (!x) return false;
        if (x.el.hidden) { report(); clear(); }
        set(x, true);
        opened(x, via || "link");
        x.el.scrollIntoView({ block: "start" });
        x.btn.focus({ preventScroll: true });
        if (W.history && history.replaceState && location.hash !== "#" + id) history.replaceState(null, "", "#" + id);
        return true;
      }

      input.addEventListener("input", apply);
      input.addEventListener("blur", report);
      /* The Search button (and Enter): the search already runs as the fan types, so this makes it
         explicit. It runs at once, reports the search, announces the result straight away, puts the
         results in view and, on phones, puts the keyboard away. An empty box asks for a word. */
      root.querySelector(".hkfaq__form").addEventListener("submit", function (e) {
        e.preventDefault();
        apply(); report();
        clearTimeout(said);
        if (!input.value.trim()) { status.textContent = "Type a word or two, then search."; input.focus(); return; }
        status.textContent = lastMsg;
        if (W.matchMedia && W.matchMedia("(pointer:coarse)").matches) input.blur();
        var top = status.getBoundingClientRect().top;
        if (top < 0 || top > W.innerHeight * 0.6) status.scrollIntoView({ block: "start" });
      });
      input.addEventListener("keydown", function (e) { if (e.key === "Escape" && input.value) { e.preventDefault(); report(); input.value = ""; apply(); } });
      cats.forEach(function (b) { b.addEventListener("click", function () { cat = +b.getAttribute("data-i"); apply(); }); });
      root.querySelector(".hkfaq__clear").addEventListener("click", function () { report(); clear(); input.focus(); });

      /* A search handed over from another page (the faq-search box): /pages/faqs?q=prams fills the
         box, runs the search and scrolls to the results. Not focused, so phones don't pop the keyboard. */
      var handed = /[?&]q=([^&#]*)/.exec(location.search);
      if (ctx.primary && handed) {
        var hq = "";
        try { hq = decodeURIComponent(handed[1].replace(/\+/g, " ")).trim().slice(0, 100); } catch (e) { hq = ""; }
        if (hq) { input.value = hq; apply(); if (!location.hash) root.scrollIntoView({ block: "start" }); }
      }

      return {
        onHash: function (h) { var m = /^#(faq-[a-z]{2}-\d{2,3})$/i.exec(h); if (m) go(m[1].toLowerCase()); }
      };
    }
  };


  /* ---------------- faq-search (.hkfs) ----------------
     A small search box that hands the fan's question to the FAQ page (links.faqPage?q=...),
     which runs the search there. A plain GET form, so it works even if this script half-loads. */
  M["faq-search"] = {
    css: [
      ".hkfs{--r:#FF0013;--dr:#BF0000;--k:#000000;--w:#FFFFFF;--e:cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;display:block;background:var(--k);color:var(--w);padding:48px 32px;margin:0;border-top:6px solid var(--r);text-align:center;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;}",
      ".hkfs *,.hkfs *::before,.hkfs *::after{box-sizing:border-box;}",
      ".hkfs[hidden],.hkfs [hidden]{display:none !important;}",
      ".hkfs.hkfs--light{background:var(--w);color:var(--k);border-top-color:var(--k);}",
      ".hkfs .hkfs__inner{max-width:640px;margin:0 auto;}",
      ".hkfs .hkfs__over{font-weight:700;font-size:12px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:var(--r);margin:0 0 12px;}",
      ".hkfs .hkfs__head{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:0.95;letter-spacing:0.01em;font-size:clamp(28px,4.5cqw,40px);color:var(--w);margin:0 0 24px;padding:0;}",
      ".hkfs.hkfs--light .hkfs__head{color:var(--k);}",
      ".hkfs .hkfs__form{display:flex;gap:12px;margin:0;padding:0;}",
      ".hkfs .hkfs__label{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;}",
      ".hkfs .hkfs__input{flex:1 1 auto;min-width:0;height:56px;margin:0;padding:0 16px;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:17px;line-height:1.3;color:var(--k);background:var(--w);border:2px solid var(--w);border-radius:0;box-shadow:none;-webkit-appearance:none;appearance:none;text-align:left;}",
      ".hkfs.hkfs--light .hkfs__input{border-color:var(--k);}",
      ".hkfs .hkfs__input::placeholder{color:#6B6B6B;opacity:1;}",
      ".hkfs .hkfs__input:focus{outline:none;}",
      ".hkfs .hkfs__input:focus-visible{outline:2px solid var(--w);outline-offset:2px;}",
      ".hkfs.hkfs--light .hkfs__input:focus-visible{outline-color:var(--k);}",
      ".hkfs .hkfs__btn{flex:0 0 auto;height:56px;margin:0;padding:0 28px;background:var(--r);color:var(--w);font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:16px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;border:2px solid var(--r);border-radius:0;cursor:pointer;transition:background-color 120ms var(--e),border-color 120ms var(--e),transform 100ms var(--e);}",
      ".hkfs .hkfs__btn:hover{background:var(--dr);border-color:var(--dr);color:var(--w);}",
      ".hkfs .hkfs__btn:active{transform:scale(0.98);}",
      ".hkfs .hkfs__btn:focus-visible{outline:2px solid var(--w);outline-offset:2px;}",
      ".hkfs.hkfs--light .hkfs__btn:focus-visible{outline-color:var(--k);}",
      "@container (max-width:600px){.hkfs{padding:36px 16px;}}",
      "@container (max-width:480px){.hkfs .hkfs__form{flex-direction:column;}.hkfs .hkfs__btn{width:100%;}}",
      "@media (prefers-reduced-motion:reduce){.hkfs .hkfs__btn{transition:none;}.hkfs .hkfs__btn:active{transform:none;}}"
    ].join("\n"),

    render: function (el, ctx) {
      var page = ctx.data.links.faqPage;
      if (!page) throw new Error("links.faqPage is empty in data.js");
      var id = uid("faq-search"), headId = uid("faq-search-head");
      el.innerHTML =
        '<section class="hkfs' + (ctx.theme === "light" ? " hkfs--light" : "") + '" aria-labelledby="' + headId + '"><div class="hkfs__inner">' +
        '<p class="hkfs__over">Got a question?</p>' +
        '<h2 class="hkfs__head" id="' + headId + '">Search our FAQs</h2>' +
        '<form class="hkfs__form" role="search" method="get" action="' + esc(page) + '">' +
        '<label class="hkfs__label" for="' + id + '">Search our FAQs</label>' +
        '<input class="hkfs__input" id="' + id + '" name="q" type="search" autocomplete="off" maxlength="100" placeholder="Try parking, tickets or prams">' +
        '<button class="hkfs__btn" type="submit">Search</button>' +
        "</form></div></section>";
      var form = el.querySelector("form"), input = el.querySelector("input");
      /* Same tab (it's a hawks.com.au page). An empty search just opens the FAQ page. */
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var q = input.value.trim();
        location.href = q ? page + (page.indexOf("?") < 0 ? "?" : "&") + "q=" + encodeURIComponent(q) : page;
      });
      return {};
    }
  };


  /* offer pages with a videoUrl: the video starts when the picture is near the screen, plays muted on a loop
     and has a pause/play button. If it can't play (or the visitor prefers reduced motion or Save-Data) the
     picture stays, with a Play button for reduced motion. Clicking the video (or the picture) opens a full
     screen black view: the same video playing large with its own pause/play button, or the picture if
     there's no video showing. */
  function setupMotion(root, o) {
    var f = root.querySelector(".hkoff__fig"), zoom = f.querySelector(".hkoff__zoom"), v = f.querySelector(".hkoff__v"), vb = f.querySelector(".hkoff__vbtn");
    var reduce = !!(W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches), conn = W.navigator && W.navigator.connection;
    var save = !!(conn && conn.saveData), started = false, userPaused = false, failed = false, dlg = null, lbv = null, lbp = null, prevOverflow = "", resume = false;
    v.muted = true; v.defaultMuted = true;
    function zoomLabel() { zoom.setAttribute("aria-label", "Enlarge " + (v.hidden ? "picture" : "video") + ": " + o.alt); }
    function state(playing) { vb.setAttribute("data-state", playing ? "playing" : "paused"); vb.setAttribute("aria-label", playing ? "Pause video" : "Play video"); }
    function showPlay() { if (failed) return; state(false); vb.hidden = false; }
    function fallBack() { failed = true; try { v.pause(); } catch (e) { /* nothing to stop */ } v.removeAttribute("src"); v.hidden = true; vb.hidden = true; f.classList.remove("hkoff__fig--playing"); zoomLabel(); }
    function go() {
      var p; try { p = v.play(); } catch (e) { fallBack(); return; }
      if (p && p.catch) p.catch(function (e) { if (e && e.name === "NotAllowedError") showPlay(); });
    }
    function begin() { if (started || failed) return; started = true; v.src = o.videoUrl; go(); }
    v.addEventListener("playing", function () { if (failed) return; v.hidden = false; f.classList.add("hkoff__fig--playing"); vb.hidden = false; state(true); zoomLabel(); });
    v.addEventListener("pause", function () { if (!failed && !v.hidden) state(false); });
    v.addEventListener("error", fallBack);
    vb.addEventListener("click", function () {
      if (!started) { begin(); return; }
      if (v.paused) { userPaused = false; go(); } else { userPaused = true; v.pause(); }
    });
    if (reduce || save) showPlay();
    else if ("IntersectionObserver" in W) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (dlg && dlg.open) return;
          if (e.isIntersecting) { if (!started) begin(); else if (!userPaused && !failed && v.paused) go(); }
          else if (started && !v.paused) v.pause();
        });
      }, { rootMargin: "200px" }).observe(f);
    } else begin();

    /* Full screen view. One dialog per embed, built on first use. */
    var ICON = {
      pause: '<svg class="hkoff-lb__i-pause" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
      play: '<svg class="hkoff-lb__i-play" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4l13 8-13 8z"/></svg>'
    };
    function lbState(playing) { lbp.setAttribute("data-state", playing ? "playing" : "paused"); lbp.setAttribute("aria-label", playing ? "Pause video" : "Play video"); }
    function lightbox() {
      var d = D.createElement("dialog");
      d.className = "hkoff-lb"; d.setAttribute("aria-label", "Enlarged view");
      d.innerHTML = '<button type="button" class="hkoff-lb__x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
        '<img class="hkoff-lb__img" src="' + esc(o.image) + '" alt="' + esc(o.alt) + '" hidden>' +
        '<video class="hkoff-lb__v" muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1" hidden></video>' +
        '<button type="button" class="hkoff-lb__p" aria-label="Pause video" data-state="playing" hidden>' + ICON.pause + ICON.play + "</button>";
      lbv = d.querySelector(".hkoff-lb__v"); lbp = d.querySelector(".hkoff-lb__p");
      lbv.muted = true; lbv.defaultMuted = true;
      lbv.addEventListener("playing", function () { lbState(true); });
      lbv.addEventListener("pause", function () { lbState(false); });
      lbp.addEventListener("click", function () { if (lbv.paused) { var p = lbv.play(); if (p && p.catch) p.catch(function () { /* stays paused */ }); } else lbv.pause(); });
      d.querySelector(".hkoff-lb__x").addEventListener("click", function () { d.close(); });
      d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
      d.addEventListener("close", function () {
        D.documentElement.style.overflow = prevOverflow;
        if (!lbv.hidden) { try { v.currentTime = lbv.currentTime; } catch (e) { /* not ready */ } lbv.pause(); lbv.removeAttribute("src"); }
        if (resume && !userPaused && !failed) go();
        zoom.focus();
      });
      D.body.appendChild(d);
      return d;
    }
    zoom.addEventListener("click", function () {
      if (!dlg) dlg = lightbox();
      if (typeof dlg.showModal !== "function") { W.open(o.image, "_blank", "noopener"); return; }
      var img = dlg.querySelector(".hkoff-lb__img"), live = started && !failed && !v.hidden, wasPlaying = live && !v.paused;
      img.hidden = live; lbv.hidden = !live; lbp.hidden = !live;
      resume = wasPlaying;
      if (live) {
        lbv.src = o.videoUrl;
        try { lbv.currentTime = v.currentTime; } catch (e) { /* not ready */ }
        v.pause();
        if (wasPlaying) { lbState(true); var p = lbv.play(); if (p && p.catch) p.catch(function () { lbState(false); }); } else lbState(false);
      }
      prevOverflow = D.documentElement.style.overflow;
      D.documentElement.style.overflow = "hidden";
      dlg.showModal();
    });
  }

  /* ---------------- offer (.hkoff) ----------------
     Landing page block for an offer (data-offer="flexi", "family", "tickets-from-30", "courtside",
     "vip-function" or "court-walk"; copy, picture and links in data.js offers). Light and
     transparent, so it takes the page's own background. Court Walk lists every Court Walk on
     sale; the VIP function lists each game's function time. */
  function offerLink(v) {
    if (!v) return "";
    if (okUrl(v)) return v;
    return v === "defaultTickets" ? H.data.defaultTickets : (own(H.data.links, v) || "");
  }
  M["offer"] = {
    css: [
      ".hkoff{--r:#FF0013;--dr:#BF0000;--k:#000;--w:#FFF;--t:#4FC3BE;--g:#373737;--e:cubic-bezier(0.22,1,0.36,1);box-sizing:border-box;display:block;background:transparent;color:var(--k);margin:0;padding:40px 0 48px;border-top:6px solid var(--k);text-align:left;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;}",
      ".hkoff *,.hkoff *::before,.hkoff *::after{box-sizing:border-box;}",
      ".hkoff[hidden],.hkoff [hidden]{display:none !important;}",
      ".hkoff .hkoff__main{display:grid;grid-template-columns:1fr;gap:28px;align-items:start;max-width:960px;margin:0 auto;}",
      "@container (min-width:640px){.hkoff .hkoff__main{grid-template-columns:minmax(0,360px) minmax(0,1fr);gap:40px;}.hkoff .hkoff__main--solo{grid-template-columns:1fr;}}",
      ".hkoff .hkoff__fig{position:relative;margin:0;padding:0;max-width:420px;width:100%;line-height:0;background:#D8D8D8;}",
      ".hkoff .hkoff__img{display:block;width:100%;height:auto;aspect-ratio:4 / 5;object-fit:cover;margin:0;border:0;border-radius:0;}",
      ".hkoff .hkoff__play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:block;margin:0;padding:14px 22px;background:var(--r);color:var(--w);border:2px solid var(--r);border-radius:0;font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:15px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;cursor:pointer;transition:background-color 120ms var(--e),border-color 120ms var(--e),transform 100ms var(--e);}",
      ".hkoff .hkoff__play:hover{background:var(--dr);border-color:var(--dr);}",
      ".hkoff .hkoff__play:active{transform:translate(-50%,-50%) scale(0.98);}",
      ".hkoff .hkoff__play:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hkoff .hkoff__vid{display:block;width:100%;aspect-ratio:9 / 16;border:0;margin:0;background:var(--k);}",
      ".hkoff .hkoff__text{min-width:0;}",
      ".hkoff .hkoff__over{font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:clamp(24px,5cqw,34px);line-height:1;letter-spacing:0.01em;text-transform:uppercase;color:var(--r);margin:0 0 14px;padding:0;}",
      ".hkoff .hkoff__heading{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:0.95;letter-spacing:0.01em;font-size:clamp(30px,6cqw,48px);color:var(--k);margin:0 0 16px;padding:0;}",
      ".hkoff .hkoff__body{font-size:17px;line-height:1.55;color:var(--g);margin:0 0 14px;padding:0;}",
      ".hkoff .hkoff__note{font-size:15px;line-height:1.5;font-weight:700;color:var(--k);margin:0 0 14px;padding:0;}",
      ".hkoff .hkoff__btn{display:inline-block;background:var(--r);color:var(--w);font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:17px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;text-decoration:none;text-align:center;padding:18px 32px;margin:10px 0 0;border:2px solid var(--r);border-radius:0;transition:background-color 120ms var(--e),border-color 120ms var(--e),color 120ms var(--e),transform 100ms var(--e);}",
      ".hkoff .hkoff__btn:link,.hkoff .hkoff__btn:visited{color:var(--w);text-decoration:none;}",
      ".hkoff .hkoff__btn:hover{background:var(--dr);border-color:var(--dr);color:var(--w);text-decoration:none;}",
      ".hkoff .hkoff__btn:active{transform:scale(0.98);}",
      ".hkoff .hkoff__btn:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hkoff .hkoff__btn.hkoff__btn--row{font-size:15px;padding:14px 22px;margin:0;}",
      ".hkoff .hkoff__list{max-width:960px;margin:40px auto 0;padding:0;}",
      ".hkoff .hkoff__lh{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:0.95;letter-spacing:0.01em;font-size:clamp(24px,4cqw,32px);color:var(--k);margin:0 0 12px;padding:0;}",
      ".hkoff .hkoff__rows{list-style:none;margin:0;padding:0;border-bottom:1px solid #D8D8D8;}",
      ".hkoff .hkoff__row{display:flex;align-items:center;justify-content:space-between;gap:12px 24px;flex-wrap:wrap;margin:0;padding:14px 0;border-top:1px solid #D8D8D8;}",
      ".hkoff .hkoff__rd{margin:0;padding:0;min-width:0;}",
      ".hkoff .hkoff__rt{display:block;font-weight:700;font-size:16px;line-height:1.35;color:var(--k);margin:0;}",
      ".hkoff .hkoff__rs{display:block;font-size:14px;line-height:1.4;color:var(--g);margin:2px 0 0;}",
      ".hkoff .hkoff__cw{display:inline-block;background:var(--t);color:var(--k);font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:15px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;text-decoration:none;text-align:center;padding:14px 22px;margin:0;border:2px solid var(--t);border-radius:0;transition:background-color 120ms var(--e),color 120ms var(--e),transform 100ms var(--e);}",
      ".hkoff .hkoff__cw:link,.hkoff .hkoff__cw:visited{color:var(--k);text-decoration:none;}",
      ".hkoff .hkoff__cw:hover{background:var(--k);border-color:var(--k);color:var(--w);}",
      ".hkoff .hkoff__cw:active{transform:scale(0.98);}",
      ".hkoff .hkoff__cw:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hkoff .hkoff__none{font-size:16px;line-height:1.5;color:var(--g);margin:0;padding:0;}",
      ".hkoff .hkoff__fig--vid{aspect-ratio:4 / 5;}",
      ".hkoff .hkoff__zoom{position:relative;z-index:1;display:block;width:100%;height:100%;margin:0;padding:0;border:0;border-radius:0;background:none;cursor:zoom-in;line-height:0;}",
      ".hkoff .hkoff__fig--playing .hkoff__img{opacity:0;}",
      ".hkoff .hkoff__zoom:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hkoff .hkoff__fig--vid .hkoff__img{height:100%;aspect-ratio:auto;}",
      ".hkoff .hkoff__v{position:absolute;z-index:0;left:0;top:0;display:block;width:100%;height:100%;margin:0;object-fit:cover;background:var(--k);}",
      ".hkoff .hkoff__vbtn{position:absolute;z-index:2;right:12px;bottom:12px;display:grid;place-items:center;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:0;background:rgba(0,0,0,0.75);color:var(--w);cursor:pointer;transition:background-color 120ms var(--e),transform 100ms var(--e);}",
      ".hkoff .hkoff__vbtn:hover{background:var(--r);}",
      ".hkoff .hkoff__vbtn:active{transform:scale(0.98);}",
      ".hkoff .hkoff__vbtn:focus-visible{outline:2px solid var(--w);outline-offset:2px;box-shadow:0 0 0 4px var(--k);}",
      ".hkoff .hkoff__vbtn svg{display:block;width:18px;height:18px;fill:currentColor;}",
      ".hkoff .hkoff__vbtn[data-state=\"playing\"] .hkoff__i-play,.hkoff .hkoff__vbtn[data-state=\"paused\"] .hkoff__i-pause{display:none;}",
      /* Full-screen picture on black. It lives on the page body, so its rules start at its own class. */
      ".hkoff-lb{box-sizing:border-box;position:fixed;left:0;top:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#000;color:#FFF;overscroll-behavior:contain;}",
      ".hkoff-lb *,.hkoff-lb *::before,.hkoff-lb *::after{box-sizing:border-box;}",
      ".hkoff-lb[open]{display:flex;align-items:center;justify-content:center;}",
      ".hkoff-lb .hkoff-lb__img{display:block;width:auto;height:auto;max-width:100%;max-height:100%;margin:0;padding:0;border:0;object-fit:contain;}",
      ".hkoff-lb .hkoff-lb__v{display:block;height:100%;max-width:100%;max-height:100%;aspect-ratio:4 / 5;margin:0;padding:0;border:0;object-fit:contain;background:#000;}",
      ".hkoff-lb [hidden]{display:none !important;}",
      ".hkoff-lb .hkoff-lb__p{position:absolute;right:max(12px,env(safe-area-inset-right,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));display:grid;place-items:center;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:0;background:rgba(255,255,255,0.12);color:#FFF;cursor:pointer;transition:background-color 120ms cubic-bezier(0.22,1,0.36,1);}",
      ".hkoff-lb .hkoff-lb__p:hover{background:#FF0013;}",
      ".hkoff-lb .hkoff-lb__p:focus-visible{outline:2px solid #FFF;outline-offset:2px;}",
      ".hkoff-lb .hkoff-lb__p svg{display:block;width:18px;height:18px;fill:currentColor;}",
      ".hkoff-lb .hkoff-lb__p[data-state=\"playing\"] .hkoff-lb__i-play,.hkoff-lb .hkoff-lb__p[data-state=\"paused\"] .hkoff-lb__i-pause{display:none;}",
      ".hkoff-lb .hkoff-lb__x{position:absolute;top:max(12px,env(safe-area-inset-top,0px));right:max(12px,env(safe-area-inset-right,0px));display:grid;place-items:center;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:0;background:rgba(255,255,255,0.12);color:#FFF;cursor:pointer;transition:background-color 120ms cubic-bezier(0.22,1,0.36,1);}",
      ".hkoff-lb .hkoff-lb__x:hover{background:#FF0013;}",
      ".hkoff-lb .hkoff-lb__x:focus-visible{outline:2px solid #FFF;outline-offset:2px;}",
      ".hkoff-lb .hkoff-lb__x svg{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.25;stroke-linecap:square;}",
      "@media (prefers-reduced-motion:reduce){.hkoff .hkoff__vbtn,.hkoff-lb .hkoff-lb__x,.hkoff-lb .hkoff-lb__p{transition:none;}.hkoff .hkoff__vbtn:active{transform:none;}}",
      "@container (max-width:600px){.hkoff{padding:32px 0 40px;}.hkoff .hkoff__btn,.hkoff .hkoff__cw{display:block;width:100%;}.hkoff .hkoff__btn.hkoff__btn--row{margin:12px 0 0;}.hkoff .hkoff__row{display:block;}.hkoff .hkoff__cw{margin:12px 0 0;}}",
      "@media (prefers-reduced-motion:reduce){.hkoff .hkoff__btn,.hkoff .hkoff__play,.hkoff .hkoff__cw{transition:none;}.hkoff .hkoff__btn:active,.hkoff .hkoff__cw:active{transform:none;}.hkoff .hkoff__play:active{transform:translate(-50%,-50%);}}"
    ].join("\n"),
    render: function (el, ctx) {
      var key = el.getAttribute("data-offer"), o = own(ctx.data.offers, key);
      if (!o) throw new Error("no offer called \"" + key + "\" in data.js (check data-offer in the placeholder)");
      var url = offerLink(o.link), list = key === "court-walk" || key === "vip-function";
      var fig = "", motion = !!(o.image && o.videoUrl);
      if (motion) {
        /* Picture (opens full screen) with the muted looping video over it once it plays. */
        fig = '<figure class="hkoff__fig hkoff__fig--vid"><button type="button" class="hkoff__zoom" aria-haspopup="dialog" aria-label="Enlarge picture: ' + esc(o.alt) + '">' +
          '<img class="hkoff__img" src="' + esc(o.image) + '" alt="' + esc(o.alt) + '" width="1080" height="1350" loading="lazy" decoding="async"></button>' +
          '<video class="hkoff__v" muted loop playsinline preload="none" poster="' + esc(o.image) + '" aria-hidden="true" tabindex="-1" hidden></video>' +
          '<button type="button" class="hkoff__vbtn" aria-label="Pause video" data-state="playing" hidden>' +
          '<svg class="hkoff__i-pause" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>' +
          '<svg class="hkoff__i-play" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4l13 8-13 8z"/></svg></button></figure>';
      } else if (o.image) {
        fig = '<figure class="hkoff__fig"><img class="hkoff__img" src="' + esc(o.image) + '" alt="' + esc(o.alt) + '" width="1080" height="1350" loading="lazy" decoding="async">' +
          (o.video ? '<button type="button" class="hkoff__play" aria-label="Play video: ' + esc(o.heading) + '">Play video</button>' : "") + "</figure>";
      }
      var lid = uid("offer-list");
      el.innerHTML =
        '<section class="hkoff" aria-labelledby="' + lid + '-h"><div class="hkoff__main' + (fig ? "" : " hkoff__main--solo") + '">' + fig + '<div class="hkoff__text">' +
        (o.overline ? '<p class="hkoff__over">' + esc(o.overline) + "</p>" : "") +
        '<h2 class="hkoff__heading" id="' + lid + '-h">' + esc(o.heading) + "</h2>" +
        (o.body ? '<p class="hkoff__body">' + esc(o.body) + "</p>" : "") +
        (o.note ? '<p class="hkoff__note">' + esc(o.note) + "</p>" : "") +
        (url && o.button ? '<a class="hkoff__btn"' + ext(url) + ">" + esc(o.button) + "</a>" : "") +
        "</div></div>" +
        (list ? '<div class="hkoff__list">' + (o.listHeading ? '<h3 class="hkoff__lh">' + esc(o.listHeading) + "</h3>" : "") + '<div class="hkoff__live"></div></div>' : "") +
        "</section>";
      var root = el.firstChild;
      if (motion) setupMotion(root, o);
      var play = root.querySelector(".hkoff__play");
      if (play) play.addEventListener("click", function () {
        var f = root.querySelector(".hkoff__fig");
        f.innerHTML = '<iframe class="hkoff__vid" src="https://www.youtube-nocookie.com/embed/' + o.video + '?autoplay=1&rel=0&playsinline=1" title="' + esc(o.heading) + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
      });
      if (!list) return {};

      var live = root.querySelector(".hkoff__live"), shown = null, mainBtn = root.querySelector(".hkoff__text .hkoff__btn");
      function rowHtml(g) {
        var sub = key === "vip-function"
          ? (g.func ? "Pre-game function " + U.time(g.func) : "")
          : "Game " + g.n;
        var fn = g.functionTickets || H.data.links.functionTickets;
        var btn = key === "court-walk"
          ? '<a class="hkoff__cw"' + ext(g.courtWalk) + ' aria-label="' + esc(courtWalkLabel(g)) + '">Court Walk tickets</a>'
          : fn ? '<a class="hkoff__btn hkoff__btn--row"' + ext(fn) + ' aria-label="Buy ticket: pre-game function, Hawks v ' + esc(g.opp) + ", " + esc(U.longDate(g.date)) + '">Buy ticket</a>' : "";
        return '<li class="hkoff__row"><p class="hkoff__rd"><span class="hkoff__rt">' + esc(U.longDate(g.date)) + ", Hawks v " + esc(g.opp) + "</span>" +
          (sub ? '<span class="hkoff__rs">' + esc(sub) + "</span>" : "") + "</p>" + btn + "</li>";
      }
      return {
        update: function (s) {
          var games = ctx.data.games.filter(function (g) {
            return key === "court-walk" ? !!courtWalkFor(g, s.now) : !!g.func && g._fnStart > s.now;
          });
          var sig = games.map(function (g) { return g.n; }).join(",");
          if (sig === shown) return;
          shown = sig;
          /* The main button goes to the next function's tickets (its own link, else the organiser page). */
          if (key === "vip-function" && mainBtn) {
            var nx = games[0], nl = nx ? (nx.functionTickets || offerLink(o.link)) : offerLink(o.link);
            setLink(mainBtn, nl);
            if (nx) mainBtn.setAttribute("aria-label", o.button + ": Hawks v " + nx.opp + ", " + U.longDate(nx.date));
            else mainBtn.removeAttribute("aria-label");
          }
          live.innerHTML = games.length
            ? '<ul class="hkoff__rows">' + games.map(rowHtml).join("") + "</ul>"
            : '<p class="hkoff__none">' + (key === "court-walk" ? "There are no Court Walks on sale right now. Check back soon." : "There are no more pre-game functions to book this season. Thanks for backing the Hawks.") + "</p>";
        }
      };
    }
  };


  /* ---------------- game-countdown (.hkgc) ----------------
     For pages that sell one thing (the premium seating page), so it has no ticket links at all:
     the next game with a countdown to tip-off, then the games after it. At a game's cutoff
     (data.js gameCountdown: weekdayHours before tip-off on a weekday, weekendTime on the Friday
     before a Saturday or Sunday game) the whole block is hidden until the game ends (2 hours after
     tip-off), then it shows the next game.
     The first few games after it show (data.js count, or data-count="N" on the placeholder); the rest
     wait behind a "Show all remaining games" button.
     Light and transparent. Hidden for good after the last game's cutoff. */
  M["game-countdown"] = {
    css: [
      ".hkgc{--r:#FF0013;--k:#000;--w:#FFF;--g:#373737;box-sizing:border-box;display:block;background:transparent;color:var(--k);margin:0;padding:40px 0 48px;border-top:6px solid var(--k);text-align:left;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;}",
      ".hkgc *,.hkgc *::before,.hkgc *::after{box-sizing:border-box;}",
      ".hkgc[hidden],.hkgc [hidden]{display:none !important;}",
      ".hkgc .hkgc__inner{max-width:880px;margin:0 auto;}",
      ".hkgc .hkgc__over{font-weight:700;font-size:12px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:var(--k);margin:0 0 10px;padding:0;}",
      ".hkgc .hkgc__head{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:0.95;letter-spacing:0.01em;font-size:clamp(32px,6cqw,52px);color:var(--k);margin:0 0 10px;padding:0;}",
      ".hkgc .hkgc__meta{font-size:16px;line-height:1.5;color:var(--g);margin:0 0 24px;padding:0;}",
      ".hkgc .hkgc__timer{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;list-style:none;margin:0;padding:0;max-width:520px;}",
      ".hkgc .hkgc__unit{margin:0;padding:14px 4px 12px;border:2px solid var(--k);text-align:center;list-style:none;line-height:1;}",
      ".hkgc .hkgc__num{display:block;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:clamp(32px,7cqw,52px);line-height:1;color:var(--k);}",
      ".hkgc .hkgc__lbl{display:block;font-weight:700;font-size:12px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:var(--r);margin-top:6px;}",
      ".hkgc .hkgc__lh{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:0.95;letter-spacing:0.01em;font-size:clamp(22px,4cqw,30px);color:var(--k);margin:40px 0 12px;padding:0;}",
      ".hkgc .hkgc__rows{list-style:none;margin:0;padding:0;border-bottom:1px solid #D8D8D8;}",
      ".hkgc .hkgc__row{display:grid;grid-template-columns:76px minmax(0,1fr);gap:16px;align-items:center;margin:0;padding:12px 0;border-top:1px solid #D8D8D8;list-style:none;}",
      ".hkgc .hkgc__date{border:2px solid var(--k);padding:6px 4px;text-align:center;margin:0;}",
      ".hkgc .hkgc__dow{display:block;font-weight:700;font-size:12px;line-height:1.3;letter-spacing:0.06em;text-transform:uppercase;color:var(--r);}",
      ".hkgc .hkgc__dm{display:block;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:20px;line-height:1;text-transform:uppercase;color:var(--k);margin-top:2px;white-space:nowrap;}",
      ".hkgc .hkgc__opp{font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:clamp(18px,3cqw,22px);line-height:1;text-transform:uppercase;color:var(--k);margin:0;padding:0;}",
      ".hkgc .hkgc__sub{font-size:14px;line-height:1.4;color:var(--g);margin:4px 0 0;padding:0;}",
      ".hkgc .hkgc__btn{display:inline-block;margin:16px 0 0;padding:14px 22px;background:transparent;color:var(--k);border:2px solid var(--k);border-radius:0;cursor:pointer;font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:15px;line-height:1.2;letter-spacing:0.04em;text-transform:uppercase;text-align:center;transition:background-color 120ms cubic-bezier(0.22,1,0.36,1),color 120ms cubic-bezier(0.22,1,0.36,1),transform 100ms cubic-bezier(0.22,1,0.36,1);}",
      ".hkgc .hkgc__btn:hover{background:var(--k);color:var(--w);}",
      ".hkgc .hkgc__btn:active{transform:scale(0.98);}",
      ".hkgc .hkgc__btn:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      "@media (prefers-reduced-motion:reduce){.hkgc .hkgc__btn{transition:none;}.hkgc .hkgc__btn:active{transform:none;}}",
      "@container (max-width:480px){.hkgc .hkgc__btn{display:block;width:100%;}.hkgc{padding:32px 0 40px;}.hkgc .hkgc__timer{gap:8px;}.hkgc .hkgc__unit{padding:12px 2px 10px;}.hkgc .hkgc__lbl{font-size:11px;}.hkgc .hkgc__row{grid-template-columns:68px minmax(0,1fr);gap:12px;}}"
    ].join("\n"),
    render: function (el, ctx) {
      var cfg = ctx.data.gameCountdown, n = parseInt(el.getAttribute("data-count"), 10);
      var count = n >= 0 && isFinite(n) ? n : cfg.count, lid = uid("countdown");
      el.innerHTML =
        '<section class="hkgc" aria-labelledby="' + lid + '-h"><div class="hkgc__inner">' +
        '<p class="hkgc__over">Next home game</p><h2 class="hkgc__head" id="' + lid + '-h"></h2><p class="hkgc__meta"></p>' +
        '<ul class="hkgc__timer" role="timer" aria-live="off" aria-label="Time until tip-off">' +
        '<li class="hkgc__unit"><span class="hkgc__num" data-k="d">00</span><span class="hkgc__lbl">Days</span></li>' +
        '<li class="hkgc__unit"><span class="hkgc__num" data-k="h">00</span><span class="hkgc__lbl">Hours</span></li>' +
        '<li class="hkgc__unit"><span class="hkgc__num" data-k="m">00</span><span class="hkgc__lbl">Mins</span></li>' +
        '<li class="hkgc__unit"><span class="hkgc__num" data-k="s">00</span><span class="hkgc__lbl">Secs</span></li></ul>' +
        '<div class="hkgc__more"></div></div></section>';
      var root = el.firstChild, k = {}, shown = null;
      [].forEach.call(root.querySelectorAll("[data-k]"), function (x) { k[x.getAttribute("data-k")] = x; });
      var head = root.querySelector(".hkgc__head"), meta = root.querySelector(".hkgc__meta"), more = root.querySelector(".hkgc__more");
      function pad(v) { return (v < 10 ? "0" : "") + v; }
      function row(g, extra) {
        return '<li class="hkgc__row"' + (extra ? " data-more hidden" : "") + '><p class="hkgc__date"><span class="hkgc__dow">' + esc(U.dow(g.date)) + '</span><span class="hkgc__dm">' + esc(U.dm(g.date)) + "</span></p>" +
          '<div><p class="hkgc__opp">v ' + esc(g.opp) + '</p><p class="hkgc__sub">Game ' + g.n + ", " + esc(U.time(g.tip)) + " tip-off</p></div></li>";
      }
      return {
        update: function (s) {
          var G = ctx.data.games, i = -1;
          for (var j = 0; j < G.length; j++) if (G[j]._end > s.now) { i = j; break; }
          /* The whole block is hidden from the game's cutoff until the game ends, then the next game shows. */
          if (i < 0 || s.now >= G[i]._gcOff) { root.hidden = true; return; }
          root.hidden = false;
          var g = G[i];
          if (shown !== g.n) {
            shown = g.n;
            head.textContent = "Hawks v " + g.opp;
            meta.textContent = U.longDate(g.date) + ", " + U.time(g.tip) + " tip-off, " + ctx.data.venue;
            /* The first `count` games show; any others wait behind a "Show all" button. */
            var next = count > 0 ? G.slice(i + 1) : [], extra = next.length - count, listId = lid + "-list";
            more.innerHTML = next.length ? '<h3 class="hkgc__lh">More home games</h3><ul class="hkgc__rows" id="' + listId + '">' +
              next.map(function (x, n) { return row(x, n >= count); }).join("") + "</ul>" +
              (extra > 0 ? '<button type="button" class="hkgc__btn" aria-expanded="false" aria-controls="' + listId + '">Show all remaining games (' + extra + " more)</button>" : "") : "";
            var btn = more.querySelector(".hkgc__btn");
            if (btn) btn.addEventListener("click", function () {
              var open = btn.getAttribute("aria-expanded") !== "true";
              btn.setAttribute("aria-expanded", String(open));
              btn.textContent = open ? "Show fewer games" : "Show all remaining games (" + extra + " more)";
              [].forEach.call(more.querySelectorAll(".hkgc__row[data-more]"), function (r) { r.hidden = !open; });
            });
          }
          var t = Math.floor((g._tip - s.now) / 1000);
          k.d.textContent = pad(Math.floor(t / 86400)); k.h.textContent = pad(Math.floor(t % 86400 / 3600));
          k.m.textContent = pad(Math.floor(t % 3600 / 60)); k.s.textContent = pad(t % 60);
        }
      };
    }
  };

  /* ---------------- games (.hkgames) ----------------
     Hawks Games page (hawks.com.au/pages/engagement): an "On now" strip, wide rows and three
     small cards. Everything comes from data.js gamesPortal (reference: the approved static design).
     The MVP tile and card use the same vote windows as mvp-vote. The quiz title and close time
     come from the quiz app's current-quiz function (gamesPortal.quizApi); if it can't be reached
     the card shows its fallback text and the countdown tile is left out. */
  /* Live details from the quiz and bracket apps. status: idle, loading, ok or failed (the cards then show their own fallback text). */
  var quiz = { status: "idle", title: "", description: "", closes: 0 };
  var bracket = { status: "idle", title: "", opens: 0, closes: 0 };
  function loadFeed(st, url, what, parse) {
    if (st.status !== "idle") return;
    st.status = "loading";
    var ctl = typeof AbortController === "function" ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
    function bad(why) { clearTimeout(t); st.status = "failed"; warn("could not load the current " + what + " (" + why + "); its card shows the fallback text"); }
    if (typeof W.fetch !== "function") { bad("this browser has no fetch"); return; }
    W.fetch(url, { mode: "cors", credentials: "omit", signal: ctl ? ctl.signal : undefined }).then(function (r) {
      if (!r.ok) throw new Error("status " + r.status);
      return r.json();
    }).then(function (j) {
      clearTimeout(t);
      if (!j || typeof j.title !== "string" || !j.title.trim()) throw new Error("no title in the reply");
      parse(j);
      st.status = "ok";
    }).catch(function (e) { bad(e && e.message ? e.message : "error"); });
  }
  function when(v) { var n = typeof v === "string" ? Date.parse(v) : NaN; return isFinite(n) ? n : 0; }
  function loadQuiz(url) {
    loadFeed(quiz, url, "quiz", function (j) {
      quiz.title = j.title.trim();
      quiz.description = typeof j.description === "string" ? j.description.trim() : "";
      quiz.closes = when(j.closes_at);
    });
  }
  function loadBracket(url) {
    loadFeed(bracket, url, "bracket", function (j) {
      bracket.title = j.title.trim();
      bracket.opens = when(j.opens_at);
      bracket.closes = when(j.closes_at);
    });
  }
  function withUtm(url, id) {
    var P = H.data.gamesPortal.utm;
    if (!P || !url) return url;
    try {
      var u = new URL(url);
      [["utm_source", P.source], ["utm_medium", P.medium], ["utm_campaign", P.campaign], ["utm_content", id]].forEach(function (kv) { if (!u.searchParams.has(kv[0])) u.searchParams.set(kv[0], kv[1]); });
      return u.toString();
    } catch (e) { return url; }
  }
  function fill(tpl, vars) { return tpl.replace(/\{(\w+)\}/g, function (m, k) { return own(vars, k) != null ? vars[k] : m; }); }
  function gaGames(params) { try { if (typeof W.gtag === "function") W.gtag("event", "games_card_click", params); } catch (e) { /* analytics must never break the page */ } }

  M.games = {
    css: [
      ".hkgames{box-sizing:border-box;display:block;width:100%;max-width:870px;margin:0 auto;background:#fff;color:#000;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;text-align:left;}",
      ".hkgames *,.hkgames *::before,.hkgames *::after{box-sizing:border-box;}",
      ".hkgames[hidden],.hkgames [hidden]{display:none !important;}",
      ".hkgames a:focus-visible{outline:2px solid #FF0013;outline-offset:2px;}",
      ".hkgames .hkgames__head{background:#000;border-top:6px solid #FF0013;padding:40px clamp(16px,5cqw,40px);display:flex;flex-direction:column;gap:28px;}",
      ".hkgames .hkgames__intro{display:flex;flex-direction:column;gap:12px;}",
      ".hkgames .hkgames__h1{margin:0;padding:0;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:clamp(56px,13cqw,96px);line-height:.95;letter-spacing:.01em;text-transform:uppercase;color:#fff;}",
      ".hkgames .hkgames__lead{margin:0;max-width:520px;font-size:16px;line-height:1.55;color:#D4D4D4;}",
      ".hkgames .hkgames__now{display:flex;flex-wrap:wrap;gap:12px;margin:0;padding:0;}",
      ".hkgames .hkgames__tile{flex:1 1 180px;min-height:132px;border:1px solid #4A4A4A;padding:18px 18px 16px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;text-decoration:none;color:#fff;transition:border-color 120ms cubic-bezier(.22,1,.36,1),transform 120ms cubic-bezier(.22,1,.36,1);}",
      ".hkgames .hkgames__tile:link,.hkgames .hkgames__tile:visited{color:#fff;text-decoration:none;}",
      ".hkgames .hkgames__tile:hover{border-color:#fff;}",
      ".hkgames .hkgames__tile:active{transform:scale(.98);}",
      ".hkgames .hkgames__tl{font-size:12px;font-weight:700;line-height:1.3;letter-spacing:.06em;text-transform:uppercase;color:#FF0013;}",
      ".hkgames .hkgames__tv{font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:44px;line-height:.95;letter-spacing:.01em;text-transform:uppercase;font-variant-numeric:tabular-nums;color:#fff;}",
      ".hkgames .hkgames__ts{font-size:14px;line-height:1.3;color:#D4D4D4;}",
      ".hkgames .hkgames__main{padding:40px clamp(16px,5cqw,40px) 56px;display:flex;flex-direction:column;gap:56px;}",
      ".hkgames .hkgames__rows{display:flex;flex-direction:column;gap:20px;}",
      ".hkgames .hkgames__row{display:flex;flex-wrap:wrap;border:1px solid #000;background:#fff;color:#000;}",
      ".hkgames .hkgames__row--dark{background:#000;color:#fff;}",
      ".hkgames .hkgames__rimg{flex:1 1 260px;min-height:220px;max-height:300px;width:100%;object-fit:cover;display:block;margin:0;border:0;background:#F4F4F4;}",
      ".hkgames .hkgames__row--dark .hkgames__rimg{background:#000;}",
      ".hkgames .hkgames__rtext{flex:999 1 300px;min-width:0;padding:28px 24px;display:flex;flex-direction:column;gap:12px;align-items:flex-start;}",
      ".hkgames .hkgames__row--dark .hkgames__rtext{border-top:4px solid #FF0013;}",
      ".hkgames .hkgames__kick{margin:0;font-size:14px;font-weight:700;line-height:1.3;color:#FF0013;}",
      ".hkgames .hkgames__badge{display:inline-flex;align-items:center;gap:8px;margin:0;padding:5px 12px;background:#000;color:#fff;font-size:12px;font-weight:700;line-height:1.3;letter-spacing:.06em;text-transform:uppercase;}",
      ".hkgames .hkgames__dot{flex:none;display:inline-block;width:8px;height:8px;border-radius:50%;background:#FF0013;}",
      ".hkgames .hkgames__h2{margin:0;padding:0;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:40px;line-height:.95;letter-spacing:.01em;text-transform:uppercase;color:inherit;}",
      ".hkgames .hkgames__by{margin:0;font-size:14px;font-weight:700;line-height:1.3;color:#BF0000;}",
      ".hkgames .hkgames__prize{margin:0;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:clamp(32px,6cqw,44px);line-height:1;letter-spacing:.01em;text-transform:uppercase;color:#FF0013;}",
      ".hkgames .hkgames__p{margin:0;font-size:16px;line-height:1.55;color:inherit;}",
      ".hkgames .hkgames__row--dark .hkgames__p{color:#E6E6E6;}",
      ".hkgames .hkgames__m{margin:0;font-size:14px;line-height:1.55;color:#6E6E6E;}",
      ".hkgames .hkgames__btn{margin:6px 0 0;display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 28px;border:0;border-radius:0;background:#FF0013;color:#fff;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:24px;line-height:1.2;letter-spacing:.01em;text-transform:uppercase;text-decoration:none;transition:background-color 120ms cubic-bezier(.22,1,.36,1),transform 120ms cubic-bezier(.22,1,.36,1);}",
      ".hkgames .hkgames__btn:link,.hkgames .hkgames__btn:visited{color:#fff;text-decoration:none;}",
      ".hkgames .hkgames__btn:hover{background:#BF0000;}",
      ".hkgames .hkgames__btn:active{transform:scale(.98);}",
      ".hkgames .hkgames__soon{margin:6px 0 0;display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 28px;border:2px solid #000;color:#000;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:24px;line-height:1.2;letter-spacing:.01em;text-transform:uppercase;}",
      ".hkgames .hkgames__more{display:flex;flex-direction:column;gap:20px;}",
      ".hkgames .hkgames__mh{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 16px;border-bottom:2px solid #000;padding-bottom:10px;}",
      ".hkgames .hkgames__h2s{margin:0;padding:0;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:36px;line-height:1.1;letter-spacing:.01em;text-transform:uppercase;color:#000;}",
      ".hkgames .hkgames__sub{margin:0;font-size:14px;line-height:1.4;color:#373737;}",
      ".hkgames .hkgames__cols{display:flex;flex-wrap:wrap;gap:16px;}",
      ".hkgames .hkgames__col{flex:1 1 200px;display:flex;flex-direction:column;border:1px solid #000;background:#fff;color:#000;}",
      ".hkgames .hkgames__cimg{width:100%;height:150px;object-fit:cover;display:block;margin:0;border:0;border-bottom:1px solid #000;background:#F4F4F4;}",
      ".hkgames .hkgames__ctext{flex:1 1 auto;padding:20px;display:flex;flex-direction:column;gap:10px;align-items:stretch;}",
      ".hkgames .hkgames__ck{margin:0;font-size:12px;font-weight:700;line-height:1.3;letter-spacing:.06em;text-transform:uppercase;color:#373737;}",
      ".hkgames .hkgames__h3{margin:0;padding:0;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:28px;line-height:1.05;letter-spacing:.01em;text-transform:uppercase;color:#000;}",
      ".hkgames .hkgames__cp{margin:0;font-size:15px;line-height:1.5;color:#000;}",
      ".hkgames .hkgames__cp strong{font-weight:700;}",
      ".hkgames .hkgames__cm{margin:0;font-size:13px;line-height:1.5;color:#6E6E6E;}",
      ".hkgames .hkgames__cbtn{margin:auto 0 0;display:flex;align-items:center;justify-content:center;min-height:48px;padding:0 16px;border-radius:0;background:#FF0013;color:#fff;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:24px;line-height:1.2;letter-spacing:.01em;text-transform:uppercase;text-decoration:none;transition:background-color 120ms cubic-bezier(.22,1,.36,1),transform 120ms cubic-bezier(.22,1,.36,1);}",
      ".hkgames .hkgames__cbtn:link,.hkgames .hkgames__cbtn:visited{color:#fff;text-decoration:none;}",
      ".hkgames .hkgames__cbtn:hover{background:#BF0000;}",
      ".hkgames .hkgames__cbtn:active{transform:scale(.98);}",
      ".hkgames .hkgames__csoon{margin:auto 0 0;display:flex;align-items:center;justify-content:center;min-height:48px;padding:0 16px;border:2px solid #000;color:#000;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:24px;line-height:1.2;letter-spacing:.01em;text-transform:uppercase;}",
      "@media (prefers-reduced-motion:reduce){",
      ".hkgames .hkgames__tile,.hkgames .hkgames__btn,.hkgames .hkgames__cbtn{transition-duration:1ms !important;}",
      "}"
    ].join("\n"),

    render: function (el, ctx) {
      var P = ctx.data.gamesPortal, cards = P.cards;
      if (!cards.length) throw new Error("gamesPortal has no cards in data.js");
      if (cards.some(function (c) { return c.kind === "quiz" && c.status === "live"; }) && P.quizApi) loadQuiz(P.quizApi);
      if (cards.some(function (c) { return c.kind === "bracket" && c.status === "live"; }) && P.bracketApi) loadBracket(P.bracketApi);
      var ids = {}, pos = {}, runs = [];
      /* Cards show in order down the page. Neighbouring cards with the same layout share a block, so a wide
         card with a later order lands below the small cards. */
      cards.forEach(function (c, i) {
        ids[c.id] = uid(c.id); pos[c.id] = i + 1;
        var r = runs[runs.length - 1];
        if (r && r.layout === c.layout) r.cards.push(c); else runs.push({ layout: c.layout, cards: [c] });
      });
      var first = true;

      function cta(c, cls, soonCls, loc) {
        if (c.status !== "live" || !c.url) return '<span class="' + soonCls + '">Coming soon</span>';
        return '<a class="' + cls + '"' + ext(withUtm(c.url, c.id)) + ' data-gid="' + esc(c.id) + '" data-gpos="' + pos[c.id] + '" data-gloc="card"><span data-r="cta">' + esc(c.ctaLabel) + "</span></a>";
      }
      function img(c, cls) {
        var lazy = first ? "" : ' loading="lazy"';
        first = false;
        return c.image
          ? '<img class="' + cls + '" src="' + esc(c.image) + '" alt="' + esc(c.alt) + '" width="780" height="300"' + lazy + ' style="object-position:' + esc(c.imagePos) + '">'
          : '<div class="' + cls + '" role="presentation"></div>';
      }
      function rowHtml(c) {
        return '<article class="hkgames__row' + (c.theme === "dark" ? " hkgames__row--dark" : "") + '" id="' + ids[c.id] + '" data-card="' + esc(c.id) + '">' + img(c, "hkgames__rimg") +
          '<div class="hkgames__rtext">' +
          (c.kicker ? '<p class="hkgames__kick">' + esc(c.kicker) + "</p>" : "") +
          (c.badge || c.badgeClosed ? '<p class="hkgames__badge" data-r="badge"><span class="hkgames__dot" aria-hidden="true"></span><span data-r="badge-text">' + esc(c.badge) + "</span></p>" : "") +
          '<h2 class="hkgames__h2">' + esc(c.title) + "</h2>" +
          (c.sponsor ? '<p class="hkgames__by">' + esc(c.sponsor) + "</p>" : "") +
          (c.prize ? '<p class="hkgames__prize">' + esc(c.prize) + "</p>" : "") +
          (c.body ? '<p class="hkgames__p">' + esc(c.body) + "</p>" : "") +
          (c.meta ? '<p class="hkgames__m" data-r="meta">' + esc(c.meta) + "</p>" : "") +
          cta(c, "hkgames__btn", "hkgames__soon") + "</div></article>";
      }
      function colHtml(c) {
        return '<article class="hkgames__col" id="' + ids[c.id] + '" data-card="' + esc(c.id) + '">' + img(c, "hkgames__cimg") +
          '<div class="hkgames__ctext">' +
          (c.kicker ? '<p class="hkgames__ck">' + esc(c.kicker) + "</p>" : "") +
          '<h3 class="hkgames__h3">' + esc(c.title) + "</h3>" +
          (c.body ? '<p class="hkgames__cp" data-r="body">' + esc(c.body) + "</p>" : "") +
          (c.meta ? '<p class="hkgames__cm" data-r="meta">' + esc(c.meta) + "</p>" : "") +
          cta(c, "hkgames__cbtn", "hkgames__csoon") + "</div></article>";
      }
      var hid = uid("more");
      function tileHtml(kind, label) {
        var c = cards.filter(function (x) { return x.kind === kind && x.status === "live"; })[0];
        return c ? '<a class="hkgames__tile" href="#' + ids[c.id] + '" data-tile="' + kind + '" data-gid="' + esc(c.id) + '" data-gpos="' + pos[c.id] + '" data-gloc="tile" hidden>' +
          '<span class="hkgames__tl" data-r="tl">' + esc(label) + '</span><span class="hkgames__tv" data-r="tv"></span><span class="hkgames__ts" data-r="ts"></span></a>' : "";
      }
      var tiles = tileHtml("grid", "Today's grid") + tileHtml("quiz", "Quiz closes in") + tileHtml("mvp", "MVP voting open") + tileHtml("bracket", "Pecking Order closes");
      el.innerHTML =
        '<div class="hkgames">' +
        '<header class="hkgames__head"><div class="hkgames__intro"><h2 class="hkgames__h1">' + esc(P.heading) + "</h2>" + (P.intro ? '<p class="hkgames__lead">' + esc(P.intro) + "</p>" : "") + "</div>" +
        (tiles ? '<section class="hkgames__now" aria-label="On now" hidden>' + tiles + "</section>" : "") + "</header>" +
        '<div class="hkgames__main">' +
        runs.map(function (r, n) {
          if (r.layout === "full") return '<div class="hkgames__rows">' + r.cards.map(rowHtml).join("") + "</div>";
          var head = n === runs.findIndex(function (x) { return x.layout === "column"; });
          return '<section class="hkgames__more"' + (head ? ' aria-labelledby="' + hid + '"' : "") + ">" +
            (head ? '<div class="hkgames__mh"><h2 class="hkgames__h2s" id="' + hid + '">' + esc(P.moreHeading) + "</h2>" + (P.moreSub ? '<p class="hkgames__sub">' + esc(P.moreSub) + "</p>" : "") + "</div>" : "") +
            '<div class="hkgames__cols">' + r.cards.map(colHtml).join("") + "</div></section>";
        }).join("") +
        "</div></div>";

      var root = el.firstChild, now = root.querySelector(".hkgames__now");
      root.addEventListener("click", function (e) {
        var a = e.target.closest ? e.target.closest("a[data-gid]") : null;
        if (a) gaGames({ card_id: a.getAttribute("data-gid"), position: +a.getAttribute("data-gpos"), location: a.getAttribute("data-gloc") });
      });
      function R(scope, name) { return scope ? scope.querySelector('[data-r="' + name + '"]') : null; }
      function cardEl(id) { return root.querySelector('[data-card="' + id + '"]'); }
      function cardOf(kind) { return cards.filter(function (x) { return x.kind === kind && x.status === "live"; })[0]; }
      function tile(kind) { return root.querySelector('[data-tile="' + kind + '"]'); }
      function setT(t, label, value, sub) {
        t.hidden = false;
        R(t, "tl").textContent = label; R(t, "tv").textContent = value; R(t, "ts").textContent = sub;
      }
      var shown = {};
      function once(k, key, fn) { if (shown[k] === key) return; shown[k] = key; fn(); }

      return {
        update: function (s) {
          var tg = tile("grid"), tq = tile("quiz"), tm = tile("mvp"), p, any;
          if (tg) once("grid", Math.floor(s.now / 60000), function () {
            p = parts(s.now);
            setT(tg, "Today's grid", U.dm(ymd(p.year, p.month, p.day)), cardOf("grid").title);
          });
          var mc = cardOf("mvp");
          if (mc) {
            /* Every game counts, home and away, exactly as in mvp-vote: the open vote, else the next tip-off. */
            var open = mvpOpen(s.now), g = open ? null : mvpNext(s.now), w = open || g;
            var opp = w ? w.opp : "", round = w && w.round ? "Round " + w.round : "";
            once("mvp", open ? "o" + open._open : g ? "n" + g._open : "x", function () {
              var vars = { round: round || "this round", game: opp ? "Hawks v " + opp : "" }, card = cardEl(mc.id), badge = R(card, "badge"), meta = R(card, "meta"), btn = R(card, "cta");
              var bt = open ? mc.badge : mc.badgeClosed;
              if (badge) { badge.hidden = !bt || (!open && !g); if (bt) R(badge, "badge-text").textContent = bt; }
              if (meta) { var mt = open ? mc.meta : mc.metaClosed; meta.hidden = !mt || !opp; meta.textContent = fill(mt || "", vars); }
              if (btn) btn.textContent = open || !mc.ctaLabelClosed ? mc.ctaLabel : mc.ctaLabelClosed;
              if (tm) {
                if (open) setT(tm, "MVP voting open", round || "Now", "Hawks v " + opp);
                else if (g) setT(tm, "Next MVP vote", U.dm(g.date), "Hawks v " + opp + ", opens at tip-off");
                else tm.hidden = true;
              }
            });
          }
          var qc = cardOf("quiz");
          if (qc) {
            var ok = quiz.status === "ok", left = ok && quiz.closes ? quiz.closes - s.now : 0, live = left > 0;
            once("quizcard", quiz.status, function () {
              var body = R(cardEl(qc.id), "body");
              if (!body) return;
              body.textContent = "";
              var st = D.createElement("strong");
              st.textContent = ok ? fill(qc.body, { title: quiz.title }) : (qc.bodyFallback || fill(qc.body, { title: "" }).trim());
              body.appendChild(st);
              if (ok && quiz.description) { body.appendChild(D.createElement("br")); body.appendChild(D.createTextNode(quiz.description)); }
            });
            if (tq) {
              if (live) {
                /* Closing date and time in Sydney, like the MVP tile. */
                var cp = parts(quiz.closes), cd = ymd(cp.year, cp.month, cp.day), ct = ("0" + cp.hour).slice(-2) + ":" + ("0" + cp.minute).slice(-2);
                once("quiztile", cd + ct + quiz.title, function () { setT(tq, "Quiz closes", U.dm(cd), quiz.title + ", " + U.time(ct)); });
              } else once("quiztile", "off" + quiz.status, function () { tq.hidden = true; });
            }
          }
          var bc = cardOf("bracket");
          if (bc) {
            /* Open now: the featured bracket has opened and not yet closed, with a close time to show. */
            var bopen = bracket.status === "ok" && bracket.closes > s.now && (!bracket.opens || bracket.opens <= s.now);
            var bcp = bopen ? parts(bracket.closes) : null, bcd = bcp ? ymd(bcp.year, bcp.month, bcp.day) : "", bct = bcp ? ("0" + bcp.hour).slice(-2) + ":" + ("0" + bcp.minute).slice(-2) : "";
            once("bracketcard", bopen ? "o" + bracket.closes + bracket.title : "x", function () {
              var m = R(cardEl(bc.id), "meta");
              if (!m) return;
              m.textContent = bopen && bc.metaLive ? fill(bc.metaLive, { title: bracket.title, closes: U.longDate(bcd) + ", " + U.time(bct) }) : bc.meta;
              m.hidden = !m.textContent;
            });
            var tb = tile("bracket");
            if (tb) {
              if (bopen) once("brackettile", bcd + bct + bracket.title, function () { setT(tb, "Pecking Order closes", U.dm(bcd), bracket.title + ", " + U.time(bct)); });
              else once("brackettile", "off" + bracket.status + (bracket.closes > s.now), function () { tb.hidden = true; });
            }
          }
          any = [].some.call(root.querySelectorAll(".hkgames__tile"), function (t) { return !t.hidden; });
          if (now) now.hidden = !any;
        }
      };
    }
  };

  /* ---------------- hoopsfest (.hkhf) ----------------
     The Hawks page for HoopsFest Perth (13 to 17 January 2027). Wears HoopsFest's own look (editor's
     approval, 28 October 2026): their colours, Druk and rounded buttons. This is a deliberate exception
     to the Hawks square-corner, no-gradient rules for this module only. Our one game is the schedule;
     everything else links back to hoopsfest.com.au in a new tab. All copy, links and pictures are in
     data.js hoopsfest. The Hawks red appears only on the black game card, never against the HoopsFest pinks. */
  var HF_FONT = "https://cdn.prod.website-files.com/6865a6be917786294d61fa36/6865a6be917786294d61fad5_Druk-HeavyItalic.otf";
  function perthParts(ms) {
    var o = {}, f = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Perth", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
    f.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = +p.value; });
    if (o.hour === 24) o.hour = 0;
    return o;
  }

  M.hoopsfest = {
    css: [
      "@font-face{font-family:'HFDruk';src:url('" + HF_FONT + "') format('opentype');font-weight:900;font-style:italic;font-display:swap;}",
      ".hkhf{box-sizing:border-box;display:block;width:100%;max-width:870px;margin:0 auto;background:#000;color:#D8D8D8;border-radius:20px;overflow:hidden;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;text-align:left;}",
      ".hkhf *,.hkhf *::before,.hkhf *::after{box-sizing:border-box;}",
      ".hkhf[hidden],.hkhf [hidden]{display:none !important;}",
      ".hkhf a:focus-visible{outline:2px solid #fff;outline-offset:2px;}",
      ".hkhf .hkhf__sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}",
      ".hkhf .hkhf__disp{font-family:'HFDruk','Anton',Impact,sans-serif;font-weight:900;font-style:italic;text-transform:uppercase;letter-spacing:0;}",
      /* hero */
      ".hkhf .hkhf__hero{position:relative;isolation:isolate;overflow:hidden;background-color:#1a0030;background-size:cover;background-position:center;padding:40px 20px 44px;min-height:clamp(440px,64cqw,560px);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;text-align:center;}",
      ".hkhf .hkhf__hero--players{padding-bottom:clamp(250px,64cqw,44px);}",
      ".hkhf .hkhf__hero--players .hkhf__body{padding-bottom:0;}",
      ".hkhf .hkhf__pl{position:absolute;bottom:0;z-index:-1;display:block;width:calc(36cqw * var(--s,1));max-width:calc(330px * var(--s,1));height:auto;margin:0;border:0;}",
      ".hkhf .hkhf__pl--l{left:-9cqw;}",
      ".hkhf .hkhf__pl--r{right:-5cqw;}",
      ".hkhf .hkhf__body{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:14px;width:100%;max-width:560px;}",
      ".hkhf .hkhf__dates{margin:0;padding:0;font-size:14px;font-weight:700;line-height:1.4;color:#fff;}",
      ".hkhf .hkhf__h1{margin:0;padding:0;font-size:clamp(52px,14.5cqw,124px);line-height:.95;color:#fff;}",
      ".hkhf .hkhf__tag{margin:0;padding:0;font-size:clamp(24px,4.4cqw,36px);line-height:1.1;letter-spacing:.01em;color:#fff;}",
      ".hkhf .hkhf__vs{display:inline-flex;align-items:center;gap:10px;margin:4px 0 0;padding:6px 18px 6px 8px;border-radius:999px;background:#000;color:#fff;font-size:14px;font-weight:700;line-height:1.3;text-align:left;}",
      ".hkhf .hkhf__vs img{display:block;width:28px;height:auto;margin:0;border:0;}",
      ".hkhf .hkhf__partners{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px 22px;margin:6px 0 0;padding:0;list-style:none;}",
      ".hkhf .hkhf__partners li{margin:0;padding:0;}",
      ".hkhf .hkhf__partners a{display:block;}",
      ".hkhf .hkhf__partners img{display:block;height:34px;width:auto;max-width:110px;object-fit:contain;margin:0;border:0;}",
      /* buttons */
      ".hkhf .hkhf__btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin:0;padding:6px 28px;border:2px solid #1CEDFA;border-radius:999px;background:#1CEDFA;color:#2B388C;font-family:'HFDruk','Anton',Impact,sans-serif;font-weight:900;font-style:italic;font-size:22px;line-height:1.15;letter-spacing:.01em;text-transform:uppercase;text-align:center;text-decoration:none;transition:background-color 120ms cubic-bezier(.22,1,.36,1),color 120ms cubic-bezier(.22,1,.36,1),transform 120ms cubic-bezier(.22,1,.36,1);}",
      ".hkhf .hkhf__btn:link,.hkhf .hkhf__btn:visited{color:#2B388C;text-decoration:none;}",
      ".hkhf .hkhf__btn:hover{background:#fff;border-color:#fff;color:#000;}",
      ".hkhf .hkhf__btn:active{transform:scale(.98);}",
      ".hkhf .hkhf__btn--o{background:transparent;border-color:#fff;}",
      ".hkhf .hkhf__btn--o:link,.hkhf .hkhf__btn--o:visited{color:#fff;}",
      ".hkhf .hkhf__btn--o:hover{background:#fff;border-color:#fff;color:#000;}",
      /* sections */
      ".hkhf .hkhf__sec{padding:48px clamp(16px,5cqw,40px) 0;}",
      ".hkhf .hkhf__sec:last-child{padding-bottom:48px;}",
      ".hkhf .hkhf__h2{margin:0 0 18px;padding:0;font-size:clamp(36px,8cqw,56px);line-height:1;color:#fff;background:linear-gradient(90deg,#1CEDFA,#E8008A);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;}",
      ".hkhf .hkhf__sub{margin:0 0 6px;padding:0;font-size:14px;font-weight:700;line-height:1.4;color:#1CEDFA;}",
      ".hkhf .hkhf__lead{margin:0 0 28px;max-width:640px;font-size:16px;line-height:1.6;color:#D8D8D8;}",
      ".hkhf .hkhf__grid{display:grid;gap:16px;margin:0;padding:0;list-style:none;}",
      ".hkhf .hkhf__grid li{margin:0;padding:0;display:flex;}",
      ".hkhf .hkhf__grid--2{grid-template-columns:1fr 1fr;}",
      ".hkhf .hkhf__grid--3{grid-template-columns:1fr 1fr 1fr;}",
      /* cards: picture on top, text below, the whole card is one link */
      ".hkhf .hkhf__card{display:flex;flex-direction:column;flex:1 1 auto;min-width:0;border-radius:16px;overflow:hidden;background:#131313;border:1px solid rgba(255,255,255,.18);color:#D8D8D8;text-decoration:none;transition:border-color 120ms cubic-bezier(.22,1,.36,1),transform 120ms cubic-bezier(.22,1,.36,1);}",
      ".hkhf .hkhf__card:link,.hkhf .hkhf__card:visited{color:#D8D8D8;text-decoration:none;}",
      ".hkhf .hkhf__card:hover{border-color:#1CEDFA;}",
      ".hkhf .hkhf__card:active{transform:scale(.98);}",
      ".hkhf .hkhf__img{display:block;width:100%;aspect-ratio:16/10;height:auto;object-fit:cover;margin:0;border:0;background:#131313;}",
      ".hkhf .hkhf__ct{display:flex;flex-direction:column;gap:6px;flex:1 1 auto;padding:16px 18px 20px;}",
      ".hkhf .hkhf__h3{margin:0;padding:0;font-size:30px;line-height:1.05;letter-spacing:.01em;color:#fff;}",
      ".hkhf .hkhf__cp{margin:0;font-size:14px;line-height:1.5;color:#D8D8D8;}",
      ".hkhf .hkhf__go{margin:auto 0 0;padding-top:8px;font-size:14px;font-weight:700;line-height:1.3;color:#1CEDFA;text-decoration:underline;text-underline-offset:3px;}",
      /* ticket cards: text laid over the bottom of the picture */
      ".hkhf .hkhf__card--t{position:relative;min-height:300px;justify-content:flex-end;border:0;background:#131313 center/cover no-repeat;}",
      ".hkhf .hkhf__card--t::before{content:'';position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.1) 30%,rgba(0,0,0,.88));}",
      ".hkhf .hkhf__card--t .hkhf__ct{position:relative;flex:0 0 auto;padding-top:0;}",
      ".hkhf .hkhf__card--t .hkhf__go{margin-top:0;}",
      ".hkhf .hkhf__card--t:hover{box-shadow:inset 0 0 0 2px #1CEDFA;}",
      /* our game */
      ".hkhf .hkhf__game{background:#131313;border:1px solid rgba(255,255,255,.18);border-top:6px solid #FF0013;border-radius:16px;padding:28px clamp(16px,4cqw,32px);display:flex;flex-direction:column;gap:20px;}",
      ".hkhf .hkhf__teams{display:flex;align-items:center;justify-content:center;gap:clamp(12px,3cqw,28px);}",
      ".hkhf .hkhf__team{display:flex;flex-direction:column;align-items:center;gap:8px;flex:1 1 0;min-width:0;text-align:center;font-size:30px;line-height:1.05;letter-spacing:.01em;color:#fff;}",
      ".hkhf .hkhf__team img{display:block;width:auto;height:92px;max-width:100%;object-fit:contain;margin:0;border:0;}",
      ".hkhf .hkhf__v{flex:none;font-size:40px;line-height:1;color:#fff;}",
      ".hkhf .hkhf__facts{display:flex;flex-direction:column;align-items:center;gap:2px;margin:0;padding:0;text-align:center;}",
      ".hkhf .hkhf__fd{margin:0;font-size:32px;line-height:1.1;letter-spacing:.01em;color:#fff;}",
      ".hkhf .hkhf__ft{margin:0;font-size:15px;line-height:1.5;color:#D8D8D8;}",
      ".hkhf .hkhf__left{margin:6px 0 0;font-size:14px;font-weight:700;line-height:1.4;color:#1CEDFA;}",
      ".hkhf .hkhf__row{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin:0;}",
      ".hkhf .hkhf__row--c{margin-top:20px;}",
      /* visit perth */
      ".hkhf .hkhf__perth{position:relative;isolation:isolate;overflow:hidden;border-radius:16px;background:#2B1B5A center/cover no-repeat;padding:48px clamp(20px,5cqw,40px);display:flex;flex-direction:column;align-items:flex-start;gap:14px;}",
      ".hkhf .hkhf__perth::before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(0,0,0,.86),rgba(43,56,140,.55));}",
      ".hkhf .hkhf__perth .hkhf__h2s{margin:0;padding:0;max-width:520px;font-size:clamp(34px,7cqw,52px);line-height:1;color:#fff;}",
      "@container (max-width:700px){",
      ".hkhf .hkhf__grid--3{grid-template-columns:1fr;}",
      ".hkhf .hkhf__card--t{min-height:240px;}",
      ".hkhf .hkhf__hero{padding:32px 16px 36px;}",
      ".hkhf .hkhf__hero--players{padding-bottom:88cqw;}",
      ".hkhf .hkhf__partners{order:2;margin:2px 0 4px;}",
      ".hkhf .hkhf__vs{order:3;}",
      ".hkhf .hkhf__body .hkhf__btn{order:4;}",
      ".hkhf .hkhf__pl{width:calc(50cqw * min(var(--s,1), 1.3));}",
      ".hkhf .hkhf__pl--l{left:-2cqw;}",
      ".hkhf .hkhf__pl--r{right:-2cqw;}",
      "}",
      "@container (max-width:560px){",
      ".hkhf .hkhf__grid--2{grid-template-columns:1fr;}",
      ".hkhf .hkhf__row .hkhf__btn,.hkhf .hkhf__body .hkhf__btn,.hkhf .hkhf__perth .hkhf__btn{width:100%;}",
      ".hkhf .hkhf__perth .hkhf__btn{width:100%;}",
      ".hkhf .hkhf__team{font-size:24px;}",
      ".hkhf .hkhf__fd{font-size:28px;}",
      ".hkhf .hkhf__btn{font-size:21px;}",
      ".hkhf .hkhf__team img{height:72px;}",
      ".hkhf .hkhf__perth{padding:36px 20px;}",
      "}",
      "@media (prefers-reduced-motion:reduce){",
      ".hkhf .hkhf__btn,.hkhf .hkhf__card{transition-duration:1ms !important;}",
      ".hkhf .hkhf__btn:active,.hkhf .hkhf__card:active{transform:none;}",
      "}"
    ].join("\n"),

    render: function (el, ctx) {
      var h = ctx.data.hoopsfest;
      if (!h) throw new Error("data.js has no hoopsfest section");
      var NEW = '<span class="hkhf__sr"> (opens in a new tab)</span>';
      var pid = uid("hf"), gm = h.game, first = true;
      function a(url, cls, inner, label) { return "<a" + (cls ? ' class="' + cls + '"' : "") + ext(url) + (label ? ' aria-label="' + esc(label) + '"' : "") + ">" + inner + NEW + "</a>"; }
      function img(src, alt, cls, w, hgt, eager) { return src ? '<img' + (cls ? ' class="' + cls + '"' : "") + ' src="' + esc(src) + '" alt="' + esc(alt) + '" width="' + w + '" height="' + hgt + '"' + (eager ? "" : ' loading="lazy"') + ">" : ""; }
      function card(c) {
        return "<li>" + a(c.url, "hkhf__card", img(c.image, c.alt, "hkhf__img", 800, 500) +
          '<span class="hkhf__ct"><span class="hkhf__h3 hkhf__disp" role="heading" aria-level="3">' + esc(c.title) + "</span>" + (c.body ? '<span class="hkhf__cp">' + esc(c.body) + "</span>" : "") + (c.label ? '<span class="hkhf__go">' + esc(c.label) + "</span>" : "") + "</span>") + "</li>";
      }
      function ticketCard(c) {
        return "<li>" + '<a class="hkhf__card hkhf__card--t"' + ext(c.url) + (c.image ? ' style="background-image:url(\'' + esc(c.image) + "')\"" : "") + ">" +
          '<span class="hkhf__ct"><span class="hkhf__h3 hkhf__disp" role="heading" aria-level="3">' + esc(c.title) + '</span><span class="hkhf__cp">' + esc(c.body) + '</span><span class="hkhf__go">' + esc(c.label) + "</span></span>" +
          (c.image ? '<span class="hkhf__sr">' + esc(c.alt) + "</span>" : "") + NEW + "</a></li>";
      }
      var perthTime = "", sydTime = "", perthDate = "";
      if (gm) {
        var pp = perthParts(gm._tip), pt = ("0" + pp.hour).slice(-2) + ":" + ("0" + pp.minute).slice(-2);
        perthDate = ymd(pp.year, pp.month, pp.day); perthTime = U.time(pt); sydTime = U.time(gm.tip);
      }
      var vs = gm ? "Hawks v " + gm.opp + ", " + U.longDate(perthDate) : "";

      var players = h.players.slice(0, 2).map(function (p, i) { return img(p.src, p.alt, "hkhf__pl " + (i ? "hkhf__pl--r" : "hkhf__pl--l"), 720, 1000, true).replace("<img ", p.scale !== 1 ? '<img style="--s:' + p.scale + '" ' : "<img "); }).join("");
      var html = '<div class="hkhf">' +
        '<section class="hkhf__hero' + (players ? " hkhf__hero--players" : "") + '"' + (h.background ? ' style="background-image:url(\'' + esc(h.background) + "')\"" : "") + ">" + players +
        '<div class="hkhf__body">' + (h.dates ? '<p class="hkhf__dates">' + esc(h.dates) + "</p>" : "") +
        '<h2 class="hkhf__h1 hkhf__disp">' + esc(h.heading) + "</h2>" + (h.tagline ? '<p class="hkhf__tag hkhf__disp">' + esc(h.tagline) + "</p>" : "") +
        (gm ? '<p class="hkhf__vs">' + img(gm.hawksLogo, "", "", 1086, 1067, true) + "<span>" + esc(vs) + "</span></p>" : "") +
        (gm && gm.tickets ? a(gm.tickets, "hkhf__btn", "Get Hawks tickets", "Get Hawks tickets: " + vs) : "") +
        (h.partners.length ? '<ul class="hkhf__partners" aria-label="HoopsFest partners">' + h.partners.map(function (p) { return "<li>" + a(p.url, "", img(p.logo, p.name, "", 220, 68, true)) + "</li>"; }).join("") + "</ul>" : "") +
        "</div></section>";
      if (h.aboutHeading || h.about.length) html += '<section class="hkhf__sec" aria-labelledby="' + pid + '-about"><h2 class="hkhf__h2 hkhf__disp" id="' + pid + '-about">' + esc(h.aboutHeading) + "</h2>" +
        (h.aboutBody ? '<p class="hkhf__lead">' + esc(h.aboutBody) + "</p>" : "") + (h.about.length ? '<ul class="hkhf__grid hkhf__grid--2">' + h.about.map(card).join("") + "</ul>" : "") + "</section>";
      if (gm) html += '<section class="hkhf__sec" aria-labelledby="' + pid + '-sched"><h2 class="hkhf__h2 hkhf__disp" id="' + pid + '-sched">' + esc(h.scheduleHeading) + "</h2>" +
        '<div class="hkhf__game"><div class="hkhf__teams"><div class="hkhf__team">' + img(gm.hawksLogo, "", "", 1086, 1067) + '<span class="hkhf__disp">Illawarra Hawks</span></div><span class="hkhf__v hkhf__disp" aria-hidden="true">v</span>' +
        '<div class="hkhf__team">' + img(gm.oppLogo, "", "", 3746, 2964) + '<span class="hkhf__disp">' + esc(gm.opp) + "</span></div></div>" +
        '<div class="hkhf__facts"><p class="hkhf__fd hkhf__disp">' + esc(U.longDate(perthDate)) + '</p><p class="hkhf__ft">' + esc(perthTime) + " Perth time (" + esc(sydTime) + ' Sydney time)</p><p class="hkhf__ft">' + esc(gm.venue) + '</p><p class="hkhf__left" data-r="left" aria-live="off" hidden></p></div>' +
        ((gm.tickets || gm.box) ? '<div class="hkhf__row">' + (gm.tickets ? a(gm.tickets, "hkhf__btn", "Buy tickets", "Buy tickets: " + vs) : "") + (gm.box ? a(gm.box, "hkhf__btn hkhf__btn--o", "Get a corporate box", "Get a corporate box: " + vs) : "") + "</div>" : "") + "</div>" +
        (h.schedule ? '<div class="hkhf__row hkhf__row--c">' + a(h.schedule, "hkhf__btn hkhf__btn--o", esc(h.scheduleLabel || "View the full schedule")) + "</div>" : "") + "</section>";
      if (h.tickets.length) html += '<section class="hkhf__sec" aria-labelledby="' + pid + '-tix"><h2 class="hkhf__h2 hkhf__disp" id="' + pid + '-tix">' + esc(h.ticketsHeading) + '</h2><ul class="hkhf__grid hkhf__grid--3">' + h.tickets.map(ticketCard).join("") + "</ul></section>";
      if (h.perth) html += '<section class="hkhf__sec" aria-labelledby="' + pid + '-perth"><div class="hkhf__perth"' + (h.perth.image ? ' style="background-image:url(\'' + esc(h.perth.image) + "')\"" : "") + ">" +
        (h.perth.label ? '<p class="hkhf__sub">' + esc(h.perth.label) + "</p>" : "") + '<h2 class="hkhf__h2s hkhf__disp" id="' + pid + '-perth">' + esc(h.perth.heading) + "</h2>" + a(h.perth.url, "hkhf__btn", esc(h.perth.button)) + "</div></section>";
      if (h.travel.length) html += '<section class="hkhf__sec" aria-labelledby="' + pid + '-trip">' + (h.travelLabel ? '<p class="hkhf__sub">' + esc(h.travelLabel) + "</p>" : "") +
        '<h2 class="hkhf__h2 hkhf__disp" id="' + pid + '-trip">' + esc(h.travelHeading) + '</h2><ul class="hkhf__grid hkhf__grid--3">' + h.travel.map(card).join("") + "</ul>" +
        (h.travelUrl ? '<div class="hkhf__row hkhf__row--c">' + a(h.travelUrl, "hkhf__btn", esc(h.travelButton || "View all travel packages")) + "</div>" : "") + "</section>";
      el.innerHTML = html + "</div>";

      var left = el.querySelector('[data-r="left"]'), shown = "";
      return {
        update: function (s) {
          if (!gm || !left) return;
          var ms = gm._tip - s.now, t;
          if (s.now >= gm._end) t = "";
          else if (ms <= 0) t = "Game on";
          else if (ms >= 2 * 86400000) t = Math.floor(ms / 86400000) + " days to go";
          else if (ms >= 86400000) {
            /* 24 to 48 hours out: "Tomorrow" when the game is on tomorrow's date in Sydney, else "2 days to go" (a Friday evening for a Sunday game). */
            var np = parts(s.now), gp = gm.date.split("-").map(Number);
            t = Date.UTC(gp[0], gp[1] - 1, gp[2]) - Date.UTC(np.year, np.month - 1, np.day) <= 86400000 ? "Tomorrow" : "2 days to go";
          }
          else t = "Tip-off in " + Math.floor(ms / 3600000) + " hr " + Math.floor((ms % 3600000) / 60000) + " min";
          if (t === shown) return;
          shown = t; left.textContent = t; left.hidden = !t;
        }
      };
    }
  };

  /* ---------------- gallery (.hkgal) ----------------
     A grid of pictures that open in a full screen viewer (previous, next, close, counter, caption;
     arrow keys, Esc and swipe work). data-gallery="name" picks the gallery in data.js galleries, so a new
     batch of photos is a data edit and a new placeholder, not new code. One viewer is shared by every gallery
     on the page. Light and transparent, like offer. */
  var galBox = null;
  function galleryBox() {
    if (galBox) return galBox;
    var d = D.createElement("dialog"), items = [], cur = 0, opener = null, after = null, prevOverflow = "", sx = null;
    d.className = "hkgal-lb";
    d.innerHTML = '<div class="hkgal-lb__top"><span class="hkgal-lb__count" aria-live="polite"></span>' +
      '<button type="button" class="hkgal-lb__btn hkgal-lb__x" aria-label="Close gallery"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>' +
      '<div class="hkgal-lb__stage"><img class="hkgal-lb__img" alt="" decoding="async"></div>' +
      '<button type="button" class="hkgal-lb__btn hkgal-lb__nav hkgal-lb__prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 4l-8 8 8 8"/></svg></button>' +
      '<button type="button" class="hkgal-lb__btn hkgal-lb__nav hkgal-lb__next" aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 4l8 8-8 8"/></svg></button>' +
      '<div class="hkgal-lb__cap"><span class="hkgal-lb__e"></span><span class="hkgal-lb__t"></span><span class="hkgal-lb__text"></span></div>';
    var img = d.querySelector(".hkgal-lb__img"), cnt = d.querySelector(".hkgal-lb__count"), ce = d.querySelector(".hkgal-lb__e"), ct = d.querySelector(".hkgal-lb__t"), tx = d.querySelector(".hkgal-lb__text"),
      stage = d.querySelector(".hkgal-lb__stage"), navs = d.querySelectorAll(".hkgal-lb__nav");
    function big(it) { return it.full || it.src; }
    function show(n) {
      cur = (n + items.length) % items.length;
      var it = items[cur];
      img.src = big(it); img.alt = it.alt;
      ce.textContent = it.eyebrow; ct.textContent = it.title;
      ce.hidden = !it.eyebrow; ct.hidden = !it.title;
      tx.textContent = it.caption; tx.hidden = !it.caption;
      cnt.textContent = items.length > 1 ? (cur + 1) + " / " + items.length : "";
      if (items.length > 1) [cur + 1, cur - 1].forEach(function (j) { new Image().src = big(items[(j + items.length) % items.length]); });
    }
    function step(by) { if (items.length > 1) show(cur + by); }
    d.querySelector(".hkgal-lb__x").addEventListener("click", function () { d.close(); });
    d.querySelector(".hkgal-lb__prev").addEventListener("click", function () { step(-1); });
    d.querySelector(".hkgal-lb__next").addEventListener("click", function () { step(1); });
    d.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") step(-1); else if (e.key === "ArrowRight") step(1); });
    d.addEventListener("click", function (e) { if (e.target === d || e.target === stage) d.close(); });
    stage.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    });
    d.addEventListener("close", function () {
      D.documentElement.style.overflow = prevOverflow;
      img.removeAttribute("src");
      if (after) after(cur);
      if (opener && opener.focus) opener.focus();
    });
    D.body.appendChild(d);
    galBox = {
      open: function (list, i, label, accent, from, onClose) {
        if (typeof d.showModal !== "function") { W.open(big(list[i]), "_blank", "noopener"); return; }
        items = list; opener = from; after = onClose || null;
        d.setAttribute("aria-label", label); d.setAttribute("data-accent", accent);
        for (var k = 0; k < navs.length; k++) navs[k].hidden = list.length < 2;
        show(i);
        prevOverflow = D.documentElement.style.overflow;
        D.documentElement.style.overflow = "hidden";
        d.showModal();
      }
    };
    return galBox;
  }

  M["gallery"] = {
    css: [
      ".hkgal{--r:#FF0013;--k:#000;--w:#FFF;--g:#373737;--e:cubic-bezier(0.22,1,0.36,1);--a:var(--r);box-sizing:border-box;display:block;background:transparent;color:var(--k);margin:0;padding:40px 0 48px;border-top:6px solid var(--k);text-align:left;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;}",
      ".hkgal[data-accent=\"teal\"]{--a:#4FC3BE;}",
      ".hkgal[data-accent=\"yellow\"]{--a:#FFCD00;}",
      ".hkgal *,.hkgal *::before,.hkgal *::after{box-sizing:border-box;}",
      ".hkgal[hidden],.hkgal [hidden]{display:none !important;}",
      ".hkgal .hkgal__hd{margin:0 0 24px;padding:0;}",
      ".hkgal .hkgal__over{font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:clamp(22px,4cqw,30px);line-height:1;letter-spacing:0.01em;text-transform:uppercase;color:var(--r);margin:0 0 10px;padding:0;}",
      ".hkgal .hkgal__h{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:0.95;letter-spacing:0.01em;font-size:clamp(15px,3cqw,24px);color:var(--k);margin:0;padding:0;}",
      ".hkgal .hkgal__intro{font-size:17px;line-height:1.55;color:var(--g);margin:14px 0 0;padding:0;max-width:60ch;}",
      ".hkgal .hkgal__grid{list-style:none;display:grid;grid-template-columns:1fr;gap:24px;margin:0;padding:4px;}",
      ".hkgal .hkgal__li{margin:0;padding:0;list-style:none;}",
      ".hkgal .hkgal__thumb{position:relative;display:block;width:100%;margin:0;padding:0;border:0;border-radius:0;background:var(--k);color:var(--w);font:inherit;line-height:0;text-align:left;cursor:zoom-in;overflow:hidden;outline:3px solid transparent;outline-offset:0;transition:outline-color 120ms var(--e),outline-offset 120ms var(--e),transform 100ms var(--e);}",
      ".hkgal .hkgal__thumb:hover{outline-color:var(--a);outline-offset:4px;}",
      ".hkgal .hkgal__thumb:active{transform:scale(0.98);}",
      ".hkgal .hkgal__thumb:focus-visible{outline:2px solid var(--k);outline-offset:2px;}",
      ".hkgal .hkgal__img{display:block;width:100%;height:auto;max-width:100%;margin:0;padding:0;border:0;border-radius:0;object-fit:cover;aspect-ratio:var(--ar,4 / 5);transition:transform 120ms var(--e);}",
      ".hkgal[data-ratio=\"auto\"] .hkgal__grid{align-items:start;}",
      ".hkgal .hkgal__thumb:hover .hkgal__img{transform:scale(1.03);}",
      ".hkgal .hkgal__img.hkgal__img--wait{opacity:0;}",
      ".hkgal .hkgal__slider{margin:0;padding:4px;}",
      ".hkgal .hkgal__frame{position:relative;margin:0;padding:0;}",
      ".hkgal .hkgal__capwrap{display:block;margin:0;padding:0;}",
      ".hkgal .hkgal__nav{position:absolute;z-index:2;top:50%;margin:-22px 0 0;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:0;background:rgba(0,0,0,0.75);color:var(--w);cursor:pointer;transition:background-color 120ms var(--e),transform 100ms var(--e);}",
      ".hkgal .hkgal__nav:hover{background:var(--r);}",
      ".hkgal .hkgal__nav:active{transform:scale(0.98);}",
      ".hkgal .hkgal__nav:focus-visible{outline:2px solid var(--w);outline-offset:2px;}",
      ".hkgal .hkgal__nav svg{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.25;stroke-linecap:square;}",
      ".hkgal .hkgal__prev{left:12px;}",
      ".hkgal .hkgal__next{right:12px;}",
      ".hkgal .hkgal__zoom{position:absolute;z-index:1;top:12px;right:12px;display:flex;align-items:center;gap:8px;margin:0;padding:8px 10px;background:rgba(0,0,0,0.75);color:var(--w);font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:11px;line-height:1;letter-spacing:0.12em;text-transform:uppercase;pointer-events:none;transition:background-color 120ms var(--e);}",
      ".hkgal .hkgal__zoom svg{display:block;flex:none;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.25;stroke-linecap:square;}",
      ".hkgal .hkgal__thumb:hover .hkgal__zoom,.hkgal .hkgal__thumb:focus-visible .hkgal__zoom{background:var(--r);}",
      ".hkgal .hkgal__meta{margin:0;padding:0;}",
      ".hkgal .hkgal__text{margin:14px 0 0;padding:0;min-height:3.1em;font-family:'Poppins',Arial,sans-serif;font-weight:400;font-size:16px;line-height:1.55;color:var(--g);max-width:70ch;}",
      ".hkgal .hkgal__text[hidden]{display:block !important;visibility:hidden;}",
      ".hkgal .hkgal__cap--row{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:54px;}",
      ".hkgal .hkgal__capl{display:block;margin:0;padding:0;min-width:0;}",
      ".hkgal .hkgal__count{display:block;flex:none;margin:0 0 0 auto;padding:0;font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:12px;line-height:1;letter-spacing:0.16em;font-variant-numeric:tabular-nums;color:var(--w);}",
      ".hkgal .hkgal__sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;}",
      ".hkgal .hkgal__cap{position:absolute;left:0;right:0;bottom:0;display:block;margin:0;padding:12px 16px 14px;background:var(--k);color:var(--w);line-height:1.1;}",
      ".hkgal .hkgal__e{display:block;margin:0;padding:0;font-family:'Poppins',Arial,sans-serif;font-weight:700;font-size:11px;line-height:1.2;letter-spacing:0.16em;text-transform:uppercase;color:var(--w);}",
      ".hkgal .hkgal__t{display:block;margin:6px 0 0;padding:0;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:clamp(20px,4cqw,26px);line-height:1;letter-spacing:0.01em;text-transform:uppercase;color:var(--w);}",
      ".hkgal .hkgal__e[hidden] + .hkgal__t{margin-top:0;}",
      "@container (min-width:520px){.hkgal .hkgal__grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:28px;}}",
      "@container (min-width:760px){.hkgal[data-cols=\"3\"] .hkgal__grid{grid-template-columns:repeat(3,minmax(0,1fr));}}",
      "@media (prefers-reduced-motion:reduce){.hkgal .hkgal__thumb,.hkgal .hkgal__img,.hkgal .hkgal__nav,.hkgal .hkgal__zoom{transition:none;}.hkgal .hkgal__nav:active{transform:none;}.hkgal .hkgal__thumb:hover .hkgal__img{transform:none;}.hkgal .hkgal__thumb:active{transform:none;}}",
      /* The viewer sits on the page body, outside the placeholder, so its rules start at .hkgal-lb. */
      ".hkgal-lb{--a:#FF0013;box-sizing:border-box;position:fixed;left:0;top:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#000;color:#FFF;font-family:'Poppins',Arial,Helvetica,sans-serif;overscroll-behavior:contain;}",
      ".hkgal-lb[data-accent=\"teal\"]{--a:#4FC3BE;}",
      ".hkgal-lb[data-accent=\"yellow\"]{--a:#FFCD00;}",
      ".hkgal-lb *,.hkgal-lb *::before,.hkgal-lb *::after{box-sizing:border-box;}",
      ".hkgal-lb[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto;}",
      ".hkgal-lb[hidden],.hkgal-lb [hidden]{display:none !important;}",
      ".hkgal-lb .hkgal-lb__top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0;padding:max(12px,env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) 8px max(16px,env(safe-area-inset-left,0px));}",
      ".hkgal-lb .hkgal-lb__count{font-weight:700;font-size:12px;line-height:1;letter-spacing:0.16em;font-variant-numeric:tabular-nums;color:#D8D8D8;}",
      ".hkgal-lb .hkgal-lb__stage{display:flex;align-items:center;justify-content:center;min-height:0;margin:0;padding:0 max(72px,env(safe-area-inset-right,0px)) 0 max(72px,env(safe-area-inset-left,0px));touch-action:pan-y;}",
      ".hkgal-lb .hkgal-lb__img{display:block;width:auto;height:auto;max-width:min(100%,1100px);max-height:100%;margin:0;padding:0;border:0;border-radius:0;object-fit:contain;outline:3px solid var(--a);}",
      ".hkgal-lb .hkgal-lb__cap{margin:0;padding:14px max(72px,env(safe-area-inset-right,0px)) max(18px,env(safe-area-inset-bottom,0px)) max(72px,env(safe-area-inset-left,0px));min-height:64px;text-align:center;}",
      ".hkgal-lb .hkgal-lb__e{display:block;margin:0;padding:0;font-weight:700;font-size:11px;line-height:1.2;letter-spacing:0.16em;text-transform:uppercase;color:var(--a);}",
      ".hkgal-lb .hkgal-lb__t{display:block;margin:6px 0 0;padding:0;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:clamp(20px,4vw,28px);line-height:1;letter-spacing:0.01em;text-transform:uppercase;color:#FFF;}",
      ".hkgal-lb .hkgal-lb__text{display:block;max-width:60ch;margin:10px auto 0;padding:0;font-weight:400;font-size:14px;line-height:1.5;color:#D8D8D8;}",
      ".hkgal-lb .hkgal-lb__btn{display:grid;place-items:center;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:0;background:rgba(255,255,255,0.12);color:#FFF;cursor:pointer;transition:background-color 120ms cubic-bezier(0.22,1,0.36,1),transform 100ms cubic-bezier(0.22,1,0.36,1);}",
      ".hkgal-lb .hkgal-lb__btn:hover{background:#FF0013;}",
      ".hkgal-lb .hkgal-lb__btn:active{transform:scale(0.98);}",
      ".hkgal-lb .hkgal-lb__btn:focus-visible{outline:2px solid #FFF;outline-offset:2px;}",
      ".hkgal-lb .hkgal-lb__btn svg{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.25;stroke-linecap:square;}",
      ".hkgal-lb .hkgal-lb__nav{position:absolute;top:50%;margin-top:-22px;}",
      ".hkgal-lb .hkgal-lb__prev{left:max(12px,env(safe-area-inset-left,0px));}",
      ".hkgal-lb .hkgal-lb__next{right:max(12px,env(safe-area-inset-right,0px));}",
      "@media (max-width:600px){",
      ".hkgal-lb .hkgal-lb__stage{padding:0 max(12px,env(safe-area-inset-right,0px)) 0 max(12px,env(safe-area-inset-left,0px));}",
      ".hkgal-lb .hkgal-lb__nav{top:auto;margin-top:0;bottom:max(12px,env(safe-area-inset-bottom,0px));}",
      "}",
      "@media (prefers-reduced-motion:reduce){.hkgal-lb .hkgal-lb__btn{transition:none;}.hkgal-lb .hkgal-lb__btn:active{transform:none;}}"
    ].join("\n"),

    render: function (el, ctx) {
      var key = el.getAttribute("data-gallery") || "", g = own(ctx.data.galleries, key);
      if (!g) throw new Error(key ? "data.js has no gallery called \"" + key + "\"" : "the placeholder needs data-gallery=\"name\"");
      var r = GAL_RATIO[g.ratio], hid = uid("gal"), hasHead = !!(g.heading || g.overline || g.intro), slider = g.layout === "slider";
      function capHtml(im, pos) {
        if (pos) return '<span class="hkgal__cap hkgal__cap--row"><span class="hkgal__capl">' + (im.eyebrow ? '<span class="hkgal__e">' + esc(im.eyebrow) + "</span>" : "") + (im.title ? '<span class="hkgal__t">' + esc(im.title) + "</span>" : "") + '</span><span class="hkgal__count" aria-hidden="true">' + pos + "</span></span>";
        return (im.eyebrow || im.title) ? '<span class="hkgal__cap">' + (im.eyebrow ? '<span class="hkgal__e">' + esc(im.eyebrow) + "</span>" : "") + (im.title ? '<span class="hkgal__t">' + esc(im.title) + "</span>" : "") + "</span>" : "";
      }
      var ZOOM = '<span class="hkgal__zoom" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>View larger</span></span>';
      function labelOf(im) { return ((im.eyebrow || im.title) ? (im.eyebrow + " " + im.title).trim() + ". " : "") + "View larger: " + im.alt; }
      function sizeAttrs(im) { return im.w ? ' width="' + im.w + '" height="' + im.h + '"' : r[1] ? ' width="' + r[1] + '" height="' + r[2] + '"' : ""; }
      var head = hasHead ? '<div class="hkgal__hd">' + (g.overline ? '<p class="hkgal__over">' + esc(g.overline) + "</p>" : "") +
        (g.heading ? '<h2 class="hkgal__h" id="' + hid + '">' + esc(g.heading) + "</h2>" : "") + (g.intro ? '<p class="hkgal__intro">' + esc(g.intro) + "</p>" : "") + "</div>" : "";
      var open = '<section class="hkgal" data-accent="' + g.accent + '" data-ratio="' + g.ratio + '" data-cols="' + g.columns + '" data-layout="' + g.layout + '" style="--ar:' + r[0] + '"' + (g.heading ? ' aria-labelledby="' + hid + '"' : ' aria-label="' + esc(g.label) + '"') + ">" + head;
      var ICON_L = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 4l-8 8 8 8"/></svg>', ICON_R = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 4l8 8-8 8"/></svg>';
      if (!slider) {
        el.innerHTML = open + '<ul class="hkgal__grid">' + g.images.map(function (im, i) {
          /* The picture inside each button is decorative (the button's label describes it), so alt is empty. */
          return '<li class="hkgal__li"><button type="button" class="hkgal__thumb" data-i="' + i + '" aria-haspopup="dialog" aria-label="' + esc(labelOf(im)) + '">' +
            '<img class="hkgal__img" src="' + esc(im.src) + '" alt=""' + (im.focus ? ' style="object-position:' + im.focus + '"' : "") + sizeAttrs(im) + ' loading="lazy" decoding="async">' + ZOOM + capHtml(im) + "</button></li>";
        }).join("") + "</ul></section>";
        [].forEach.call(el.querySelectorAll(".hkgal__thumb"), function (b) {
          b.addEventListener("click", function () { galleryBox().open(g.images, +b.getAttribute("data-i"), g.label, g.accent, b); });
        });
        return {};
      }
      /* Slider: one picture at a time in a fixed shape, previous and next beside it. Clicking it opens the viewer at that picture,
         shown whole in its own shape. Nothing moves by itself. */
      var n = g.images.length, cur = 0;
      el.innerHTML = open + '<div class="hkgal__slider" role="group" aria-roledescription="carousel" aria-label="' + esc(g.label) + '">' +
        '<div class="hkgal__frame"><button type="button" class="hkgal__thumb" aria-haspopup="dialog"><img class="hkgal__img" alt="" decoding="async">' + ZOOM + '<span class="hkgal__capwrap"></span></button>' +
        (n > 1 ? '<button type="button" class="hkgal__nav hkgal__prev" aria-label="Previous photo">' + ICON_L + '</button><button type="button" class="hkgal__nav hkgal__next" aria-label="Next photo">' + ICON_R + "</button>" : "") + "</div>" +
        '<div class="hkgal__meta" aria-live="polite"><p class="hkgal__text"></p>' + (n > 1 ? '<p class="hkgal__sr"></p>' : "") + "</div></div></section>";
      var thumb = el.querySelector(".hkgal__thumb"), pic = thumb.querySelector("img"), capw = thumb.querySelector(".hkgal__capwrap"), srn = el.querySelector(".hkgal__sr"), text = el.querySelector(".hkgal__text"), sx = null;
      function show(i) {
        cur = (i + n) % n;
        var im = g.images[cur];
        /* Large files take a moment: keep the frame black until the new picture is in, so the old one never sits under the new caption. */
        if (pic.getAttribute("src") !== im.src) { pic.classList.add("hkgal__img--wait"); pic.src = im.src; }
        pic.style.objectPosition = im.focus; pic.setAttribute("width", r[1]); pic.setAttribute("height", r[2]);
        thumb.setAttribute("aria-label", labelOf(im));
        capw.innerHTML = capHtml(im, n > 1 ? (cur + 1) + " / " + n : "");
        text.textContent = im.caption; text.hidden = !im.caption;
        if (srn) srn.textContent = "Photo " + (cur + 1) + " of " + n;
        if (n > 1) { var nx = new Image(); nx.src = g.images[(cur + 1) % n].src; }
      }
      function ready() { pic.classList.remove("hkgal__img--wait"); }
      pic.addEventListener("load", ready); pic.addEventListener("error", ready);
      show(0);
      thumb.addEventListener("click", function () { galleryBox().open(g.images, cur, g.label, g.accent, thumb, show); });
      if (n > 1) {
        el.querySelector(".hkgal__prev").addEventListener("click", function () { show(cur - 1); });
        el.querySelector(".hkgal__next").addEventListener("click", function () { show(cur + 1); });
        var box = el.querySelector(".hkgal__slider");
        box.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1); });
        thumb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
        thumb.addEventListener("touchend", function (e) {
          if (sx === null) return;
          var dx = e.changedTouches[0].clientX - sx; sx = null;
          if (Math.abs(dx) > 40) { show(cur + (dx < 0 ? 1 : -1)); e.preventDefault(); }
        });
      }
      return {};
    }
  };


  /* ---------------- holiday-run (.hhr) ----------------
     The Holiday Run: a 14-day calendar, the home games with ticket, bundle and Court Walk buttons,
     a bundle and Hollywood seats band, and a small strip for the next game after the run.
     Everything comes from data.js: holidayRun (copy, bundle, away game) and the games list (opponent,
     tip-off, tickets, Court Walk). Teal, 600px wide at most. Times follow Sydney:
     finished games fade, the next game is outlined with a days-to-go counter, the bundle disappears
     at holidayRun.bundle.hideAt, the away offer chip at that game's tip-off, and Court Walk buttons
     4 hours before their pre-game function, like everywhere else. A Game preview button shows on any
     game whose data.js preview link is filled in (the same field the game preview button uses). */
  M["holiday-run"] = {
    css: [
      ".hhr{--red:#ff0013;--dark-red:#bf0000;--black:#000;--grey:#373737;--white:#fff;--teal:#4FC3BE;--yellow:#ffcf00;--display:'Anton','Oswald','Impact','Arial Narrow',sans-serif;--body:'Poppins',system-ui,-apple-system,'Helvetica Neue',Arial,sans-serif;container-type:inline-size;max-width:870px;margin:0 auto;padding:24px;background:var(--teal);color:var(--black);font-family:var(--body);font-size:16px;line-height:1.3;-webkit-font-smoothing:antialiased}",
      ".hhr,.hhr *,.hhr *::before,.hhr *::after{box-sizing:border-box}",
      ".hhr :where(h2,p,ol,ul){margin:0;padding:0}",
      ".hhr :where(ol,ul){list-style:none}",
      ".hhr [hidden]{display:none!important}",
      ".hhr a{text-decoration:none}",
      ".hhr a:focus-visible{outline:3px solid var(--black);outline-offset:2px}",
      ".hhr-kicker{font-weight:700;font-size:13px;letter-spacing:.06em;text-transform:uppercase}",
      ".hhr-title{margin-top:6px;font-family:var(--display);font-weight:400;font-size:56px;line-height:.95;letter-spacing:-.01em;text-transform:uppercase}",
      ".hhr-count{display:inline-flex;align-items:center;gap:10px;margin-top:14px;padding:6px 14px;background:var(--black);color:var(--white)}",
      ".hhr-count b{font-family:var(--display);font-weight:400;font-size:28px;line-height:1}",
      ".hhr-count span{font-weight:700;font-size:13px;letter-spacing:.06em;text-transform:uppercase}",
      ".hhr-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-top:20px}",
      ".hhr-dow{padding-bottom:2px;text-align:center;font-weight:700;font-size:12px;letter-spacing:.06em;text-transform:uppercase}",
      ".hhr-day{position:relative;min-height:92px;padding:7px 7px 7px;display:flex;flex-direction:column;justify-content:space-between;background:rgba(255,255,255,.28)}",
      ".hhr-day b{display:block;font-family:var(--display);font-weight:400;font-size:26px;line-height:1}",
      ".hhr-day i{display:block;margin-top:2px;font-style:normal;font-weight:700;font-size:12px;line-height:1.2;letter-spacing:.06em}",
      ".hhr-day em{font-family:var(--display);font-style:normal;font-size:14px;line-height:1;letter-spacing:.01em;text-transform:uppercase;overflow-wrap:anywhere}",
      ".hhr-day--pad{background:none;min-height:0}",
      ".hhr-day--game{background:var(--white)}",
      ".hhr-day--away{background:var(--red);color:var(--white)}",
      ".hhr-day--nye{background:var(--yellow)}",
      ".hhr-day--a{padding-bottom:14px}",
      ".hhr-day--b{padding-top:14px}",
      ".hhr-day.is-past{opacity:.55}",
      ".hhr-day.is-past.has-win{opacity:1}",
      ".hhr-day.is-past.has-win>:not(.hhr-tick){opacity:.35}",
      ".hhr-day.is-next{box-shadow:inset 0 0 0 3px var(--black)}",
      ".hhr-day.is-today:not(.is-next){box-shadow:inset 0 0 0 3px var(--black)}",
      ".hhr-cta{margin-top:5px;padding:3px 4px;display:block;background:var(--white);color:var(--black);font-weight:700;font-size:12px;line-height:1.15;letter-spacing:.04em;text-transform:uppercase;text-align:center}",
      ".hhr-cta:hover{background:var(--black);color:var(--white)}",
      ".hhr-tab{position:absolute;left:50%;bottom:-10px;z-index:2;transform:translateX(-50%);padding:3px 9px;background:var(--black);color:var(--white);font-weight:700;font-size:12px;line-height:1.2;letter-spacing:.06em;text-transform:uppercase}",
      ".hhr-games{display:grid;gap:8px;margin-top:20px}",
      ".hhr-game{display:grid;grid-template-columns:84px minmax(0,1fr) 124px;background:var(--white)}",
      ".hhr-gdate{padding:10px;display:flex;flex-direction:column;justify-content:center;gap:2px;background:var(--black);color:var(--white)}",
      ".hhr-gdate span{font-weight:700;font-size:12px;letter-spacing:.06em;text-transform:uppercase}",
      ".hhr-gdate b{font-family:var(--display);font-weight:400;font-size:26px;line-height:1;white-space:nowrap}",
      ".hhr-game--nye .hhr-gdate{background:var(--yellow);color:var(--black)}",
      ".hhr-gmain{padding:12px 14px;display:flex;flex-direction:column;justify-content:center;gap:3px;min-width:0}",
      ".hhr-gtitle{font-family:var(--display);font-weight:400;font-size:22px;line-height:1.05;letter-spacing:.01em;text-transform:uppercase}",
      ".hhr-gsub{font-weight:700;font-size:13px;line-height:1.25;letter-spacing:.02em;text-transform:uppercase}",
      ".hhr-gnote{font-weight:700;font-size:12px;line-height:1.25;letter-spacing:.02em;text-transform:uppercase;color:var(--grey)}",
      ".hhr-gnote--soft{font-weight:400;font-size:13px;text-transform:none;letter-spacing:0}",
      ".hhr-gbtns{padding:8px 10px 8px 0;display:flex;flex-direction:column;justify-content:center;gap:5px}",
      ".hhr-b{min-height:34px;padding:0 8px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;line-height:1.1;letter-spacing:.04em;text-transform:uppercase;text-align:center}",
      ".hhr-b--tix{background:var(--black);color:var(--white)}",
      ".hhr-b--tix:hover{background:var(--grey)}",
      ".hhr-b--bun{background:var(--dark-red);color:var(--white)}",
      ".hhr-b--bun:hover{background:var(--black)}",
      ".hhr-b--cw{background:var(--teal);color:var(--black)}",
      ".hhr-b--cw:hover{background:var(--black);color:var(--white)}",
      ".hhr-b--prev{border:2px solid var(--black);color:var(--black)}",
      ".hhr-b--prev:hover{background:var(--black);color:var(--white)}",
      ".hhr-game{position:relative}",
      ".hhr-game.is-past{opacity:.6}",
      ".hhr-game.is-past.has-recap{opacity:1}",
      ".hhr-game.is-past .hhr-b:not(.hhr-b--rec){display:none}",
      ".hhr-game.is-past .hhr-gnote{display:none}",
      ".hhr-game.is-past:not(.has-recap) .hhr-gbtns{display:none}",
      ".hhr-b--sold{background:var(--white);border:2px solid var(--dark-red);color:var(--dark-red);cursor:default}",
      ".hhr-b--rec{background:#0b7a35;color:var(--white)}",
      ".hhr-b--rec:hover{background:var(--black)}",
      ".hhr-tick{position:absolute;z-index:3;display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;background:#12b64a;border:4px solid var(--white);color:var(--white);box-shadow:0 2px 8px rgba(0,0,0,.3);transition:transform 120ms cubic-bezier(0.22,1,0.36,1)}",
      ".hhr-tick:hover{transform:scale(1.08)}",
      ".hhr-tick svg{display:block;width:60%;height:60%}",
      ".hhr-game .hhr-tick{position:static;flex:none;width:48px;height:48px}",
      ".hhr-game.has-win{grid-template-columns:84px minmax(0,1fr) auto}",
      ".hhr-game.has-win .hhr-gbtns{flex-direction:row;align-items:center;gap:10px;padding-left:4px}",
      ".hhr-day>.hhr-tick{width:44px;height:44px;border-width:3px;left:50%;top:50%;transform:translate(-50%,-50%)}",
      ".hhr-day>.hhr-tick:hover{transform:translate(-50%,-50%) scale(1.08)}",
      ".hhr-offers{margin-top:24px;padding:16px;display:grid;grid-template-columns:1fr 1fr;gap:12px;background:var(--black)}",
      ".hhr-o{min-height:72px;padding:12px 10px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:19px;line-height:1.25;letter-spacing:.03em;text-transform:uppercase}",
      ".hhr-offers.is-one{grid-template-columns:1fr}",
      ".hhr-o--bun{background:var(--red);color:var(--white)}",
      ".hhr-o--bun:hover{background:var(--dark-red)}",
      ".hhr-o--hol{background:var(--white);color:var(--black)}",
      ".hhr-o--hol:hover{background:var(--yellow)}",
      ".hhr-next{margin-top:24px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px}",
      ".hhr-next.is-past{display:none}",
      ".hhr-next-k{font-weight:700;font-size:12px;letter-spacing:.06em;text-transform:uppercase}",
      ".hhr-next-t{margin-top:2px;font-family:var(--display);font-size:20px;line-height:1.05;letter-spacing:.01em;text-transform:uppercase}",
      ".hhr-next-b{display:flex;flex-wrap:wrap;gap:8px}",
      ".hhr-b--out{min-height:36px;padding:0 14px;border:2px solid var(--black);color:var(--black)}",
      ".hhr-b--out:hover{background:var(--black);color:var(--white)}",
      "@container (min-width:640px){.hhr-title{font-size:72px}.hhr-cal{gap:6px}.hhr-day{min-height:112px;padding:10px}.hhr-day b{font-size:34px}.hhr-day i{font-size:13px}.hhr-day em{font-size:17px}.hhr-day>.hhr-tick{width:60px;height:60px}.hhr-game{grid-template-columns:104px minmax(0,1fr) 160px}.hhr-game.has-win{grid-template-columns:104px minmax(0,1fr) auto}.hhr-game .hhr-tick{width:56px;height:56px}.hhr-gdate b{font-size:30px}.hhr-gtitle{font-size:30px}.hhr-gsub{font-size:14px}.hhr-gnote{font-size:13px}.hhr-gnote--soft{font-size:14px}.hhr-b{min-height:38px;font-size:14px}.hhr-o{min-height:88px;font-size:22px}.hhr-next-t{font-size:26px}.hhr-cta{font-size:13px}}",
      "@media (max-width:480px){.hhr{padding:16px}}",
      "@container (max-width:470px){.hhr-title{font-size:42px}.hhr-cal{gap:3px}.hhr-day{min-height:76px;padding:4px}.hhr-day b{font-size:21px}.hhr-day em{font-size:10px;letter-spacing:0}.hhr-game{grid-template-columns:72px minmax(0,1fr)}.hhr-cta{font-size:10px;padding:2px 2px;letter-spacing:0}.hhr-tab{left:0;transform:none;padding:2px 6px;font-size:10px}.hhr-day--a{padding-bottom:16px}.hhr-day--b{padding-top:16px}.hhr-gdate b{font-size:22px}.hhr-gtitle{font-size:19px}.hhr-gbtns{grid-column:1 / -1;flex-direction:row;flex-wrap:wrap;padding:12px 10px 10px}.hhr-b{flex:1 1 96px}.hhr-offers{grid-template-columns:1fr}.hhr-game.has-win{grid-template-columns:72px minmax(0,1fr)}.hhr-game.has-win .hhr-gbtns{padding-left:10px}.hhr-day>.hhr-tick{width:30px;height:30px;border-width:2px}}"
    ].join("\n"),
    render: function (el, ctx) {
      var R = ctx.data.holidayRun;
      if (!R) throw new Error("data.js has no usable holidayRun block");
      var links = ctx.data.links, lid = uid("holiday"), DAY = 86400000;
      var gameBy = {}; R.games.forEach(function (g) { gameBy[g.game.date] = g; });
      var tabDate = ""; R.games.forEach(function (g) { if (!tabDate && g.bundle) tabDate = g.game.date; });
      function at(ms) { return ms ? ' data-at="' + ms + '"' : ""; }
      /* Finished games with a recap: a green tick (a win) and a recap link, shown from the final whistle (2 hours after tip-off). */
      var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 12.8l4.9 4.9L19.5 7" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      function tick(x, end, opp) { return x.recap && x.win ? '<a class="hhr-tick"' + ext(x.recap) + ' data-from="' + end + '" hidden aria-label="Hawks win over ' + esc(opp) + ". Read the game recap" + '">' + TICK + "</a>" : ""; }
      function day(i) { var p = R.start.split("-").map(Number); return ymd(p[0], p[1], p[2] + i); }
      var lead = new Date(Date.UTC.apply(null, R.start.split("-").map(function (v, i) { return i === 1 ? v - 1 : v; }))).getUTCDay();
      var cal = "", dows = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      dows.forEach(function (d) { cal += '<li class="hhr-dow">' + d + "</li>"; });
      for (var p = 0; p < lead; p++) cal += '<li class="hhr-day hhr-day--pad" aria-hidden="true"></li>';
      var cells = [];
      for (var i = 0; i < R.days; i++) {
        var date = day(i), idx = lead + i, g = gameBy[date], away = R.away && R.away.date === date ? R.away : null, cls = "hhr-day", inner = "", end = "";
        if (g) { cls += " hhr-day--game"; end = g.game._end; if (g.nye) cls += " hhr-day--nye"; if (g.recap && g.win) cls += " has-win"; }
        if (away) { cls += " hhr-day--game hhr-day--away"; end = away._tip + GAME_HOURS * 3600000; if (away.recap && away.win) cls += " has-win"; }
        if (g && date === tabDate) cls += " hhr-day--a";
        cells.push({ date: date, idx: idx, g: g });
        var inside = '<div><b>' + (+date.slice(8)) + "</b><i>" + esc(fmt(date, { month: "short" }).toUpperCase()) + "</i></div>";
        if (g) inside += "<em>" + esc(g.short) + "</em>" + tick(g, g.game._end, g.game.opp);
        if (g && date === tabDate && R.bundle) inside += '<span class="hhr-tab"' + at(R.bundle.hideAt) + ">Bundle</span>";
        if (away) {
          inside += "<em>" + esc(away.short) + "</em>";
          if (away.cta && away.url) inside += '<a class="hhr-cta"' + ext(away.url) + ' aria-label="' + esc(away.opp ? away.opp + " tickets, " + away.cta + " for Hawks fans" : away.cta) + '"' + at(away._tip) + ">" + esc(away.cta) + "</a>";
          inside += tick(away, end, away.opp || "the " + away.short);
        }
        cal += '<li class="' + cls + '" data-date="' + date + '"' + (end ? ' data-end="' + end + '"' : "") + ">" + inside + "</li>";
      }
      /* Cells under a bundle tab get room for it. */
      var tabIdx = -1; cells.forEach(function (c) { if (c.date === tabDate) tabIdx = c.idx; });
      if (tabIdx >= 0) cal = cal.replace(new RegExp('(<li class="hhr-day[^"]*)(" data-date="' + day(tabIdx + 7 - lead) + '")'), function (m, a, b) { return /hhr-day--game/.test(a) ? a + " hhr-day--b" + b : m; });

      function btn(cls, label, url, extra, aria) { return url ? '<a class="hhr-b ' + cls + '"' + ext(url) + (aria ? ' aria-label="' + esc(aria) + '"' : "") + (extra || "") + ">" + label + "</a>" : ""; }
      var rows = "";
      R.games.forEach(function (x) {
        var g = x.game, notes = "";
        if (x.note) notes += '<p class="hhr-gnote">' + esc(x.note) + "</p>";
        if (x.note2) notes += '<p class="hhr-gnote hhr-gnote--soft">' + esc(x.note2) + "</p>";
        if (x.bundleNote && R.bundle) notes += '<p class="hhr-gnote"' + at(R.bundle.hideAt) + ">" + esc(x.bundleNote) + "</p>";
        var b = btn("hhr-b--tix", "Tickets", U.tickets(g), at(x.soldOutFrom), "Tickets, Hawks v " + g.opp) +
          (x.soldOutFrom ? '<span class="hhr-b hhr-b--sold" data-from="' + x.soldOutFrom + '" hidden>Sold out</span>' : "") +
          (x.bundle ? btn("hhr-b--bun", "Bundle", R.bundle.url, at(R.bundle.hideAt), "Bundle tickets") : "") +
          btn("hhr-b--cw", "Court Walk", g.courtWalk && (links.courtWalkPage || g.courtWalk), at(g._cwOff), "Court Walk tickets, Hawks v " + g.opp) +
          btn("hhr-b--prev", "Game preview", g.preview, "", "Game preview, Hawks v " + g.opp) +
          btn("hhr-b--rec", "Game recap", x.recap, ' data-from="' + g._end + '" hidden', "Game recap, Hawks v " + g.opp);
        rows += '<li class="hhr-game' + (x.nye ? " hhr-game--nye" : "") + (x.recap ? " has-recap" : "") + (x.recap && x.win ? " has-win" : "") + '" data-date="' + g.date + '" data-end="' + g._end + '">' +
          '<div class="hhr-gdate"><span>' + esc(U.dow(g.date)) + "</span><b>" + esc(U.dm(g.date).toUpperCase()) + "</b></div>" +
          '<div class="hhr-gmain"><p class="hhr-gtitle">Hawks vs ' + esc(g.opp) + '</p><p class="hhr-gsub">' + esc(U.time(g.tip)) + " · " + esc(ctx.data.venue) + "</p>" + notes + "</div>" +
          '<div class="hhr-gbtns">' + tick(x, g._end, g.opp) + b + "</div></li>";
      });
      var bundleCount = 0; R.games.forEach(function (x) { if (x.bundle) bundleCount++; });
      var offers = "";
      if (R.bundle && bundleCount) offers += '<a class="hhr-o hhr-o--bun"' + ext(R.bundle.url) + at(R.bundle.hideAt) + ">Get the bundle<br>" + R.games.filter(function (x) { return x.bundle; }).map(function (x) { return +x.game.date.slice(8); }).join(" + ") + " " + esc(fmt(tabDate, { month: "short" })) + "</a>";
      var hol = links.hollywoodSeats || links.hospitalityContact;
      if (hol) offers += '<a class="hhr-o hhr-o--hol"' + ext(hol) + ">Hollywood seats<br>Courtside</a>";
      var f = R.following, nxt = "";
      if (f) nxt = '<div class="hhr-next" data-end="' + f._end + '"><div><p class="hhr-next-k">' + esc(R.next) + '</p><p class="hhr-next-t">' + esc(U.dow(f.date)) + " " + esc(U.dm(f.date)) + " vs " + esc(f.opp) + '</p></div><div class="hhr-next-b">' +
        btn("hhr-b--out", "Tickets", U.tickets(f), "", "Tickets, Hawks v " + f.opp) + btn("hhr-b--out", "Court Walk", f.courtWalk && (links.courtWalkPage || f.courtWalk), at(f._cwOff), "Court Walk tickets, Hawks v " + f.opp) + "</div></div>";
      var calLabel = "Hawks games, " + fmt(R.start, { day: "numeric", month: "long" }) + " to " + fmt(R.end, { day: "numeric", month: "long" });
      el.innerHTML = '<section class="hhr" aria-labelledby="' + lid + '-h">' +
        (R.kicker ? '<p class="hhr-kicker">' + esc(R.kicker) + "</p>" : "") +
        (R.title ? '<h2 class="hhr-title" id="' + lid + '-h">' + esc(R.title) + "</h2>" : "") +
        '<p class="hhr-count" hidden><b></b><span></span></p>' +
        '<ol class="hhr-cal" aria-label="' + esc(calLabel) + '">' + cal + "</ol>" +
        '<ul class="hhr-games">' + rows + "</ul>" +
        (offers ? '<div class="hhr-offers">' + offers + "</div>" : "") + nxt + "</section>";
      var root = el.firstChild, count = root.querySelector(".hhr-count"), num = count.querySelector("b"), lab = count.querySelector("span");
      var days = [].slice.call(root.querySelectorAll(".hhr-day[data-date]")), stamped = [].slice.call(root.querySelectorAll("[data-end]")), timed = [].slice.call(root.querySelectorAll("[data-at]"));
      function dn(date) { var a = date.split("-").map(Number); return Date.UTC(a[0], a[1] - 1, a[2]) / DAY; }
      return {
        update: function (s) {
          var t = parts(s.now), today = t.year + "-" + ("0" + t.month).slice(-2) + "-" + ("0" + t.day).slice(-2);
          stamped.forEach(function (x) { x.classList.toggle("is-past", s.now >= +x.getAttribute("data-end")); });
          timed.forEach(function (x) { x.hidden = s.now >= +x.getAttribute("data-at"); });
          [].forEach.call(root.querySelectorAll("[data-from]"), function (x) { x.hidden = s.now < +x.getAttribute("data-from"); });
          [].forEach.call(root.querySelectorAll(".hhr-offers"), function (b) { b.classList.toggle("is-one", b.querySelectorAll(".hhr-o:not([hidden])").length === 1); });
          var next = null;
          days.forEach(function (x) {
            x.classList.remove("is-next");
            x.classList.toggle("is-today", x.getAttribute("data-date") === today);
            if (!next && x.classList.contains("hhr-day--game") && !x.classList.contains("is-past")) next = x;
          });
          if (!next) { count.hidden = true; return; }
          next.classList.add("is-next");
          var n = dn(next.getAttribute("data-date")) - dn(today);
          num.textContent = n <= 0 ? "TODAY" : String(n);
          lab.textContent = n <= 0 ? "Game day" : n === 1 ? "Day to next game" : "Days to next game";
          count.hidden = false;
        }
      };
    }
  };

  /* ---------------- ladder-climb (.hklc) ----------------
     Animated ladder race, round by round. Season data in ladder.js, loaded only on pages with this
     embed. The "Next up" panel follows the shared games list, so it rolls over by itself. */
  var LADDER_TEAMS = { SYD: "Sydney", MEL: "Melbourne", TAS: "Tasmania", CNS: "Cairns", ADL: "Adelaide", PER: "Perth", ILL: "Hawks", BNE: "Brisbane", SEM: "S.E. Melbourne", NZB: "New Zealand" };
  function checkLadder(raw) {
    function txt(v) { return typeof v === "string" ? v.trim() : ""; }
    var out = { heading: txt(raw.heading), marks: [], logos: {}, rounds: [] }, wins = 0, losses = 0;
    var list = Array.isArray(raw.rounds) ? raw.rounds : [];
    /* A broken round ends the animation at the round before it, so rounds are never renumbered. */
    for (var i = 0; i < list.length; i++) {
      var r = list[i] || {}, who = "ladder.js round " + (i + 1), teams = {}, cells = txt(r.ladder).split(/\s+/), ok = cells.length === 10;
      cells.forEach(function (c, pos) {
        var m = /^([A-Z]{3})(\d{1,2})$/.exec(c);
        if (!m || !own(LADDER_TEAMS, m[1]) || teams[m[1]]) ok = false; else teams[m[1]] = { r: pos, w: +m[2] };
      });
      if (!ok || !/^[WL]+$/.test(txt(r.results)) || !txt(r.title)) {
        warn(who + " and later rounds left out: needs a ladder of ten different teams like SYD13, results like WL, and a title");
        break;
      }
      r.results.trim().split("").forEach(function (c) { if (c === "W") wins++; else losses++; });
      if (teams.ILL.w !== wins) warn(who + ": the ladder says " + teams.ILL.w + " Hawks wins but the results add up to " + wins);
      var h = r.highlight, hit = null;
      if (h) { if (own(LADDER_TEAMS, h.team) && txt(h.text)) hit = { team: h.team, text: txt(h.text), flash: h.flash === true }; else warn(who + " highlight ignored: needs a team code and text"); }
      out.rounds.push({ teams: teams, results: r.results.trim(), record: wins + "-" + losses, wins: wins, losses: losses, title: txt(r.title), line: txt(r.line),
        seconds: typeof r.seconds === "number" && r.seconds >= 1 && r.seconds <= 20 ? r.seconds : 3, hit: hit });
    }
    var n = out.rounds.length;
    if (!n) { fail("ladder.js has no valid rounds"); return null; }
    (Array.isArray(raw.marks) ? raw.marks : []).forEach(function (m, i) {
      var label = m && txt(m.label), from, to, side = "";
      if (label && Number.isInteger(m.at) && m.at >= 1 && m.at <= n) {
        /* A label pointing right needs a few rounds of room; near the end it points left instead. */
        side = m.side === "after" && m.at + 3 <= n ? "after" : "before";
        from = side === "after" ? m.at : Math.max(1, m.at - 4);
        to = side === "after" ? m.at + 3 : m.at;
      } else if (label && Number.isInteger(m.from) && Number.isInteger(m.to) && m.from >= 1 && m.from <= m.to && m.to <= n) { from = m.from; to = m.to; }
      else { warn("ladder.js mark " + (i + 1) + " skipped: needs a label and rounds that exist"); return; }
      out.marks.push({ label: label, from: from, to: to, side: side });
    });
    Object.keys(LADDER_TEAMS).forEach(function (k) {
      var u = raw.logos && raw.logos[k];
      if (u) { if (okUrl(u)) out.logos[k] = u; else warn("ladder.js logos." + k + " ignored: not an https:// link"); }
    });
    return out;
  }

  M["ladder-climb"] = {
    extra: { file: "ladder.js", global: "HAWKS_LADDER", validate: checkLadder },
    css: [
      ".hklc{--r:#FF0013;--w:#FFF;--g1:#2B2B2B;--mute:#B0B0B0;box-sizing:border-box;display:block;container-type:inline-size;background:#000;color:var(--w);margin:0;padding:0;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;text-align:left;color-scheme:dark;-webkit-font-smoothing:antialiased;}",
      ".hklc *,.hklc *::before,.hklc *::after{box-sizing:border-box;min-width:0;}",
      ".hklc[hidden],.hklc [hidden]{display:none !important;}",
      ".hklc .hklc__in{max-width:1040px;margin:0 auto;padding:28px 16px 32px;}",
      ".hklc .hklc__head,.hklc .hklc__rec,.hklc .hklc__capt,.hklc .hklc__rdn,.hklc .hklc__nxb{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase;}",
      ".hklc .hklc__head{margin:0;padding:0;font-size:clamp(34px,8.2cqw,64px);line-height:0.95;letter-spacing:-0.005em;color:var(--w);text-wrap:balance;}",
      ".hklc .hklc__top{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 18px;align-items:center;margin:18px 0 12px;min-height:112px;}",
      ".hklc .hklc__rec{font-size:clamp(60px,15cqw,112px);line-height:1;color:var(--r);font-variant-numeric:tabular-nums;min-width:1.95em;}",
      ".hklc .hklc__cap{transition:opacity 160ms;}",
      ".hklc .hklc__capt{display:block;margin:0;font-size:clamp(20px,3.6cqw,30px);line-height:1.15;color:var(--w);}",
      ".hklc .hklc__capl{margin:4px 0 0;font-size:clamp(14px,2.1cqw,17px);line-height:1.4;color:#E4E4E4;}",
      ".hklc .hklc__stage{position:relative;--rh:37px;--tile:33px;height:calc(var(--rh) * 10);overflow:hidden;}",
      ".hklc .hklc__rk{position:absolute;left:0;width:20px;height:var(--rh);line-height:var(--rh);font-size:14px;color:var(--mute);font-variant-numeric:tabular-nums;}",
      ".hklc .hklc__six{position:absolute;left:0;right:0;top:calc(var(--rh) * 6);border-top:1px dashed #777;}",
      ".hklc .hklc__sixl{position:absolute;right:0;bottom:2px;font-size:12px;line-height:1.2;color:var(--mute);}",
      ".hklc .hklc__t{position:absolute;left:26px;right:0;top:0;height:var(--rh);will-change:transform;}",
      ".hklc .hklc__t>*{position:absolute;top:calc((var(--rh) - var(--tile)) / 2);height:var(--tile);}",
      ".hklc .hklc__bar{left:0;width:100%;background:var(--g1);transform-origin:0 50%;transition:background-color 250ms;}",
      ".hklc .hklc__tile{left:0;width:var(--tile);background:#585858;color:var(--w);font-weight:700;font-size:13px;line-height:var(--tile);text-align:center;letter-spacing:-0.02em;transition:background-color 250ms,color 250ms;}",
      ".hklc .hklc__tile img{display:block;width:100%;height:100%;object-fit:contain;margin:0;}",
      ".hklc .hklc__val{left:0;line-height:var(--tile);white-space:nowrap;font-weight:700;font-size:16px;font-variant-numeric:tabular-nums;}",
      ".hklc .hklc__name{display:none;font-weight:400;font-size:15px;color:#D0D0D0;margin-left:8px;}",
      ".hklc .hklc__msg{left:10px;line-height:var(--tile);white-space:nowrap;font-weight:700;font-size:14px;color:#000;opacity:0;transition:opacity 200ms;}",
      ".hklc .hklc__t--us{z-index:3;}",
      ".hklc .hklc__t--us .hklc__bar,.hklc .hklc__t--us .hklc__tile{background:var(--r);}",
      ".hklc .hklc__t--hit{z-index:2;}",
      ".hklc .hklc__t--hit .hklc__bar,.hklc .hklc__t--hit .hklc__tile{background:var(--w);color:#000;}",
      ".hklc .hklc__t--hit .hklc__msg{opacity:1;}",
      ".hklc .hklc__rd{position:absolute;right:0;bottom:2px;text-align:right;line-height:1;pointer-events:none;}",
      ".hklc .hklc__rdl{font-size:14px;line-height:1;color:var(--mute);margin-right:4px;}",
      ".hklc .hklc__rdn{font-size:clamp(46px,9cqw,76px);line-height:1;font-variant-numeric:tabular-nums;}",
      ".hklc .hklc__key{margin:8px 0 0;font-size:13px;line-height:1.5;color:var(--mute);}",
      ".hklc .hklc__ctl{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:18px;}",
      ".hklc .hklc__tl{position:relative;display:grid;cursor:ew-resize;touch-action:pan-y;user-select:none;-webkit-user-select:none;}",
      ".hklc .hklc__tl:focus-visible,.hklc .hklc__btn:focus-visible,.hklc .hklc__go:focus-visible{outline:2px solid var(--w);outline-offset:2px;}",
      ".hklc .hklc__mk{grid-row:1;display:flex;justify-content:center;align-items:flex-end;font-size:12px;line-height:1.25;color:var(--w);padding:0 0 3px;white-space:nowrap;border-bottom:2px solid var(--w);margin:0 2px;}",
      ".hklc .hklc__mk--before,.hklc .hklc__mk--after{grid-row:2;border:0;margin:3px 0 4px;padding:0 5px;font-weight:700;}",
      ".hklc .hklc__mk--before{justify-content:flex-end;border-right:2px solid var(--r);}",
      ".hklc .hklc__mk--after{justify-content:flex-start;border-left:2px solid var(--r);margin-left:3px;}",
      ".hklc .hklc__col{grid-row:3;display:flex;flex-direction:column;justify-content:flex-end;align-items:stretch;gap:3px;padding:5px 3px 0;height:78px;text-align:center;font-size:13px;line-height:1.5;color:var(--mute);position:relative;opacity:0.42;transition:opacity 200ms;}",
      ".hklc .hklc__col--on{opacity:1;}",
      ".hklc .hklc__col--now{color:var(--w);font-weight:700;}",
      ".hklc .hklc__sq{display:block;height:18px;border:2px solid #9A9A9A;}",
      ".hklc .hklc__sq--w{background:var(--r);border-color:var(--r);}",
      ".hklc .hklc__ph{position:absolute;left:0;bottom:0;height:78px;background:#333;will-change:transform;}",
      /* A long season on a phone: tighter columns, and only every second round is numbered. */
      "@container (max-width:639px){",
      ".hklc .hklc__tl--long .hklc__col{padding-inline:1px;font-size:11px;}",
      ".hklc .hklc__tl--long .hklc__col:nth-of-type(odd):not(.hklc__col--now) .hklc__num{visibility:hidden;}",
      "}",
      ".hklc .hklc__row{display:flex;align-items:center;gap:14px;}",
      ".hklc .hklc__hint{margin:0;font-size:13px;line-height:1.4;color:var(--mute);}",
      ".hklc .hklc__btn{appearance:none;border:0;border-radius:0;background:var(--w);color:#000;font-family:'Poppins',Arial,Helvetica,sans-serif;font-weight:700;font-size:16px;line-height:1;height:48px;min-width:112px;margin:0;padding:0 20px;cursor:pointer;touch-action:manipulation;flex:none;}",
      ".hklc .hklc__btn:active,.hklc .hklc__go:active{transform:scale(0.98);}",
      ".hklc .hklc__nx{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px 24px;margin:28px 0 0;padding:20px;background:var(--r);color:#000;}",
      ".hklc .hklc__nxb{margin:0;font-size:26px;line-height:1.15;color:#000;}",
      ".hklc .hklc__nxp{margin:4px 0 0;font-size:16px;line-height:1.5;font-weight:700;color:#000;}",
      ".hklc .hklc__go,.hklc .hklc__go:link,.hklc .hklc__go:visited{display:inline-block;background:#000;color:var(--w);font-weight:700;font-size:16px;line-height:48px;padding:0 24px;text-decoration:none;}",
      ".hklc .hklc__go:hover{background:var(--w);color:#000;text-decoration:none;}",
      ".hklc .hklc__sr{position:absolute;width:1px;height:1px;margin:0;padding:0;overflow:hidden;clip-path:inset(50%);}",
      "@container (min-width:640px){",
      ".hklc .hklc__in{padding:40px 28px;}",
      ".hklc .hklc__stage{--rh:46px;--tile:40px;}",
      ".hklc .hklc__tile{font-size:15px;}",
      ".hklc .hklc__name{display:inline;}",
      ".hklc .hklc__val{font-size:18px;}",
      ".hklc .hklc__msg{font-size:16px;left:14px;}",
      ".hklc .hklc__rk{font-size:16px;}",
      ".hklc .hklc__sixl{font-size:13px;}",
      ".hklc .hklc__mk{font-size:14px;}",
      ".hklc .hklc__col{font-size:15px;padding-inline:4px;}",
      ".hklc .hklc__top{gap:0 28px;margin:20px 0 16px;}",
      ".hklc .hklc__key,.hklc .hklc__hint{font-size:14px;}",
      "}",
      "@media (prefers-reduced-motion:reduce){.hklc *{transition:none !important;}}"
    ].join("\n"),

    render: function (el, ctx) {
      var S = ctx.extra, R = S.rounds, N = R.length, headId = uid("ladder-h");
      var maxWins = 1;
      R.forEach(function (r) { Object.keys(r.teams).forEach(function (k) { maxWins = Math.max(maxWins, r.teams[k].w); }); });
      el.innerHTML =
        '<section class="hklc" aria-labelledby="' + headId + '"><div class="hklc__in">' +
        '<h2 class="hklc__head" id="' + headId + '">' + esc(S.heading || "Our climb up the ladder") + "</h2>" +
        '<div class="hklc__top"><div class="hklc__rec"></div><div class="hklc__cap"><p class="hklc__capt"></p><p class="hklc__capl"></p></div></div>' +
        '<div class="hklc__stage" aria-hidden="true"><div class="hklc__six"><span class="hklc__sixl">Top six</span></div><div class="hklc__rd"><span class="hklc__rdl">Round</span><span class="hklc__rdn"></span></div></div>' +
        '<p class="hklc__key">Further right means more wins. Higher up means a better ladder spot.</p>' +
        '<div class="hklc__ctl"><div class="hklc__tl' + (N > 17 ? " hklc__tl--long" : "") + '" role="slider" tabindex="0" aria-label="Round" aria-valuemin="1" aria-valuemax="' + N + '" style="grid-template-columns:repeat(' + N + ',minmax(0,1fr))">' +
        '<div class="hklc__ph" style="width:calc(100% / ' + N + ')"></div>' +
        S.marks.map(function (m) { return '<div class="hklc__mk' + (m.side ? " hklc__mk--" + m.side : "") + '" style="grid-column:' + m.from + "/" + (m.to + 1) + '">' + esc(m.label) + "</div>"; }).join("") +
        R.map(function (r, i) {
          return '<div class="hklc__col" style="grid-column:' + (i + 1) + '">' + r.results.split("").map(function (c) { return '<span class="hklc__sq' + (c === "W" ? " hklc__sq--w" : "") + '"></span>'; }).join("") + '<span class="hklc__num">' + (i + 1) + "</span></div>";
        }).join("") +
        '</div><div class="hklc__row"><button type="button" class="hklc__btn">Play</button><p class="hklc__hint">Drag through the rounds. A red block is a win, an outline is a loss.</p></div></div>' +
        '<div class="hklc__nx" hidden><div><p class="hklc__nxb"></p><p class="hklc__nxp"></p></div><a class="hklc__go">Get tickets</a></div>' +
        '<ol class="hklc__sr">' + R.map(function (r, i) { return "<li>Round " + (i + 1) + ": " + r.record + ", position " + (r.teams.ILL.r + 1) + ". " + esc(r.title) + ". " + esc(r.line) + "</li>"; }).join("") + "</ol>" +
        "</div></section>";

      var root = el.firstChild, q = function (c) { return root.querySelector(c); };
      var st = q(".hklc__stage"), tl = q(".hklc__tl"), btn = q(".hklc__btn"), cap = q(".hklc__cap"), ph = q(".hklc__ph");
      var calm = W.matchMedia("(prefers-reduced-motion:reduce)"), cols = [].slice.call(root.querySelectorAll(".hklc__col"));
      var T = Object.keys(LADDER_TEAMS).map(function (k) {
        var e = D.createElement("div");
        e.className = "hklc__t" + (k === "ILL" ? " hklc__t--us" : "");
        e.innerHTML = '<div class="hklc__bar"></div><div class="hklc__msg"></div><div class="hklc__tile">' + (S.logos[k] ? '<img src="' + esc(S.logos[k]) + '" alt="" width="40" height="40">' : k) +
          '</div><div class="hklc__val"><span class="hklc__wins"></span><span class="hklc__name">' + LADDER_TEAMS[k] + "</span></div>";
        st.appendChild(e);
        var c = e.children;
        return { k: k, e: e, bar: c[0], msg: c[1], tile: c[2], val: c[3], n: c[3].firstChild, x: 0, y: 0, vx: 0, vy: 0 };
      });
      for (var i = 0; i < 10; i++) { var d = D.createElement("div"); d.className = "hklc__rk"; d.style.top = "calc(var(--rh) * " + i + ")"; d.textContent = i + 1; st.appendChild(d); }

      var goal = 1, shown = 0, playing = false, timer = 0, raf = 0, last = 0, drag = false, Wd = 0, RH = 0, TL = 0, span = 0, P = 1, vp = 0, capT = 0;
      function at(k, p) {
        var a = Math.min(N - 1, Math.floor(p) - 1), b = Math.min(N - 1, a + 1), t = p - 1 - a, x = R[a].teams[k], y = R[b].teams[k];
        return [x.w + (y.w - x.w) * t, x.r + (y.r - x.r) * t];
      }
      function size() {
        var c = st.clientWidth;
        if (!c) return;
        RH = st.clientHeight / 10; TL = T[0].tile.offsetWidth; Wd = c - 26; span = Wd - TL - (c > 580 ? 150 : 34); kick();
      }
      /* Critically damped spring: always starts from the live value, so it can be interrupted. */
      function spring(x, v, to, o, dt) { var dd = x - to, k = v + o * dd, e = Math.exp(-o * dt); return [to + (dd + k * dt) * e, (v - o * k * dt) * e]; }
      function frame(now) {
        var dt = Math.min(0.033, (now - last) / 1000 || 0.016), busy = false, snap = calm.matches, o = drag ? 26 : 8.5;
        last = now;
        T.forEach(function (t) {
          var to = at(t.k, goal), s;
          if (snap) { t.x = to[0]; t.y = to[1]; }
          else { s = spring(t.x, t.vx, to[0], o, dt); t.x = s[0]; t.vx = s[1]; s = spring(t.y, t.vy, to[1], o, dt); t.y = s[0]; t.vy = s[1]; }
          if (Math.abs(t.x - to[0]) + Math.abs(t.y - to[1]) + Math.abs(t.vx) + Math.abs(t.vy) > 0.004) busy = true; else { t.x = to[0]; t.y = to[1]; }
          if (Wd <= 0) return;
          var px = t.x / maxWins * span;
          t.e.style.transform = "translate3d(0," + t.y * RH + "px,0)";
          t.bar.style.transform = "scaleX(" + (px + 1) / Wd + ")";
          t.tile.style.transform = "translate3d(" + px + "px,0,0)";
          t.val.style.transform = "translate3d(" + (px + TL + 8) + "px,0,0)";
          var n = Math.round(t.x);
          if (t.s !== n) t.n.textContent = t.s = n;
        });
        if (snap) P = goal; else { var s = spring(P, vp, goal, drag ? 40 : 12, dt); P = s[0]; vp = s[1]; }
        if (Math.abs(P - goal) + Math.abs(vp) > 0.002) busy = true;
        ph.style.transform = "translate3d(" + (P - 1) * 100 + "%,0,0)";
        raf = busy ? requestAnimationFrame(frame) : 0;
      }
      function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
      function mark(k, text) { T.forEach(function (t) { var on = t.k === k; t.e.classList.toggle("hklc__t--hit", on); if (on) t.msg.textContent = text; }); }
      function show(r) {
        if (shown === r) return;
        shown = r;
        var x = R[r - 1];
        q(".hklc__rec").textContent = x.record; q(".hklc__rdn").textContent = r;
        cols.forEach(function (c, i) { c.classList.toggle("hklc__col--on", i < r); c.classList.toggle("hklc__col--now", i === r - 1); });
        tl.setAttribute("aria-valuenow", r);
        tl.setAttribute("aria-valuetext", "Round " + r + ", " + x.wins + " wins, " + x.losses + " losses, ladder position " + (x.teams.ILL.r + 1) + ". " + x.title);
        clearTimeout(capT); cap.style.opacity = 0;
        capT = setTimeout(function () { q(".hklc__capt").textContent = x.title; q(".hklc__capl").textContent = x.line; cap.style.opacity = 1; }, calm.matches ? 0 : 120);
        if (x.hit) mark(x.hit.team, x.hit.text); else mark();
      }
      function go(r) { goal = r; show(r); kick(); }
      function label() { btn.textContent = playing ? "Pause" : goal >= N ? "Replay" : "Play"; }
      function stop() { playing = false; clearTimeout(timer); label(); }
      function step(r) {
        go(r);
        if (r >= N) { playing = false; label(); return; }
        timer = setTimeout(function () {
          var h = R[r].hit;
          if (h && h.flash) { mark(h.team, "No. 1"); timer = setTimeout(function () { step(r + 1); }, 1000); }
          else step(r + 1);
        }, R[r - 1].seconds * 1000);
      }
      function play() { clearTimeout(timer); playing = true; step(goal >= N ? 1 : Math.round(goal)); label(); }
      btn.addEventListener("click", function () { if (playing) stop(); else play(); });
      function pos(e) { var b = tl.getBoundingClientRect(); return Math.max(1, Math.min(N, (e.clientX - b.left) / b.width * N + 0.5)); }
      function scrub(e) { goal = pos(e); show(Math.round(goal)); kick(); }
      tl.addEventListener("pointerdown", function (e) { if (e.button) return; drag = true; tl.setPointerCapture(e.pointerId); stop(); scrub(e); });
      tl.addEventListener("pointermove", function (e) { if (drag) scrub(e); });
      function drop() { if (drag) { drag = false; go(Math.round(goal)); label(); } }
      tl.addEventListener("pointerup", drop);
      tl.addEventListener("pointercancel", drop);
      tl.addEventListener("keydown", function (e) {
        var step1 = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
        var r = e.key === "Home" ? 1 : e.key === "End" ? N : step1 ? Math.max(1, Math.min(N, Math.round(goal) + step1)) : 0;
        if (r) { e.preventDefault(); stop(); go(r); label(); }
      });

      var still = calm.matches;
      goal = still ? N : 1; P = goal;
      T.forEach(function (t) { var p = at(t.k, goal); t.x = p[0]; t.y = p[1]; });
      show(goal); label();
      new ResizeObserver(size).observe(st);
      if (!still) {
        var seen = new IntersectionObserver(function (a) {
          if (a.some(function (x) { return x.isIntersecting; })) { seen.disconnect(); if (!playing && goal === 1) play(); }
        }, { threshold: 0.5 });
        seen.observe(st);
      }

      var nx = q(".hklc__nx"), nxb = q(".hklc__nxb"), nxp = q(".hklc__nxp"), a = q(".hklc__go"), was = "";
      return {
        /* Next up: the next home game in data.js. Says "Next home game" if an away game comes first. */
        update: function (s) {
          var g = s.game;
          if (!g) { nx.hidden = true; return; }
          var live = s.phase === "live";
          var awayFirst = ctx.data.mvpVote.windows.some(function (w) { return w._open > s.now && w._open < g._tip; });
          var head = (live ? "Game on: Hawks v " : (awayFirst ? "Next home game: " : "Next up: ")) + g.opp;
          var url = live || g.soldOut ? "" : U.tickets(g);
          var line = U.longDate(g.date) + ", " + U.time(g.tip) + " " + tzName(g) + ", " + ctx.data.venue + (g.soldOut && !live ? ". Sold out." : "");
          var key = head + "|" + line + "|" + url;
          if (key === was) return;
          was = key;
          nxb.textContent = head; nxp.textContent = line; a.hidden = !url;
          if (url) { setLink(a, url); a.setAttribute("aria-label", "Get tickets: Hawks v " + g.opp); }
          nx.hidden = false;
        }
      };
    }
  };

  /* MODULES:END */

  /* ---------------- Load data.js (and module data files) ---------------- */

  var me = D.currentScript;
  var base = me && me.src ? me.src.replace(/[^\/?#]*([?#].*)?$/, "") : "";
  /* Data files come from GitHub Pages first: it updates about a minute after every commit,
     with no purge, while jsDelivr can keep serving an old copy of a branch for hours.
     If Pages fails or takes over 5 seconds, the same file comes from jsDelivr instead.
     This holds whether this file came from jsDelivr (older loaders) or from Pages (current loader). */
  var PAGES = "https://joelhawks7947.github.io/hawks-embeds/", PAGES_WAIT = 5000;
  var CDN = "https://cdn.jsdelivr.net/gh/joelhawks7947/hawks-embeds@main/";
  var fromCdn = /^https:\/\/cdn\.jsdelivr\.net\/gh\/joelhawks7947\/hawks-embeds@/.test(base), fromPages = base === PAGES;
  /* Browsers may keep a file for a while (jsDelivr: 7 days). The ?v= value changes every 10 minutes
     so browsers re-check; both hosts ignore it for their own caches. */
  function loadFile(f, ok, bad) {
    var hosts = fromCdn ? [PAGES, base] : fromPages ? [PAGES, CDN] : [base], done = false;
    function attempt(i) {
      var s = D.createElement("script"), moved = false, t;
      function next() {
        if (moved || done) return;
        moved = true; clearTimeout(t);
        if (i + 1 < hosts.length) { warn("could not load " + s.src + "; trying " + hosts[i + 1]); attempt(i + 1); }
        else { done = true; bad(s.src); }
      }
      s.src = hosts[i] + f + "?v=" + Math.floor(Date.now() / 600000);
      s.onload = function () { if (done) return; done = true; clearTimeout(t); ok(); };
      s.onerror = next;
      if (i + 1 < hosts.length) t = setTimeout(next, PAGES_WAIT);
      (D.head || D.documentElement).appendChild(s);
    }
    attempt(0);
  }

  function start() {
    var data = validate(W.HAWKS_DATA);
    if (!data) return;
    H.data = data;
    scan();
    if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", scan);
  }

  if (W.HAWKS_DATA) start();
  else if (!base) fail("could not work out where hawks.js was loaded from, so data.js was not loaded");
  else {
    loadFile("data.js", start, function (src) { fail("could not load " + src + ". Embeds are showing their fallback links."); });
  }
})();
