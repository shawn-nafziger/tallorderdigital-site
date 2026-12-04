/*
 * Checks every story page against the playbook's "Story layout" rule (section 6; Nov 30, 2026):
 *   1. One frame: the charts span the standard 860px column.
 *   2. One left edge: the headline, the reading text and the charts all start at the same left edge.
 *   3. Every chart on a card (the --surface card the stories use; small multiples may use one card per panel).
 *   4. One headline style (Dec 4, 2026; playbook section 6, "Headlines"): the story's h1 comes from
 *      assets/headline.css, so 52px at most and in sentence case (index pages: the smaller "page name" style).
 * Pages that differ on purpose (showpieces, the seaweed story, dashboards, Stats, explained's inline examples) are
 * skipped, with the reason in EXCEPTIONS below. Pages without charts (hubs, About, Search...) are skipped automatically.
 *
 *   node tools/check-layout.js                       every page; exits 1 if a page breaks the rule
 *   node tools/check-layout.js weather/my-new-story  only pages whose folder starts with this
 *
 * Claude runs this before every PR that adds or re-copies a story (Shawn doesn't need to), and the "Check layout"
 * workflow runs it on every pull request. It measures pages in a real browser (Playwright's Chromium, desktop width,
 * dark theme), because widths and edges come from the CSS, not the HTML. Outside requests (fonts, chart libraries)
 * are blocked so the result is the same everywhere; the cards and columns are in the page's own HTML and CSS.
 *
 * A page that breaks the rule for a known reason, with a fix planned, goes in KNOWN: it's reported but doesn't fail
 * the check. Remove it from KNOWN once fixed (the tool says so).
 */
const fs = require("fs");
const path = require("path");
const http = require("http");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const FRAME = 860;   // px: the story column (playbook, "Story layout")
const TEXT = 680;    // px: widest reading text
const SLACK = 4;
const HEADLINE = 52; // px: largest story headline (assets/headline.css)     // px of rounding allowed on edges and widths

// Different on purpose (playbook section 6, "Story layout"). Prefix match on the page's folder.
const EXCEPTIONS = {
  "travel/seaweed-beaches-sargassum": "built for shawnnafziger.com, with that site's look",
  "dashboards": "a tool, not a story",
  "nba/dashboards": "tools, not stories",
  "nba/weird-stat": "a daily tool, not a story",
  "explained": "Stats, explained: small inline examples inside reference text",
};
// Explained sub-pages that are full chart pages are still checked.
const CHECKED_ANYWAY = ["explained/true-shooting", "explained/charts"];

// Pages in Stats, explained's narrower reading column (640px): reference pages, on purpose. Cards and edges still checked.
const NARROW = ["explained/true-shooting"];

// Known to break the rule, fix planned: reported, but the check still passes.
const KNOWN = {
  // Daily pages built in nba-analytics: the headline style arrives with the first morning publish after the
  // nba-analytics headline PR is merged (Dec 4, 2026). Remove these three then.
  "nba/league": "headline style arrives with the next daily publish (nba-analytics dashboards/league/template.html)",
  "nba/league/four-factors": "headline style arrives with the next daily publish (nba-analytics dashboards/league/template.html)",
  "nba/league/shot-profile": "headline style arrives with the next daily publish (nba-analytics dashboards/league/template.html)",
};

function showpieces() {
  // Showpieces have their own look by decision (docs/brand-decisions.md → Showpieces): read them off the topic pages.
  const out = [];
  for (const hub of ["weather/index.html", "stories/index.html", "nba/index.html"]) {
    const f = path.join(ROOT, hub);
    if (!fs.existsSync(f)) continue;
    const html = fs.readFileSync(f, "utf8");
    for (const m of html.matchAll(/<a\b[^>]*data-series="showpiece"[^>]*>/g)) {
      const href = (m[0].match(/href="([^"]+)"/) || [])[1];
      if (href) out.push(path.posix.normalize(path.posix.join(path.dirname(hub), href)).replace(/\/$/, ""));
    }
  }
  return out;
}

