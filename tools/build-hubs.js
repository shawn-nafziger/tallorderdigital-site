/*
 * Topic pages and home doors (Nov 8, 2026; replaces tools/sort-home.js). Claude runs this; Shawn doesn't need to.
 *
 *   node tools/build-hubs.js           (rewrite the generated parts)
 *   node tools/build-hubs.js --check   (exit 1 if anything is out of date; changes nothing)
 *
 * Where story cards live (the one place each card is written by hand):
 *   nba/index.html      NBA stories      <a class="story" data-topic="nba" data-series="..." href="<slug>/">
 *   weather/index.html  weather stories  <a class="story" data-topic="weather" data-series="..." href="<slug>/">
 *   stories/index.html  Data stories     <a class="story" data-topic="politics" href="../politics/...">
 * Cards go between the "cards:start" / "cards:end" markers, anywhere in the list: this tool sorts them newest
 * first by the date in each card's kicker ("Check the Take · NBA · Nov 7, 2026"; every card needs one).
 *
 * What it writes (between markers; don't edit these by hand):
 *   - "Browse by series" on nba/ and weather/ (only when 2 or more series have pieces): one small card per series
 *     (name, what it is, a link to all of it). It lists no stories, so nothing repeats the Latest list (Nov 8, 2026).
 *   - nba/check-the-take/: every Check the Take card
 *   - featured/: every showpiece ("Featured visual") card from every topic page, with the still picture of its chart
 *   - nba/: the Latest Tall Take box (the first card on nba/takes/index.html) and the NBA dashboards list
 *     (from the cards on nba/dashboards/index.html)
 *   - index.html (redesign, Dec 11, 2026): the lead (the newest Featured visual, with its chart drawn large), "Also new"
 *     (the five newest other pieces, numbered), and one column per topic page (Data stories, Weather, NBA; menu order),
 *     three pieces each. The NBA column shows its two daily pages (game summaries, the weird stat) and the newest focus
 *     story; Tall Takes and Check the Take stay on the NBA page (Nov 8, 2026; "extra" and "homeSeries" in PAGES).
 * A new series: add it to SERIES below and a button to that page's filter. A new topic page: add it to PAGES.
 * Then run node tools/search-index.js and node tools/sitemap.js.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const CHECK = process.argv.includes("--check");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

// Series on each topic page, in the order their sections appear. "page" = a series page under the topic folder.
// "one" = the name of a single piece; each card's kicker is rewritten as "<one> · <date>" (Nov 8, 2026), so every
// card names its series the same way. Anything after the date in a hand-written kicker is dropped.
const SERIES = {
  nba: [
    { key: "check-the-take", name: "Check the Take", one: "Check the Take", dek: "A popular claim about a player or team, tested against the data.", page: "check-the-take/" },
    { key: "focus", name: "Stories", one: "Story", dek: "A longer look at one question, chart by chart." },
  ],
  weather: [
    { key: "month-in-review", name: "Month in review", one: "Month in review", dek: "How last month ranked against every year on record." },
    { key: "record-watch", name: "Record watch", one: "Record watch", dek: "A record broken, or a streak still running." },
    { key: "focus", name: "Stories", one: "Story", dek: "A longer look at one weather question." },
    // Showpieces (Nov 16, 2026): one big interactive visual with its own look, outside the usual playbook style.
    // Readers see them as "Featured visual(s)" (Dec 1, 2026), the same name as the home page pill; "Focus story" became
    // "Story" the same day (plain-language standard). The keys (focus, showpiece) and ?series= links don't change.
    { key: "showpiece", name: "Featured visuals", one: "Featured visual", dek: "One big interactive picture that rewards exploring.", page: "../featured/" },
  ],
};
// How many pieces each topic page's Latest list shows before "Show all" (assets/topic-filter.js reads data-limit).
const LIMIT = 5;
// Topic pages, in menu and home-door order (Nov 16, 2026: Data stories, Weather, NBA).
const PAGES = [
  { key: "stories", file: "stories/index.html", dir: "stories/", name: "Data stories", dek: "Politics, travel, movies and more, told in charts." },
  { key: "weather", file: "weather/index.html", dir: "weather/", name: "Weather", dek: "How each city's weather compares with its own past, and how the climate has changed.",
    extra: { k: "Weather Almanac · Updated daily", t: "How today compares with your city's past", href: "https://tallorderdigital.com/weather/almanac/" } },
  { key: "nba", file: "nba/index.html", dir: "nba/", name: "NBA", dek: "Stories, popular takes checked against the data, opinion columns and dashboards that update every morning.",
    homeSeries: ["focus"],
    // Daily pages lead the NBA door, game summaries first (Nov 8, 2026): they're what brings readers back every morning.
    extra: [
      { k: "Game summaries · Every morning", t: "Last night's games, and what decided each one", href: "nba/dashboards/game-overview/" },
      { k: "Weird stat of the day · New every morning", t: "The strangest thing in last night's box scores", href: "nba/weird-stat/" },
    ] }
];
const TOPIC_NAMES = { politics: "Politics", travel: "Travel", numbers: "Numbers", culture: "Culture", nature: "Nature" };

const CARD = /<a class="story"[^>]*>[\s\S]*?<\/a>(?=\s*(?:<a class="story"|<!-- cards:end -->))/g;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const between = (html, name) => {
  const re = new RegExp(`(<!-- ${esc(name)}:start -->)[\\s\\S]*?(<!-- ${esc(name)}:end -->)`);
  if (!re.test(html)) throw new Error(`missing <!-- ${name}:start --> / <!-- ${name}:end --> markers`);
  return re;
};
const fill = (html, name, body, indent = "  ") => html.replace(between(html, name), (_, a, b) => `${a}\n${body ? body + "\n" : ""}${indent}${b}`);
const text = (s) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

function parseCards(page) {
  const html = read(page.file);
  const region = html.match(between(html, "cards"))[0];
  const cards = [...region.matchAll(CARD)].map((m, i) => {
    const h = m[0];
    const attr = (n) => (h.match(new RegExp(`^<a class="story"[^>]*\\s${n}="([^"]*)"`)) || [])[1];
    const kicker = text((h.match(/<p class="kicker">([\s\S]*?)<\/p>/) || [])[1] || "");
    const d = kicker.match(/([A-Z][a-z]{2}) (\d{1,2}), (\d{4})/);
    const card = { html: h, i, topic: attr("data-topic"), series: attr("data-series"), href: attr("href"),
      title: text((h.match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || ""), kicker };
    if (!d) throw new Error(`${page.file}: no date in the kicker of the card for ${card.href}`);
    card.date = d[0];
    card.t = Date.parse(`${d[1]} ${d[2]}, ${d[3]}`);
    // Evergreen stories (Nov 16, 2026): the card says "Updated <date>" and sorts by it. The date is the later of the
    // publish date (kept in data-published, YYYY-MM-DD, added on the first run) and the story page's
    // <meta property="article:modified_time">, which its data-repo template carries and moves when the story is refreshed.
    if (/\sdata-evergreen[\s>=]/.test(h.match(/^<a [^>]*>/)[0])) {
      let pub = attr("data-published");
      if (!pub) {
        pub = new Date(card.t).toISOString().slice(0, 10);
        card.html = card.html.replace(/^<a class="story"/, `<a class="story" data-published="${pub}"`);
      }
      let shown = pub;
      try {
        const story = read(path.join(page.dir, card.href, "index.html"));
        const mod = (story.match(/<meta property="article:modified_time" content="(\d{4}-\d{2}-\d{2})"/) || [])[1];
        if (mod && mod > pub) shown = mod;
      } catch (e) { /* story page not in this repo: keep the publish date */ }
      const [y, mo, da] = shown.split("-").map(Number);
      card.t = Date.UTC(y, mo - 1, da);
      card.date = `${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][mo - 1]} ${da}, ${y}`;
      card.evergreen = true;
      if (!SERIES[page.key]) {
        card.html = card.html.replace(/(<p class="kicker">[\s\S]*?)(?:Updated )?[A-Z][a-z]{2} \d{1,2}, \d{4}/, `$1Updated ${card.date}`);
      }
    }
    if (SERIES[page.key]) {
      if (card.topic !== page.key) throw new Error(`${page.file}: card ${card.href} has data-topic="${card.topic}"`);
      const s = SERIES[page.key].find((x) => x.key === card.series);
      if (!s) throw new Error(`${page.file}: card ${card.href} needs a data-series from: ${SERIES[page.key].map((x) => x.key).join(", ")}`);
      card.html = card.html.replace(/<p class="kicker">[\s\S]*?<\/p>/, `<p class="kicker">${s.one} · ${card.evergreen ? "Updated " : ""}${card.date}</p>`);
    } else if (card.topic === "nba" || card.topic === "weather") {
      throw new Error(`${page.file}: ${card.topic} stories belong on ${card.topic}/, not Data stories (${card.href})`);
    }
    return card;
  });
  cards.sort((a, b) => b.t - a.t || a.i - b.i);
  return { html, cards };
}

