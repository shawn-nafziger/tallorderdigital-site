/* Shawn's stats pages (nba/stats/): shared data loading, tables, "Chart this" and Compare picks.
   Data files are built each morning by nba-analytics/dashboards/stats/build.py. */
"use strict";
const ST = (() => {
  const ROOT = document.documentElement.dataset.statsRoot || "./";
  const cache = {};
  const TEAMS = { ATL: "Atlanta Hawks", BOS: "Boston Celtics", BKN: "Brooklyn Nets", CHA: "Charlotte Hornets", CHI: "Chicago Bulls",
    CLE: "Cleveland Cavaliers", DAL: "Dallas Mavericks", DEN: "Denver Nuggets", DET: "Detroit Pistons", GSW: "Golden State Warriors",
    HOU: "Houston Rockets", IND: "Indiana Pacers", LAC: "LA Clippers", LAL: "Los Angeles Lakers", MEM: "Memphis Grizzlies",
    MIA: "Miami Heat", MIL: "Milwaukee Bucks", MIN: "Minnesota Timberwolves", NOP: "New Orleans Pelicans", NYK: "New York Knicks",
    OKC: "Oklahoma City Thunder", ORL: "Orlando Magic", PHI: "Philadelphia 76ers", PHX: "Phoenix Suns", POR: "Portland Trail Blazers",
    SAC: "Sacramento Kings", SAS: "San Antonio Spurs", TOR: "Toronto Raptors", UTA: "Utah Jazz", WAS: "Washington Wizards" };
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, el = document) => el.querySelector(s);

  async function get(name) {
    if (!cache[name]) cache[name] = fetch(`${ROOT}data/${name}.json`).then(r => { if (!r.ok) throw new Error(name); return r.json(); });
    return cache[name];
  }
  const manifest = () => get("manifest");
  const load = (kind, season) => get(`${kind}-${season}`);
  /** Rows as objects, with the player name filled in. */
  function objects(d) {
    return d.rows.map(a => { const o = {}; d.cols.forEach((c, i) => { o[c] = a[i]; }); if ("p" in o) o.name = d.names[o.p]; return o; });
  }

  // ---------- formatting ----------
  const FMT = {
    pct: v => v == null ? "–" : v.toFixed(1),
    d1: v => v == null ? "–" : v.toFixed(1),
    d0: v => v == null ? "–" : Math.round(v).toLocaleString(),
    sgn: v => v == null ? "–" : (v > 0 ? "+" : "") + v.toFixed(1),
    sgn0: v => v == null ? "–" : (v > 0 ? "+" : "") + Math.round(v).toLocaleString(),
    int: v => v == null ? "–" : String(v),
  };
  const fmt = (c, v) => (FMT[c.f || "d1"])(v);

  // ---------- regulars and percentiles ----------
  /** One row per player for percentiles: the combined row for traded players, otherwise his only row. */
  function perPlayer(rows) { return rows.filter(r => r.comb || !rows.__multi?.has(r.p)); }
  function markMulti(rows) { rows.__multi = new Set(rows.filter(r => r.comb).map(r => r.p)); return rows; }
  /** Regulars: 12+ minutes a game in 20+ games (in a season still going: a quarter of the team games so far, at least 5). */
  function regulars(rows, teamGames) {
    const gmin = teamGames >= 80 ? 20 : Math.max(5, Math.round(teamGames / 4));
    return { gmin, list: perPlayer(rows).filter(r => r.g >= gmin && r.mpg >= 12) };
  }
  /** Percentile ("better than N% of regulars") for column c. */
  function percentile(list, c, v) {
    if (v == null) return null;
    const vals = list.map(r => r[c.k]).filter(x => x != null);
    if (!vals.length) return null;
    const better = vals.filter(x => (c.lower ? x > v : x < v)).length;
    const same = vals.filter(x => x === v).length;
    return Math.min(99, Math.round(100 * (better + same / 2) / vals.length));
  }
  function median(list, k) {
    const v = list.map(r => r[k]).filter(x => x != null).sort((a, b) => a - b);
    if (!v.length) return null;
    const m = v.length >> 1;
    return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
  }

  // ---------- column menu (Sort / Chart this) ----------
  let menu = null;
  function closeMenu() { if (menu) { menu.remove(); menu = null; } }
  document.addEventListener("click", e => { if (menu && !menu.contains(e.target) && !e.target.closest("th button")) closeMenu(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { closeMenu(); closeChart(); } });
  function columnMenu(btn, c, actions) {
    closeMenu();
    menu = document.createElement("div");
    menu.className = "colmenu";
    menu.innerHTML = `<b>${esc(c.label)}</b>${c.tip ? `<p>${esc(c.tip)}</p>` : ""}` +
      actions.map((a, i) => `<button type="button" data-i="${i}">${esc(a[0])}</button>`).join("");
    document.body.appendChild(menu);
    const r = btn.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(scrollX + r.left, scrollX + innerWidth - menu.offsetWidth - 8)) + "px";
    menu.style.top = (scrollY + r.bottom + 4) + "px";
    menu.addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if (b) { const f = actions[+b.dataset.i][1]; closeMenu(); f(); } });
    menu.querySelector("button")?.focus();
  }

  // ---------- tables ----------
  /** Renders rows into el. opts: cols, rows, sort {k, dir}, onSort, onChart, rowHtml (first cells), limit, hi (row => bool), pct (col => percentile fn). */
  function table(el, o) {
    const head = `<tr>${o.lead.map(h => `<th class="l">${h}</th>`).join("")}${o.cols.map((c, i) =>
      `<th class="${o.sort.k === c.k ? "on" : ""}"><button type="button" data-c="${i}" title="${esc(c.tip || c.label)}">${esc(c.label)}${o.sort.k === c.k ? (o.sort.dir < 0 ? " ↓" : " ↑") : ""}</button></th>`).join("")}</tr>`;
    const shown = o.rows.slice(0, o.limit);
    const body = shown.map(r => `<tr class="${o.hi && o.hi(r) ? "hi" : ""}">${o.rowHtml(r)}${o.cols.map(c => {
      const v = r[c.k]; const p = o.pct ? o.pct(c, r) : null;
      return `<td>${fmt(c, v)}${p != null ? `<span class="pc">${p}</span>` : ""}</td>`; }).join("")}</tr>`).join("");
    el.innerHTML = `<div class="tbl-wrap"><table class="st"><thead>${head}</thead><tbody>${body}</tbody></table></div>` +
      (o.rows.length > o.limit ? `<button type="button" class="btn more" data-more>Show ${Math.min(100, o.rows.length - o.limit)} more (of ${o.rows.length.toLocaleString()})</button>` : "");
    el.querySelectorAll("th button[data-c]").forEach(b => b.addEventListener("click", () => {
      const c = o.cols[+b.dataset.c];
      columnMenu(b, c, [
        [c.lower ? "Sort lowest first (best)" : "Sort highest first", () => o.onSort(c.k, c.lower ? 1 : -1)],
        [c.lower ? "Sort highest first" : "Sort lowest first", () => o.onSort(c.k, c.lower ? -1 : 1)],
        ["Chart this", () => o.onChart(c)],
      ]);
    }));
    el.querySelector("[data-more]")?.addEventListener("click", () => o.onMore());
  }
  function sortRows(rows, k, dir) {
    return rows.slice().sort((a, b) => {
      const x = a[k], y = b[k];
      if (x == null && y == null) return 0;
      if (x == null) return 1;
      if (y == null) return -1;
      return typeof x === "string" ? dir * x.localeCompare(y) : dir * (x - y);
    });
  }

  // ---------- Chart this ----------
  let panel = null;
  function closeChart() { if (panel) { panel.remove(); panel = null; document.body.style.overflow = ""; } }
  /** spec: {title, note, col, items:[{id, label, sub, r (row)}], cols (for "compare with"), refs: [{v, label}], hiFind (row => bool), labelOf(r)} */
  function chart(spec) {
    closeChart();
    const st = { n: spec.keepOrder ? 9999 : 25, dir: spec.keepOrder ? 0 : spec.col.lower ? 1 : -1, vs: spec.vs || "", q: "" };
    panel = document.createElement("div");
    panel.className = "chartpanel";
    panel.innerHTML = `<div class="chartbox" role="dialog" aria-modal="true" aria-label="Chart">
      <header><div><h2 class="ct"></h2><p class="note cn"></p></div><button type="button" class="x" aria-label="Close chart">×</button></header>
      <div class="controls">
        <label class="ctl"><span>Order</span><select class="co">${spec.keepOrder ? `<option value="keep" selected>${esc(spec.keepOrder)}</option>` : ""}<option value="best">${spec.col.lower ? "Lowest first (best)" : "Highest first"}</option><option value="worst">${spec.col.lower ? "Highest first" : "Lowest first"}</option></select></label>
        <label class="ctl"><span>Show</span><select class="cnum"><option>10</option><option${spec.keepOrder ? "" : " selected"}>25</option><option>50</option><option value="9999"${spec.keepOrder ? " selected" : ""}>All</option></select></label>
        <label class="ctl"><span>Compare with (scatter)</span><select class="cvs"><option value="">Nothing: ranked bars</option>${(spec.cols || []).filter(c => c.k !== spec.col.k).map(c => `<option value="${c.k}">${esc(c.label)}</option>`).join("")}</select></label>
        <label class="ctl"><span>Highlight</span><input type="search" class="cq" placeholder="Name or team"></label>
      </div>
      <div class="cbody"></div>
      <div class="legend cleg"></div></div>`;
    document.body.appendChild(panel);
    document.body.style.overflow = "hidden";
    panel.addEventListener("click", e => { if (e.target === panel || e.target.closest(".x")) closeChart(); });
    $(".co", panel).onchange = e => { st.dir = e.target.value === "keep" ? 0 : (e.target.value === "best") === !spec.col.lower ? -1 : 1; draw(); };
    $(".cnum", panel).onchange = e => { st.n = +e.target.value; draw(); };
    $(".cvs", panel).value = st.vs;
    $(".cvs", panel).onchange = e => { st.vs = e.target.value; draw(); };
    $(".cq", panel).oninput = e => { st.q = e.target.value.trim().toLowerCase(); draw(); };
    new ResizeObserver(() => panel && st.vs && draw()).observe($(".cbody", panel));
    draw();
    $(".x", panel).focus();

    function hit(it) { return (st.q && (it.label + " " + (it.sub || "")).toLowerCase().includes(st.q)) || (spec.hiFind && spec.hiFind(it)); }
    function draw() {
      const c = spec.col;
      $(".ct", panel).textContent = st.vs ? `${c.label} vs ${spec.cols.find(x => x.k === st.vs).label}` : c.label;
      $(".cn", panel).textContent = spec.note || "";
      const items = spec.items.filter(it => it.r[c.k] != null);
      if (!st.vs) {
        const sorted = st.dir ? items.slice().sort((a, b) => st.dir * (a.r[c.k] - b.r[c.k])) : items.slice();
        const show = sorted.slice(0, st.n);
        const extra = items.filter(it => hit(it) && !show.includes(it));
        const all = show.concat(extra);
        const vals = all.map(it => it.r[c.k]).concat((spec.refs || []).map(x => x.v).filter(v => v != null));
        const lo = Math.min(0, ...vals), hi = Math.max(0, ...vals), span = (hi - lo) || 1;
        const x = v => 100 * (v - lo) / span;
        $(".cbody", panel).innerHTML = `<div class="bars">${all.map(it => {
          const v = it.r[c.k], a = Math.min(x(0), x(v)), w = Math.abs(x(v) - x(0));
          const refs = (it.refs || spec.refs || []).filter(rf => rf.v != null).map(rf => `<span class="ref" style="left:${x(rf.v)}%" title="${esc(rf.label)}"></span>`).join("");
          return `<div class="bar ${hit(it) ? "hi" : ""}"><span class="lbl" title="${esc(it.label)}">${esc(it.label)}${it.sub ? `<small>${esc(it.sub)}</small>` : ""}</span>
            <span class="track"><span class="fill" style="left:${a}%;width:${Math.max(.5, w)}%"></span>${lo < 0 ? `<span class="neg" style="left:${x(0)}%"></span>` : ""}${refs}</span>
            <span class="val">${fmt(c, v)}</span></div>`; }).join("")}</div>` +
          (extra.length ? `<p class="note">Highlighted rows outside the top ${st.n} are added at the bottom.</p>` : "");
        $(".cleg", panel).innerHTML = (spec.refs || []).filter(r => r.v != null).map(r => `<span>Dashed line: ${esc(r.label)} (${fmt(c, r.v)})</span>`).join("") +
          (spec.legend ? spec.legend.map(l => `<span>${esc(l)}</span>`).join("") : "");
      } else {
        scatter(items, c, spec.cols.find(k => k.k === st.vs));
      }
    }
    function scatter(items, cy, cx) {
      const pts = items.filter(it => it.r[cx.k] != null);
      const host = $(".cbody", panel);
      host.innerHTML = `<div class="scatter"><svg aria-label="Scatter chart"></svg></div>`;
      const svg = $("svg", host), W = svg.clientWidth || 800, H = svg.clientHeight || 500, m = { l: 52, r: 16, t: 14, b: 40 };
      const xs = pts.map(p => p.r[cx.k]), ys = pts.map(p => p.r[cy.k]);
      const pad = (a, b) => { const d = (b - a) || 1; return [a - d * .05, b + d * .05]; };
      const [x0, x1] = pad(Math.min(...xs), Math.max(...xs)), [y0, y1] = pad(Math.min(...ys), Math.max(...ys));
      const X = v => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r), Y = v => H - m.b - (v - y0) / (y1 - y0) * (H - m.t - m.b);
      const mx = median(pts.map(p => p.r), cx.k), my = median(pts.map(p => p.r), cy.k);
      const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
      const ticks = (a, b) => { const s = Math.pow(10, Math.floor(Math.log10((b - a) / 4))); const st2 = [1, 2, 5, 10].map(k => k * s).find(k => (b - a) / k <= 6); const out = []; for (let v = Math.ceil(a / st2) * st2; v <= b; v += st2) out.push(+v.toFixed(6)); return out; };
      const hiPts = pts.filter(hit), lo = pts.filter(p => !hit(p));
      const dot = (p, on) => `<circle cx="${X(p.r[cx.k])}" cy="${Y(p.r[cy.k])}" r="${on ? 6 : 3.5}" fill="${on ? css("--amber") : css("--ghost")}" ${on ? `stroke="${css("--surface")}" stroke-width="1.5"` : `fill-opacity=".75"`}><title>${esc(p.label)}${p.sub ? " · " + esc(p.sub) : ""}: ${fmt(cx, p.r[cx.k])}, ${fmt(cy, p.r[cy.k])}</title></circle>`;
      svg.innerHTML =
        ticks(x0, x1).map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="${m.t}" y2="${H - m.b}" stroke="${css("--rule")}"/><text x="${X(v)}" y="${H - m.b + 16}" font-size="11" text-anchor="middle" fill="${css("--ink-3")}" font-family="${css("--font-data")}">${v}</text>`).join("") +
        ticks(y0, y1).map(v => `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${css("--rule")}"/><text x="${m.l - 6}" y="${Y(v) + 4}" font-size="11" text-anchor="end" fill="${css("--ink-3")}" font-family="${css("--font-data")}">${v}</text>`).join("") +
        `<line x1="${X(mx)}" x2="${X(mx)}" y1="${m.t}" y2="${H - m.b}" stroke="${css("--navy")}" stroke-dasharray="4 3" stroke-width="1.5"/>
         <line x1="${m.l}" x2="${W - m.r}" y1="${Y(my)}" y2="${Y(my)}" stroke="${css("--navy")}" stroke-dasharray="4 3" stroke-width="1.5"/>
         <text x="${(m.l + W - m.r) / 2}" y="${H - 6}" font-size="12" text-anchor="middle" fill="${css("--ink-2")}">${esc(cx.label)}${cx.lower ? " (lower is better)" : ""} →</text>
         <text transform="translate(14 ${(m.t + H - m.b) / 2}) rotate(-90)" font-size="12" text-anchor="middle" fill="${css("--ink-2")}">${esc(cy.label)}${cy.lower ? " (lower is better)" : ""} →</text>` +
        lo.map(p => dot(p, false)).join("") + hiPts.map(p => dot(p, true)).join("") +
        hiPts.slice(0, 40).map(p => `<text x="${X(p.r[cx.k]) + 9}" y="${Y(p.r[cy.k]) + 4}" font-size="12" font-weight="600" fill="${css("--ink")}" paint-order="stroke" stroke="${css("--surface")}" stroke-width="3">${esc(p.label)}</text>`).join("");
      $(".cleg", panel).innerHTML = `<span>Dashed lines: the middle value (median) of the ${pts.length} shown on each axis, splitting the chart into four corners.</span>
        <span>Gray dots: every row in your current filters. Orange: highlighted (type a name above${spec.hiFind ? ", or your compare picks" : ""}). Hover a dot for its numbers.</span>`;
    }
  }

  // ---------- Compare picks (kept in this browser; also in the compare page address) ----------
  const PKEY = "tod-stats-compare";
  const picks = {
    all() { try { return JSON.parse(localStorage.getItem(PKEY) || "[]"); } catch (e) { return []; } },
    save(a) { try { localStorage.setItem(PKEY, JSON.stringify(a.slice(0, 5))); } catch (e) {} },
    has(season, name, team) { return this.all().some(p => p.season === season && p.name === name && p.team === team); },
    toggle(season, name, team) {
      let a = this.all();
      if (this.has(season, name, team)) a = a.filter(p => !(p.season === season && p.name === name && p.team === team));
      else { if (a.length >= 5) a.shift(); a.push({ season, name, team }); }
      this.save(a); return a;
    },
  };

  function seasonSelect(el, m, cur, filter) {
    const list = m.seasons.filter(s => !filter || filter(s)).map(s => s.season).reverse();
    el.innerHTML = list.map(s => `<option value="${s}"${s === cur ? " selected" : ""}>${s}${s === m.current ? " (this season)" : ""}</option>`).join("");
    return list.includes(cur) ? cur : list[0];
  }
  function teamSelect(el, teams, cur) {
    el.innerHTML = `<option value="">All teams</option>` + teams.slice().sort((a, b) => TEAMS[a]?.localeCompare(TEAMS[b] || b) || 0)
      .map(t => `<option value="${t}"${t === cur ? " selected" : ""}>${esc(TEAMS[t] || t)}</option>`).join("");
  }
  /** Read/write simple page state in the address (?season=2024-25&team=OKC ...), so a view can be bookmarked. */
  function qs() { return Object.fromEntries(new URLSearchParams(location.search)); }
  function setQs(o) {
    const u = new URLSearchParams(); Object.entries(o).forEach(([k, v]) => { if (v !== "" && v != null && v !== false) u.set(k, v); });
    history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : "") + location.hash);
  }
  function through(m, season) { const s = m.seasons.find(x => x.season === season); return s ? s.through : ""; }
  function niceDate(s) { if (!s) return ""; const [y, mo, d] = s.split("-").map(Number); return new Date(y, mo - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }

  // ---------- player columns (players and compare pages) ----------
  const G = (group, cols) => cols.map(c => Object.assign({ group }, c));
  const PCOLS = [].concat(
    G("Basics", [{ k: "g", label: "Games", f: "int" }, { k: "mpg", label: "Min / game" }, { k: "min", label: "Minutes", f: "d0" },
      { k: "ppg", label: "Points / game" }, { k: "rpg", label: "Rebounds / game" }, { k: "apg", label: "Assists / game" }]),
    G("Shooting", [{ k: "fg", label: "FG%", f: "pct" }, { k: "fg3", label: "3P%", f: "pct" }, { k: "ft", label: "FT%", f: "pct" },
      { k: "efg", label: "eFG%", f: "pct", tip: "(FGM + 0.5 × 3PM) ÷ FGA: shooting, with a made 3 worth 1.5 makes." },
      { k: "ts", label: "TS%", f: "pct", tip: "Points ÷ (2 × (FGA + 0.44 × FTA)): scoring efficiency, free throws included." },
      { k: "par3", label: "3PA rate", f: "pct", tip: "Share of field-goal attempts that are threes (3PA ÷ FGA)." },
      { k: "ftr", label: "FT rate", f: "pct", tip: "FTr = FTA ÷ FGA (free-throw attempts per shot), not FT ÷ FGA." }]),
    G("Usage", [{ k: "usg", label: "Usage (NBA)", f: "pct", tip: "The NBA's own usage (possessions he finished while on the floor), minutes-weighted. Only 2025-26 and this season." },
      { k: "usg_est", label: "Usage (estimated)", f: "pct", tip: "Class 2's box-score estimate: (FGA + 0.44 × FTA + TOV) × (team minutes ÷ 5) ÷ (minutes × team (FGA + 0.44 × FTA + TOV)). Same as Basketball Reference's USG%. Use this one to compare across seasons." }]),
    G("Advanced", [{ k: "ast", label: "AST%", f: "pct", tip: "Share of teammates' made shots he assisted while on the floor (Basketball Reference's formula)." },
      { k: "tov", label: "TOV%", f: "pct", lower: true, tip: "Turnovers ÷ (FGA + 0.44 × FTA + TOV): share of the plays he finishes that end in a turnover. Lower is better." },
      { k: "orb", label: "ORB%", f: "pct", tip: "Share of available offensive rebounds he grabbed while on the floor." },
      { k: "drb", label: "DRB%", f: "pct", tip: "Share of available defensive rebounds he grabbed while on the floor." },
      { k: "stl", label: "STL%", f: "pct", tip: "Share of opponent possessions ending in his steal while on the floor." },
      { k: "blk", label: "BLK%", f: "pct", tip: "Share of opponent field-goal attempts he blocked (all FGA, as in class 2; Basketball Reference uses two-point attempts only, so theirs is higher)." }]),
    G("All-in-one", [{ k: "per", label: "PER", tip: "Player Efficiency Rating (Hollinger), Basketball Reference's method; league average 15." },
      { k: "gmsc", label: "Game Score / game", tip: "Hollinger's Game Score, averaged over his games." },
      { k: "pm", label: "+/− total", f: "sgn0", tip: "Plus-minus, summed over the season. Mostly noise game to game." }]),
    G("Per 36", [{ k: "pts36", label: "Pts / 36" }, { k: "reb36", label: "Reb / 36" }, { k: "ast36", label: "Ast / 36" },
      { k: "stl36", label: "Stl / 36" }, { k: "blk36", label: "Blk / 36" }, { k: "tov36", label: "TOV / 36", lower: true }, { k: "fg336", label: "3PM / 36" }]),
    G("Per 100", [{ k: "pts100", label: "Pts / 100", tip: "Per 100 team possessions while he played (team possessions × his share of the minutes)." },
      { k: "reb100", label: "Reb / 100" }, { k: "ast100", label: "Ast / 100" }, { k: "stl100", label: "Stl / 100" },
      { k: "blk100", label: "Blk / 100" }, { k: "tov100", label: "TOV / 100", lower: true }, { k: "fg3100", label: "3PM / 100" }]));
  const GROUPS = ["Basics", "Shooting", "Usage", "Advanced", "All-in-one", "Per 36", "Per 100"];

  return { PCOLS, GROUPS, TEAMS, esc, $, manifest, load, objects, fmt, FMT, markMulti, perPlayer, regulars, percentile, median, table, sortRows,
           chart, closeChart, picks, seasonSelect, teamSelect, qs, setQs, through, niceDate, columnMenu };
})();