function pages(filter) {
  const found = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith(".") || e.name === "node_modules" || e.name === "assets") continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name === "index.html") found.push(path.relative(ROOT, dir).split(path.sep).join("/"));
    }
  })(ROOT);
  const show = showpieces();
  const skip = {};
  const list = found.filter((p) => {
    if (filter && !p.startsWith(filter)) return false;
    const html = fs.readFileSync(path.join(ROOT, p, "index.html"), "utf8");
    if (/http-equiv="refresh"/i.test(html)) return false;                       // redirect page
    if (show.includes(p)) { skip[p] = "showpiece: its own look, by decision"; return false; }
    const ex = Object.keys(EXCEPTIONS).find((k) => p === k || p.startsWith(k + "/"));
    if (ex && !CHECKED_ANYWAY.some((k) => p === k || p.startsWith(k + "/"))) { skip[p] = EXCEPTIONS[ex]; return false; }
    return true;
  });
  return { list: list.sort(), skip };
}

function serve() {
  const types = { ".html": "text/html", ".css": "text/css", ".js": "application/javascript", ".json": "application/json",
    ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2" };
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split("?")[0]);
    let f = path.join(ROOT, p);
    if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server)));
}

// Runs in the page: measures the headline, the first paragraph of reading text, and each chart with its card(s).
function measure(FRAME_PX) {
  const main = document.querySelector("main") || document.body;
  const bg = [getComputedStyle(document.body).backgroundColor, getComputedStyle(document.documentElement).backgroundColor];
  const isCard = (el) => { const c = getComputedStyle(el).backgroundColor; return c !== "rgba(0, 0, 0, 0)" && c !== "transparent" && !bg.includes(c); };
  const box = (el) => el.getBoundingClientRect();
  const sel = "figure, .figure, section.chart, [data-save-chart]";
  const charts = [...main.querySelectorAll(sel)].filter((el) => !el.parentElement.closest(sel) && !el.closest("[data-no-save]")
    && !el.hasAttribute("data-no-save") && !el.closest(".subscribe, .share-row, .story-end") && box(el).height > 40);
  const title = (el) => {
    const t = el.querySelector("h2, h3, .fig-title, figcaption");
    return ((el.getAttribute("data-save-title") || (t && t.textContent) || el.id || "a chart") + "").trim().replace(/\s+/g, " ").slice(0, 70);
  };
  const out = charts.map((el) => {
    const r = box(el);
    // the card around the chart: the chart itself or a parent, else the cards inside it (one per panel)
    let card = null;
    for (let x = el; x && x !== main; x = x.parentElement) if (isCard(x)) { card = x; break; }
    let cards = card ? [card] : [...el.querySelectorAll("*")].filter((d) => isCard(d) && box(d).width >= 200
      && !["INPUT", "SELECT", "BUTTON", "TEXTAREA", "OPTION"].includes(d.tagName));
    cards = cards.filter((c) => !cards.some((o) => o !== c && o.contains(c)));   // outermost cards only
    // On a card = every graphic in the chart (drawn or still an empty container) sits inside a card. Graphics are
    // svg/canvas/img, role="img" and .figure/.map/.chart containers; checking containers too means the answer doesn't
    // depend on whether a chart library loaded. A chart with no graphic found (drawn entirely by a blocked library) needs a card as wide as the chart.
    const graphics = [...el.querySelectorAll('svg, canvas, img, [role="img"], .figure, .map, .chart')]
      .filter((g) => !g.closest("button, .term, .key, .legend, .share-row, .save-chart, [data-no-save]") && !g.parentElement.closest('svg, [role="img"]')
        && box(g).width >= 120);   // icons (the Save bookmark, chips) aren't charts
    let covered;
    if (card) covered = 1;
    else if (graphics.length) covered = graphics.filter((g) => cards.some((c) => c.contains(g))).length / graphics.length;
    else covered = cards.some((c) => box(c).width >= 0.9 * Math.min(r.width, FRAME_PX)) ? 1 : 0;   // nothing drawn yet: a full-width card
    return { title: title(el), id: el.id || "", covered: Math.round(covered * 100) / 100, top: Math.round(r.top), bottom: Math.round(r.bottom),
      left: cards.length ? Math.round(Math.min(...cards.map((c) => box(c).left))) : Math.round(r.left),
      right: cards.length ? Math.round(Math.max(...cards.map((c) => box(c).right))) : Math.round(r.right) };
  });
  const h1 = main.querySelector("h1");
  const prose = [...main.querySelectorAll("p")].find((p) => p.textContent.trim().length > 120 && !p.closest(sel)
    && !p.closest(".subscribe, details, footer, .callout, aside, .card, .melt, .lookup") && !isCard(p));
  const h1s = h1 ? getComputedStyle(h1) : null;
  return { h1: h1 ? Math.round(box(h1).left) : null,
    head: h1s ? { size: parseFloat(h1s.fontSize), caps: h1s.textTransform === "uppercase",
      page: document.documentElement.getAttribute("data-headline") === "page",
      linked: !!document.querySelector('link[href$="assets/headline.css"]') } : null,
    text: prose ? { left: Math.round(box(prose).left), width: Math.round(box(prose).width), start: prose.textContent.trim().slice(0, 40) } : null,
    charts: out };
}