const mini = (items, indent) => `${indent}<ul class="mini">\n` +
  items.map((x) => `${indent}  <li><a href="${x.href}"><span class="k">${x.k}</span><span class="t">${x.t}</span></a></li>`).join("\n") +
  `\n${indent}</ul>`;

const out = {}; // file -> new content
const get = (f) => (f in out ? out[f] : read(f));
const lists = {};

for (const page of PAGES) {
  const { html, cards } = parseCards(page);
  lists[page.key] = cards;
  let h = fill(html, "cards", cards.map((c) => "    " + c.html).join("\n"), "    ");

  // Browse by series: only worth showing once two or more series have pieces. No story lists here: the Latest list
  // above already shows them, and its filter buttons pick a series (Nov 8, 2026).
  if (SERIES[page.key]) {
    const present = SERIES[page.key].filter((s) => cards.some((c) => c.series === s.key));
    let body = "";
    if (present.length >= 2) {
      body = `  <section aria-labelledby="series-h">\n    <div class="section-head"><p class="kicker" id="series-h">Browse by series</p></div>\n    <div class="series-grid">\n` +
        present.map((s) => {
          const mine = cards.filter((c) => c.series === s.key);
          const all = s.page ? s.page : `?series=${s.key}#latest`;
          return `      <a class="series" href="${all}">\n        <h3>${s.name}</h3>\n        <p class="dek">${s.dek}</p>\n` +
            `        <span class="more-link">All ${mine.length} →</span>\n      </a>`;
        }).join("\n") + `\n    </div>\n  </section>`;
    }
    h = fill(h, "series", body);
  }
  out[page.file] = h;
}

// Check the Take series page: every Check the Take card, links one folder up.
{
  const f = "nba/check-the-take/index.html";
  const cards = lists.nba.filter((c) => c.series === "check-the-take")
    .map((c) => "    " + c.html.replace(`href="${c.href}"`, `href="../${c.href}"`));
  out[f] = fill(get(f), "series-cards", cards.join("\n"), "    ");
}

// NBA page: Latest Tall Take box and the dashboards list.
{
  const f = "nba/index.html";
  const takes = read("nba/takes/index.html");
  const tk = takes.match(/<a class="take-card" href="([^"]+)">([\s\S]*?)<\/a>/);
  if (!tk) throw new Error("nba/takes/index.html: no take cards");
  const tDate = (text(tk[2].match(/<p class="kicker">([\s\S]*?)<\/p>/)[1]).match(/[A-Z][a-z]{2} \d{1,2}, \d{4}/) || [""])[0];
  const tTitle = text(tk[2].match(/<h2>([\s\S]*?)<\/h2>/)[1]);
  const tDek = text((tk[2].match(/<p class="dek">([\s\S]*?)<\/p>/) || [])[1] || "");
  // The two boxes sit side by side near the top of the page (Nov 8, 2026), so neither is buried under the story list; Dashboards on the
  // left since Dec 11, 2026 (Shawn).
  const take = `    <aside class="box" aria-labelledby="lt-h">\n      <p class="kicker" id="lt-h">Latest Tall Take · ${tDate}</p>\n` +
    `      <a class="box-title" href="takes/${tk[1]}">${tTitle}</a>\n` + (tDek ? `      <p class="dek">${tDek}</p>\n` : "") +
    `      <a class="more-link" href="takes/">All Tall Takes →</a>\n    </aside>`;
  let h = fill(get(f), "take", take, "    ");

  const dash = read("nba/dashboards/index.html");
  const items = [...dash.matchAll(/<a class="dash" href="([^"]+)">([\s\S]*?)<\/a>/g)].map((m) => ({
    href: path.posix.normalize("dashboards/" + m[1]), k: text(m[2].match(/<p class="kicker">([\s\S]*?)<\/p>/)[1]).split(" · ")[0], t: text(m[2].match(/<h2>([\s\S]*?)<\/h2>/)[1]) }));
  if (!items.length) throw new Error("nba/dashboards/index.html: no dashboard cards");
  const body = `    <aside class="box" aria-labelledby="dash-h">\n      <p class="kicker" id="dash-h">Dashboards · updated every morning</p>\n` +
    // Names only, no labels (Shawn, Dec 11, 2026: "if we're going to have a description, let's make it descriptive", and space matters
    // more). The order is the cards' order on nba/dashboards/: last night, the league, teams, then players.
    `      <ul class="mini tight">\n` + items.map((x) => `        <li><a href="${x.href}"><span class="t">${x.t}</span></a></li>`).join("\n") + `\n      </ul>` + `\n      <a class="more-link" href="dashboards/">All NBA dashboards →</a>\n    </aside>`;
  out[f] = fill(h, "dashboards", body, "    ");
}