function problems(m, page) {
  const out = [];
  if (!m.charts.length) return null;                       // no charts: not a story layout to check
  const edge = m.h1 != null ? m.h1 : Math.min(...m.charts.map((c) => c.left));
  if (m.text && Math.abs(m.text.left - edge) > SLACK)
    out.push(`reading text starts ${m.text.left - edge}px from the headline's left edge ("${m.text.start}…")`);
  if (m.text && m.text.width > TEXT + SLACK)
    out.push(`reading text is ${m.text.width}px wide (the rule is ${TEXT}px at most)`);
  for (const c of m.charts) {
    const name = `"${c.title}"${c.id ? ` (#${c.id})` : ""}`;
    if (c.covered < 1) out.push(`${name} isn't on a card`);
    else if (Math.abs(c.left - edge) > SLACK
      // a chart beside another one (a pair shown side by side) starts where its neighbour ends
      && !m.charts.some((o) => o !== c && o.left < c.left && o.top < c.bottom && c.top < o.bottom))
      out.push(`${name} starts ${c.left - edge}px from the headline's left edge`);
  }
  if (m.head) {
    const fix = "link assets/headline.css with python3 tools/apply-headline.py (on the template, in its data repo)";
    if (!m.head.linked) out.push(`the headline doesn't use the shared headline style: ${fix}`);
    else if (m.head.size > HEADLINE + 0.5) out.push(`the headline is ${m.head.size}px (the rule is ${HEADLINE}px at most): its page CSS overrides assets/headline.css`);
    else if (m.head.caps && !m.head.page) out.push(`the headline is in capitals (story headlines are in sentence case)`);
  }
  const widest = Math.max(...m.charts.map((c) => c.right)) - edge;
  if (Math.abs(widest - FRAME) > SLACK && !NARROW.some((k) => page === k || page.startsWith(k + "/"))) out.push(`the charts span ${widest}px (the frame is ${FRAME}px)`);
  return out;
}

(async () => {
  const filter = process.argv[2] ? process.argv[2].replace(/^\.?\//, "").replace(/\/$/, "") : "";
  const { list, skip } = pages(filter);
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: "dark" });
  await ctx.route("**/*", (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  let checked = 0, failed = 0, known = 0;
  const fixed = [];
  for (const p of list) {
    try {
      await page.goto(base + (p ? p + "/" : ""), { waitUntil: "load", timeout: 30000 });
      await page.waitForTimeout(150);
    } catch (e) { console.log(`✗ ${p}/  page didn't load: ${e.message.split("\n")[0]}`); failed++; continue; }
    const found = problems(await page.evaluate(measure, FRAME), p);
    if (found === null) continue;
    checked++;
    if (KNOWN[p]) {
      if (found.length) { known++; console.log(`• ${p}/  known: ${KNOWN[p]}`); }
      else fixed.push(p);
      continue;
    }
    if (found.length) {
      failed++;
      console.log(`✗ ${p}/`);
      for (const f of found) console.log(`    ${f}`);
    }
  }
  await browser.close();
  server.close();
  const skipped = Object.keys(skip).length;
  for (const p of fixed) console.log(`✓ ${p}/ now follows the rule: remove it from KNOWN in tools/check-layout.js`);
  console.log(`${checked} page(s) with charts checked; ${failed} break the story layout rule` +
    (known ? `; ${known} known` : "") + `; ${skipped} skipped on purpose (showpieces, dashboards, seaweed, Stats, explained).`);
  if (failed) console.log(`Rule: docs/design-system-and-dataviz-playbook.md, section 6, "Story layout". Fix the story's template in its data repo, re-copy, and run this again.`);
  process.exit(failed ? 1 : 0);
})();