// Home: one door per topic page, newest three pieces each.
{
  const f = "index.html";
  // Home lead and "Also new" (redesign, Dec 11, 2026; replaces the Featured visual pill). The lead is the newest
  // showpiece ("Featured visual") on any topic page, with its headline, summary and its card's chart drawn large. Beside it,
  // "Also new": the five newest other pieces from every topic page, numbered, newest first. A showpiece lead links the
  // featured/ page under it (Dec 13, 2026).
  const link = (p, c) => (p.key === "stories" ? c.href.replace(/^\.\.\//, "") : p.dir + c.href);
  const label = (p, c) => {
    const series = Object.fromEntries((SERIES[p.key] || []).map((x) => [x.key, x.one]));
    const topic = p.key === "stories" ? (TOPIC_NAMES[c.topic] || c.topic) : p.name;
    const one = series[c.series];
    return `${one && one !== "Story" ? `${topic} · ${one}` : topic} · ${c.evergreen ? "Updated " : ""}${c.date}`;
  };
  // The summary's first sentence. A period after an abbreviation ("Dec. 21", "Nov. 13", "U.S.") doesn't end it.
  const firstSentence = (h) => {
    const d = text((h.match(/<p class="dek">([\s\S]*?)<\/p>/) || [])[1] || "");
    const re = /[.?!](?=\s+\S|$)/g; let m;
    while ((m = re.exec(d))) {
      const before = d.slice(0, m.index).split(/\s+/).pop();
      if (m[0] === "." && /^(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec|St|Mr|Mrs|Dr|vs|U\.S|No)$/i.test(before)) continue;
      return d.slice(0, m.index + 1);
    }
    return d;
  };
  const all = PAGES.flatMap((p) => lists[p.key].map((c) => ({ p, c }))).sort((x, y) => y.c.t - x.c.t);
  const leadItem = all.find((x) => x.c.series === "showpiece") || all[0];
  let lead = "";
  if (leadItem) {
    const { p, c } = leadItem;
    const spark = (c.html.match(/<div class="spark"[^>]*>\s*(<svg[\s\S]*?<\/svg>)\s*<\/div>/) || [])[1] || "";
    const dek = text((c.html.match(/<p class="dek">([\s\S]*?)<\/p>/) || [])[1] || "");
    lead = `    <article class="lead">\n      <p class="lead-k">${c.series === "showpiece" ? "Featured visual" : label(p, c)} · ${c.date}</p>\n` +
      `      <h2><a href="${link(p, c)}">${c.title}</a></h2>\n      <p class="lead-dek">${dek}</p>\n` +
      (spark ? `      <a class="lead-chart" href="${link(p, c)}" aria-hidden="true" tabindex="-1">${spark}</a>\n` : "") +
      `      <p class="lead-links"><a class="go" href="${link(p, c)}">Open it →</a>` +
      (c.series === "showpiece" ? `<a class="go" href="featured/">All featured visuals →</a>` : "") + `</p>\n    </article>`;
  }
  out[f] = fill(get(f), "featured", lead, "    ");
  const top = all.filter((x) => x !== leadItem).slice(0, 5);
  // Nothing listed twice (Nov 8, 2026 rule): the topic columns below skip what the lead and Also new already show.
  const onTop = new Set([leadItem, ...top].filter(Boolean).map((x) => x.c));
  const news = top.map(({ p, c }, i) =>
    `      <li><a href="${link(p, c)}"><span class="n" aria-hidden="true">${i + 1}</span><span class="k">${label(p, c)}</span><span class="t">${c.title}</span><span class="d">${firstSentence(c.html)}</span></a></li>`).join("\n");
  out[f] = fill(out[f], "also-new", `    <ol class="also">\n${news}\n    </ol>`, "    ");
  const doors = PAGES.map((p) => {
    const series = Object.fromEntries((SERIES[p.key] || []).map((s) => [s.key, s.one]));
    // Three pieces per door, counting its daily pages (game summaries, weird stat, Almanac), so the doors stay even. homeSeries limits a
    // door to the series that draw new readers (NBA: focus stories, not Check the Take; Nov 8, 2026).
    const pool = (p.homeSeries ? lists[p.key].filter((c) => p.homeSeries.includes(c.series)) : lists[p.key]).filter((c) => !onTop.has(c));
    const extras = [].concat(p.extra || []);
    const items = pool.slice(0, 3 - extras.length).map((c) => ({
      href: p.key === "stories" ? c.href.replace(/^\.\.\//, "") : p.dir + c.href,
      k: `${series[c.series] || TOPIC_NAMES[c.topic] || c.topic} · ${c.evergreen ? "Updated " : ""}${c.date}`, t: c.title }));
    items.unshift(...extras);
    return `    <section class="door">\n      <h2><a href="${p.dir}">${p.name}</a></h2>\n      <p class="dek">${p.dek}</p>\n` +
      mini(items, "      ") + `\n      <a class="more-link" href="${p.dir}">All ${p.key === "nba" ? "NBA" : p.name.toLowerCase()} →</a>\n    </section>`;
  }).join("\n");
  out[f] = fill(out[f], "doors", doors, "    ");
}

// Featured visuals page (featured/, Dec 13, 2026): every showpiece card on any topic page (data-series="showpiece"),
// newest first, with the still picture of its chart (the page's <img id="still">) and its card's summary. The
// showpieces stay under their topics; this page only links them. A showpiece on stories/ carries the same data-series.
{
  const f = "featured/index.html";
  const link = (p, c) => (p.key === "stories" ? c.href.replace(/^\.\.\//, "") : p.dir + c.href);
  const pieces = PAGES.flatMap((p) => lists[p.key].filter((c) => c.series === "showpiece").map((c) => ({ p, c })))
    .sort((x, y) => y.c.t - x.c.t);
  if (!pieces.length) throw new Error("featured/index.html: no showpiece cards on the topic pages");
  const items = pieces.map(({ p, c }, i) => {
    const href = "../" + link(p, c);
    const page = read(path.join(link(p, c), "index.html"));
    const img = page.match(/<img id="still" src="([^"]+)" width="(\d+)" height="(\d+)"/);
    if (!img) throw new Error(`${link(p, c)}: no <img id="still" src=… width=… height=…> to show on the featured page`);
    const dek = text((c.html.match(/<p class="dek">([\s\S]*?)<\/p>/) || [])[1] || "");
    const topic = p.key === "stories" ? (TOPIC_NAMES[c.topic] || c.topic) : p.name;
    return `      <li class="fv">\n        <a class="fv-pic" href="${href}" aria-hidden="true" tabindex="-1"><img src="${href}${img[1]}" width="${img[2]}" height="${img[3]}" alt=""${i ? ' loading="lazy"' : ""}></a>\n` +
      `        <div class="fv-text">\n          <p class="kicker">${topic} · ${c.evergreen ? "Updated " : ""}${c.date}</p>\n` +
      `          <h2><a href="${href}">${c.title}</a></h2>\n          <p class="dek">${dek}</p>\n          <a class="go" href="${href}">Open it →</a>\n        </div>\n      </li>`;
  });
  out[f] = fill(get(f), "featured-list", `    <ol class="fv-list">\n${items.join("\n")}\n    </ol>`, "    ");
}

let stale = 0;
for (const [f, s] of Object.entries(out)) {
  if (s === read(f)) continue;
  stale++;
  if (CHECK) console.log("out of date:", f);
  else { fs.writeFileSync(path.join(ROOT, f), s); console.log("updated:", f); }
}
for (const p of PAGES) console.log(`${p.file}: ${lists[p.key].length} cards, newest ${lists[p.key][0] ? lists[p.key][0].date : "-"}`);
if (CHECK && stale) { console.log("run node tools/build-hubs.js"); process.exit(1); }
if (!stale) console.log("everything up to date");
