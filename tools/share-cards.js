/*
 * Builds the 1200x630 link-preview images (LinkedIn, X, Slack, iMessage).
 * Claude runs this; Shawn doesn't need to.
 *
 *   node tools/share-cards.js                 (every card)
 *   node tools/share-cards.js nba/dashboards  (only cards whose output path starts with this)
 *
 * Needs Playwright (Chromium) and these fonts installed locally: Barlow Semi
 * Condensed, IBM Plex Sans, IBM Plex Mono. Look at
 * the PNGs before committing: a missing font silently falls back.
 */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
// Playbook palette (Oct 29, 2026), dark theme: Deep background, Paper text, Stone secondary, Sky comparison, Orange signal
const C = { ink: "#03222c", mist: "#f3f4ef", orange: "#f99a2b", slateDark: "#3a5762", sky: "#7fc4d6", sub: "#dddad3", rule: "#1e3a44", logo2: "#7fc4d6", logo3: "#4f8d9e", logo4: "#2e6272" };

const mark = (h) => `<svg width="${h}" height="${h}" viewBox="0 0 100 100">
  <rect x="6" y="6" width="18" height="88" rx="3" fill="${C.orange}"/>
  <rect x="30" y="50" width="18" height="44" rx="3" fill="${C.logo2}"/>
  <rect x="54" y="60" width="18" height="34" rx="3" fill="${C.logo3}"/>
  <rect x="78" y="70" width="18" height="24" rx="3" fill="${C.logo4}"/></svg>`;

const lockup = (h) => `<div class="lockup" style="--h:${h}px">${mark(h)}<div class="wm"><b>Tall Order</b><span>Digital</span></div></div>`;

const base = `<style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; background: ${C.ink}; color: ${C.mist}; font-family: "IBM Plex Sans"; overflow: hidden; }
  .lockup { display: flex; align-items: center; gap: calc(var(--h) * .24); }
  .wm { display: grid; font-family: "Barlow Semi Condensed"; text-transform: uppercase; line-height: 1; }
  .wm b { font-weight: 700; font-size: calc(var(--h) * .5); letter-spacing: .01em; }
  .wm span { font-weight: 600; font-size: calc(var(--h) * .17); letter-spacing: .52em; color: ${C.sub}; margin: calc(var(--h) * .05) 0 0 calc(var(--h) * .06); }
  .url { font: 500 22px "IBM Plex Mono"; color: ${C.sub}; letter-spacing: .02em; }
</style>`;

function storyCard(curve) {
  const W = 380, H = 250, P = 10;
  const x = (k) => P + (k - 1) * (W - 2 * P) / 40, y = (v) => H - 30 - v * (H - 60);
  const d = "M" + curve.map((r) => `${x(r.k).toFixed(1)},${y(r.net).toFixed(1)}`).join(" L");
  const hit = curve.find((r) => r.net >= 0.7);
  return `${base}<style>
    .wrap { position: absolute; inset: 64px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 48px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 22px; }
    h1 { font: 700 62px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .chart text { font-family: "IBM Plex Mono"; font-size: 17px; fill: ${C.sub}; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 26px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">NBA · The Early-Season Mirage</p><h1>Wait about ${hit.k} games before trusting an NBA team's start</h1>
      <p class="dek">Four games in, how much a team outscores its opponents is mostly luck.</p></div>
    <svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <line x1="${P}" x2="${W - P}" y1="${y(0.7)}" y2="${y(0.7)}" stroke="${C.rule}" stroke-width="2" stroke-dasharray="6 6"/>
      <text x="${W - P}" y="${y(0.7) - 12}" text-anchor="end">0.7 = good guide</text>
      <path d="${d}" fill="none" stroke="${C.sky}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${x(hit.k)}" cy="${y(hit.net)}" r="10" fill="${C.orange}"/>
      <text x="${x(hit.k)}" y="${y(hit.net) + 38}" text-anchor="middle" style="fill:${C.mist}">game ${hit.k}</text>
      <text x="${P}" y="${H - 2}">game 1</text><text x="${W - P}" y="${H - 2}" text-anchor="end">game 41</text>
    </svg>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function shotDietCard(curve) {
  const W = 380, H = 250, P = 10;
  const x = (k) => P + (k - 1) * (W - 2 * P) / (curve.length - 1), y = (v) => H - 30 - Math.max(-0.1, v) * (H - 60);
  const d = (key) => "M" + curve.map((r) => `${x(r.k).toFixed(1)},${y(r[key]).toFixed(1)}`).join(" L");
  const a4 = curve[3];
  return `${base}<style>
    .wrap { position: absolute; inset: 64px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 48px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 22px; }
    h1 { font: 700 62px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .chart text { font-family: "IBM Plex Mono"; font-size: 17px; fill: ${C.sub}; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 26px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">NBA · The Shot Diet</p><h1>One week in, how often teams shoot threes is real. Their accuracy isn't.</h1>
      <p class="dek">A cold shooting start means little. Detroit and Dallas really do shoot more threes.</p></div>
    <svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <path d="${d("p3")}" fill="none" stroke="${C.slateDark}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${d("r3")}" fill="none" stroke="${C.orange}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
      <line x1="${x(4)}" x2="${x(4)}" y1="20" y2="${H - 30}" stroke="${C.rule}" stroke-width="2" stroke-dasharray="6 6"/>
      <circle cx="${x(4)}" cy="${y(a4.r3)}" r="9" fill="${C.orange}"/><circle cx="${x(4)}" cy="${y(a4.p3)}" r="9" fill="${C.slateDark}"/>
      <text x="${W - P}" y="${y(curve[curve.length - 1].r3) - 14}" text-anchor="end" style="fill:${C.mist}">where they shoot</text>
      <text x="${W - P}" y="${y(curve[curve.length - 1].p3) + 52}" text-anchor="end">whether it goes in</text>
      <text x="${x(4) + 12}" y="${H - 2}">game 4</text><text x="${W - P}" y="${H - 2}" text-anchor="end">game 20</text>
    </svg>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function roleCallCard(stab) {
  const rows = stab.map((s) => `<div class="rb"><span>${s.label}</span><i><b style="width:${Math.max(0, s.r) * 100}%;background:${s.group === "role" ? C.orange : C.slateDark}"></b></i><em>${s.r.toFixed(2)}</em></div>`).join("");
  return `${base}<style>
    .wrap { position: absolute; inset: 64px 72px 56px; display: grid; grid-template-columns: 1fr 430px; grid-template-rows: 1fr auto; column-gap: 48px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 22px; }
    h1 { font: 700 62px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .bars { align-self: center; display: grid; gap: 14px; }
    .rb { display: grid; grid-template-columns: 190px 1fr 50px; align-items: center; gap: 12px; font: 400 18px "IBM Plex Sans"; color: ${C.sub}; }
    .rb i { height: 14px; background: ${C.rule}; border-radius: 3px; position: relative; }
    .rb b { position: absolute; inset: 0 auto 0 0; border-radius: 3px; }
    .rb em { font: 500 18px "IBM Plex Mono"; font-style: normal; color: ${C.mist}; text-align: right; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 26px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">NBA · Role Call</p><h1>One week in, a player's role is real. His shooting isn't.</h1>
      <p class="dek">Minutes and how often the offense runs through a player settle within four games.</p></div>
    <div class="bars">${rows}</div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function newSpotsCard(pl) {
  const R = 15, pts = [30, 90, 150, 210, 270, 330].map((d) => [Math.cos(d * Math.PI / 180) * R, Math.sin(d * Math.PI / 180) * R]);
  const courtSvg = (hexes, total, label) => {
    const hx = hexes.map(([x, y, c]) => `<polygon points="${pts.map(([dx, dy]) => `${(x + dx).toFixed(1)},${(y + dy).toFixed(1)}`).join(" ")}" fill="${C.sky}" fill-opacity="${Math.max(0.12, Math.min(1, Math.sqrt(c / total / 0.06))).toFixed(2)}"/>`).join("");
    const c3 = Math.sqrt(237.5 ** 2 - 220 ** 2), ln = `stroke="${C.slateDark}" stroke-width="3" fill="none"`;
    return `<div class="ct"><p>${label}</p><svg viewBox="-250 -52 500 330">${hx}
      <rect x="-80" y="-47.5" width="160" height="190" ${ln}/><path d="M -60 142.5 A 60 60 0 0 0 60 142.5" ${ln}/>
      <line x1="-250" y1="-47.5" x2="250" y2="-47.5" ${ln}/><line x1="-220" y1="-47.5" x2="-220" y2="${c3}" ${ln}/><line x1="220" y1="-47.5" x2="220" y2="${c3}" ${ln}/>
      <path d="M -220 ${c3} A 237.5 237.5 0 0 0 220 ${c3}" ${ln}/><circle cx="0" cy="0" r="7.5" ${ln}/></svg></div>`;
  };
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr 470px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 20px; }
    h1 { font: 700 62px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 25px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .courts { align-self: center; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .ct p { font: 500 17px "IBM Plex Mono"; color: ${C.sub}; margin-bottom: 8px; }
    .ct svg { width: 100%; display: block; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">NBA · New Team, New Spots</p><h1>Stars on new teams are already shooting from new spots</h1>
      <p class="dek">${pl.name}'s shots, last season vs this one.</p></div>
    <div class="courts">${courtSvg(pl.hexl, pl.nl, "2025-26 · " + pl.from)}${courtSvg(pl.hexn, pl.n, "2026-27 · " + pl.t)}</div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function injuryCard(stars, med, slope) {
  const R = stars.filter((r) => r.ppg >= 25).sort((a, b) => b.diff - a.diff);
  const W = 430, row = 24, H = R.length * row + 34, ext = 26, x = (v) => 10 + (v + ext) / (2 * ext) * (W - 20);
  const rows = R.map((r, i) => {
    const y = 12 + i * row, clear = r.lo > 0 || r.hi < 0;
    return `<line x1="${x(r.lo)}" x2="${x(r.hi)}" y1="${y}" y2="${y}" stroke="${C.sky}" stroke-opacity=".3" stroke-width="9" stroke-linecap="round"/>
      <circle cx="${x(r.diff)}" cy="${y}" r="6.5" fill="${clear ? C.orange : C.slateDark}" stroke="${C.ink}" stroke-width="2"/>`;
  }).join("");
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 48px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 20px; }
    h1 { font: 700 62px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 25px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; } .chart p { font: 500 16px "IBM Plex Mono"; color: ${C.sub}; margin-bottom: 8px; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">NBA · The Injury Tax</p><h1>Without its 25-point scorer, a typical team plays like one ${Math.round(med * slope)} wins worse</h1>
      <p class="dek">Last season's with-and-without numbers. Haliburton is out again.</p></div>
    <div class="chart"><p>25-point scorers, 2025-26</p><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <line x1="${x(0)}" x2="${x(0)}" y1="0" y2="${H - 26}" stroke="${C.sub}" stroke-opacity=".5" stroke-width="2"/>${rows}
      <text x="${x(0)}" y="${H - 4}" text-anchor="middle" font-family="IBM Plex Mono" font-size="15" fill="${C.sub}">0</text>
      <text x="${W - 10}" y="${H - 4}" text-anchor="end" font-family="IBM Plex Mono" font-size="15" fill="${C.sub}">better with him →</text></svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function readyNowCard(D) {
  const W = 470, H = 330, m = { l: 34, r: 10, t: 10, b: 34 }, a0 = 18.5, a1 = 28.5;
  const x = (a) => m.l + (a - a0) / (a1 - a0) * (W - m.l - m.r), y = (v) => H - m.b - v / 40 * (H - m.t - m.b);
  const jit = (id) => ((id * 9301 + 49297) % 233280) / 233280 - 0.5;
  const pts = D.pts.filter((p) => p.age <= a1).map((p) => {
    const big = p.mpg >= D.model.big_mpg;
    return `<circle cx="${x(p.age + jit(p.id) * .6)}" cy="${y(p.mpg)}" r="${big ? 5.5 : 3.5}" fill="${big ? C.sky : C.slateDark}"/>`;
  }).join("");
  const me = D.me;
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 44px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 20px; }
    h1 { font: 700 62px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 25px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">NBA · Ready Now</p><h1>Lendeborg, 24, is playing star minutes. Rookies his age almost never do.</h1>
      <p class="dek">No rookie 23 or older has averaged 30 minutes over a season since 2020-21. He's at ${me.mpg}.</p></div>
    <div class="chart"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <rect x="${x(22.5)}" y="${m.t}" width="${W - m.r - x(22.5)}" height="${H - m.t - m.b}" fill="${C.sky}" fill-opacity=".08"/>
      <line x1="${m.l}" x2="${W - m.r}" y1="${y(30)}" y2="${y(30)}" stroke="${C.sub}" stroke-opacity=".5" stroke-dasharray="6 5" stroke-width="2"/>
      ${pts}
      <circle cx="${x(me.age)}" cy="${y(me.mpg)}" r="10" fill="${C.orange}" stroke="${C.ink}" stroke-width="3"/>
      <text x="${x(me.age) + 16}" y="${y(me.mpg) - 10}" font-family="IBM Plex Mono" font-size="17" font-weight="600" fill="${C.mist}">Lendeborg</text>
      <text x="${W - m.r - 4}" y="${y(30) + 22}" text-anchor="end" font-family="IBM Plex Mono" font-size="15" fill="${C.sub}">30 min a game</text>
      <text x="${(m.l + W - m.r) / 2}" y="${H - 6}" text-anchor="middle" font-family="IBM Plex Mono" font-size="15" fill="${C.sub}">age as a rookie →</text>
      <text x="${x(20)}" y="${H - 22}" text-anchor="middle" font-family="IBM Plex Mono" font-size="14" fill="${C.sub}">20</text>
      <text x="${x(24)}" y="${H - 22}" text-anchor="middle" font-family="IBM Plex Mono" font-size="14" fill="${C.sub}">24</text>
      <text x="${x(28)}" y="${H - 22}" text-anchor="middle" font-family="IBM Plex Mono" font-size="14" fill="${C.sub}">28</text></svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function takeHeatCard(D) {
  const c3 = Math.sqrt(237.5 ** 2 - 220 ** 2), Z = Object.fromEntries(D.mix.map((r) => [r.key, r]));
  const zone = (d) => `<path d="${d}" fill="${C.sky}" fill-opacity=".14" stroke="${C.ink}" stroke-width="5" fill-rule="evenodd"/>`;
  const lab = (k, x, y, name) => { const r = Z[k], big = r.tier === "big", gap = r.team - r.lg;
    return `<rect x="${x - 170}" y="${y - 34}" width="340" height="70" rx="10" fill="${C.ink}" fill-opacity=".92"/>
      ${big ? `<rect x="${x - 156}" y="${y + 9}" width="15" height="15" rx="3" fill="${C.orange}"/>` : ""}
      <text x="${x}" y="${y - 4}" text-anchor="middle" font-family="IBM Plex Mono" font-size="28" font-weight="600" fill="${C.mist}">${name} ${r.team.toFixed(1)}%</text>
      <text x="${x + (big ? 10 : 0)}" y="${y + 23}" text-anchor="middle" font-family="IBM Plex Mono" font-size="20" fill="${C.sub}">league ${r.lg.toFixed(1)}% (${gap > 0 ? "+" : "−"}${Math.abs(gap).toFixed(1)} pp)</text>`; };
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr 470px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 84px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 25px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .verdict { font: 600 22px "IBM Plex Mono"; color: ${C.mist}; margin-top: 18px; }
    .court { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Check the Take · NBA</p><h1>Is Miami just unlucky?</h1>
      <p class="dek">Miami's opponents take some of the league's hardest shots and make them anyway. Last season, that didn't last.</p>
      <p class="verdict">Verdict: holds up, on the part we can check</p></div>
    <div class="court"><svg width="470" height="400" viewBox="-250 -50 500 425">
      ${zone(`M -250 ${c3} L -220 ${c3} A 237.5 237.5 0 0 0 220 ${c3} L 250 ${c3} L 250 365 L -250 365 Z`)}
      ${zone(`M -220 -47.5 L -220 ${c3} A 237.5 237.5 0 0 0 220 ${c3} L 220 -47.5 Z M -80 -47.5 L -80 142.5 L 80 142.5 L 80 -47.5 Z`)}
      ${zone(`M -250 -47.5 L -250 ${c3} L -220 ${c3} L -220 -47.5 Z M 220 -47.5 L 220 ${c3} L 250 ${c3} L 250 -47.5 Z`)}
      ${zone("M -80 -47.5 L -80 142.5 L 80 142.5 L 80 -47.5 Z M -40 -47.5 L -40 0 A 40 40 0 0 0 40 0 L 40 -47.5 Z")}
      ${zone("M -40 -47.5 L -40 0 A 40 40 0 0 0 40 0 L 40 -47.5 Z")}
      <line x1="-250" y1="-47.5" x2="250" y2="-47.5" stroke="${C.sub}" stroke-width="3"/>
      <circle cx="0" cy="0" r="7.5" fill="none" stroke="${C.sub}" stroke-width="3"/>
      ${lab("rim", 0, 80, "Rim")}${lab("ab3", 0, 300, "Above-break 3")}
    </svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function takeLukaCard(D) {
  // Three luck-range rows: shot making vs an average shooter (this season, last season) and vs himself.
  const W = 470, x = (v) => 10 + (v + 5) * (W - 100) / 27, x0 = x(0);
  const rows = D.ranges.map((r, i) => { const y = 70 + i * 110, c = r.tier === "big" ? C.orange : C.slateDark;
    const lab = ["This season vs an average shooter", "Last season vs an average shooter", "This season vs himself"][i];
    return `<line x1="${x0}" x2="${x0}" y1="${y - 16}" y2="${y + 16}" stroke="${C.sub}" stroke-width="2"/><text x="0" y="${y - 26}" font-family="IBM Plex Mono" font-size="20" fill="${C.sub}">${lab}</text>
      <rect x="${x(r.v - 2 * r.se)}" y="${y - 10}" width="${x(r.v + 2 * r.se) - x(r.v - 2 * r.se)}" height="20" rx="10" fill="${C.sky}" fill-opacity=".28"/>
      <circle cx="${x(r.v)}" cy="${y}" r="13" fill="${c}" stroke="${C.ink}" stroke-width="3"/>
      <text x="${x(r.v + 2 * r.se) + 12}" y="${y + 8}" font-family="IBM Plex Mono" font-size="22" font-weight="600" fill="${C.mist}">${r.v > 0 ? "+" : "−"}${Math.abs(r.v).toFixed(1)}</text>`; }).join("");
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr 470px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 84px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 25px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .verdict { font: 600 22px/1.35 "IBM Plex Mono"; color: ${C.mist}; margin-top: 18px; }
    .chart { align-self: center; }
    .key { font: 500 18px "IBM Plex Mono"; color: ${C.sub}; margin-top: 6px; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Check the Take · NBA</p><h1>Is Luka unguardable?</h1>
      <p class="dek">A pundit calls him the MVP favorite. He carries the league's biggest load and makes shots others wouldn't.</p>
      <p class="verdict">Verdict: holds up. The leap from last season is too early to call</p></div>
    <div class="chart"><svg width="470" height="330" viewBox="0 0 470 330">
${rows}</svg>
      <p class="key">Points above an average shooter<br>line = 0 · band = luck range</p></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function surprisesCard(D) {
  // One row per type of pick: a filled dot for each surprise that held up, a hollow one for each that faded.
  const rows = D.kept.map((g, i) => { const y = 46 + i * 84, col = g.group === "Who plays" ? C.sky : C.mist;
    const dots = [...g.rows].sort((a, b) => (b.verdict === "Held up") - (a.verdict === "Held up")).map((r, j) => { const cx = 14 + j * 40;
      return r.verdict === "Held up" ? `<circle cx="${cx}" cy="${y + 26}" r="13" fill="${col}"/>`
        : `<circle cx="${cx}" cy="${y + 26}" r="11" fill="none" stroke="${C.sub}" stroke-width="3"/>`; }).join("");
    return `<text x="0" y="${y}" font-family="IBM Plex Mono" font-size="20" fill="${g.group === "Who plays" ? C.sky : C.sub}">${g.group}: ${g.held} of ${g.n} held up</text>${dots}`; }).join("");
  const held = D.kept.reduce((a, g) => a + g.held, 0), n = D.kept.reduce((a, g) => a + g.n, 0);
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr 440px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 84px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 25px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .verdict { font: 600 22px/1.35 "IBM Plex Mono"; color: ${C.mist}; margin-top: 18px; }
    .chart { align-self: center; }
    .key { font: 500 18px "IBM Plex Mono"; color: ${C.sub}; margin-top: 6px; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Check the Take · NBA</p><h1>Most early NBA surprises have faded</h1>
      <p class="dek">The Athletic named each team's biggest surprise on Nov. 13. Three weeks later, only ${held} of the ${n} we could check kept going.</p>
      <p class="verdict">Changes in who plays lasted best</p></div>
    <div class="chart"><svg width="440" height="350" viewBox="0 0 440 350">
${rows}</svg>
      <p class="key">Filled = held up · hollow = faded</p></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function takeKesslerCard(D) {
  // eFG% waterfall: league average + shot location (outlined: a choice) + finishing (gray, luck band) = Kessler.
  const P = D.split, W = 470, x = (v) => 10 + v * (W - 90) / 80;
  const rows = [["League average", 0, P.lg, "total"], ["+ shot location", P.lg, P.x, "loc"], ["+ finishing", P.x, P.efg, "make"], ["= Kessler", 0, P.efg, "total"]];
  const bars = rows.map(([lab, a, b, k], i) => { const y = 52 + i * 84, w = x(b) - x(a);
    const band = k === "make" ? `<rect x="${x(P.x + P.make - 2 * P.se)}" y="${y - 16}" width="${x(P.x + P.make + 2 * P.se) - x(P.x + P.make - 2 * P.se)}" height="32" rx="16" fill="${C.sky}" fill-opacity=".28"/>` : "";
    const bar = k === "total" ? `<rect x="${x(a)}" y="${y - 12}" width="${w}" height="24" rx="4" fill="${C.sky}"/>`
      : k === "loc" ? `<rect x="${x(a) + 1.5}" y="${y - 10.5}" width="${w - 3}" height="21" rx="4" fill="none" stroke="${C.mist}" stroke-width="3"/>`
      : `<rect x="${x(a)}" y="${y - 12}" width="${w}" height="24" rx="4" fill="${C.slateDark}" stroke="${C.sub}" stroke-width="1.5"/>`;
    const txt = k === "total" ? b.toFixed(1) + "%" : (b - a > 0 ? "+" : "−") + Math.abs(b - a).toFixed(1);
    const tx = k === "make" ? x(P.x + P.make + 2 * P.se) + 10 : x(b) + 10;
    return `<text x="0" y="${y - 22}" font-family="IBM Plex Mono" font-size="20" fill="${C.sub}">${lab}</text>${band}${bar}
      <text x="${tx}" y="${y + 8}" font-family="IBM Plex Mono" font-size="22" font-weight="600" fill="${C.mist}">${txt}</text>`; }).join("");
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr 470px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 80px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 25px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .verdict { font: 600 22px/1.35 "IBM Plex Mono"; color: ${C.mist}; margin-top: 18px; }
    .chart { align-self: center; }
    .key { font: 500 18px "IBM Plex Mono"; color: ${C.sub}; margin-top: 6px; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Check the Take · NBA</p><h1>Kessler's ${P.efg.toFixed(0)}%: finishing or the shots?</h1>
      <p class="dek">An average player taking Walker Kessler's shots would make ${P.x.toFixed(1)}%.</p>
      <p class="verdict">Verdict: holds up, mostly because of where he shoots</p></div>
    <div class="chart"><svg width="470" height="340" viewBox="0 0 470 340">
${bars}</svg>
      <p class="key">Shooting % · band = luck range for finishing</p></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function takeWembyCard(D) {
  // Rim share dumbbell: ring = 2025-26, dot = 2026-27, band = chance range around last season; plus rim FG% vs league.
  const r = D.zones.find((z) => z.key === "rim"), g = D.ranges[0], W = 470, x = (v) => 20 + (v - 25) * (W - 40) / 25;
  const lo = r.sharePrev - 2 * r.se, hi = r.sharePrev + 2 * r.se;
  const chart = `<text x="0" y="40" font-family="IBM Plex Mono" font-size="20" fill="${C.sub}">Share of his shots at the rim</text>
    <rect x="${x(lo)}" y="72" width="${x(hi) - x(lo)}" height="32" rx="16" fill="${C.sky}" fill-opacity=".28"/>
    <line x1="${x(r.sharePrev)}" x2="${x(r.share)}" y1="88" y2="88" stroke="${C.sub}" stroke-width="3"/>
    <circle cx="${x(r.sharePrev)}" cy="88" r="12" fill="${C.ink}" stroke="${C.mist}" stroke-width="3.5"/>
    <circle cx="${x(r.share)}" cy="88" r="14" fill="${C.sky}"/>
    <text x="${x(r.sharePrev) - 6}" y="138" text-anchor="end" font-family="IBM Plex Mono" font-size="20" fill="${C.sub}">${r.sharePrev.toFixed(1)}%</text>
    <text x="${x(r.share) + 6}" y="138" text-anchor="start" font-family="IBM Plex Mono" font-size="22" font-weight="600" fill="${C.mist}">${r.share.toFixed(1)}%</text>
    <text x="0" y="200" font-family="IBM Plex Mono" font-size="20" fill="${C.sub}">Rim FG% vs the league</text>
    <circle cx="22" cy="246" r="13" fill="${C.orange}" stroke="${C.ink}" stroke-width="3"/>
    <text x="48" y="254" font-family="IBM Plex Mono" font-size="26" font-weight="600" fill="${C.mist}">${g.v > 0 ? "+" : "−"}${Math.abs(g.v).toFixed(1)} points</text>
    <text x="48" y="286" font-family="IBM Plex Mono" font-size="18" fill="${C.sub}">too big to be luck</text>`;
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr 470px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 84px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 25px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .verdict { font: 600 22px/1.35 "IBM Plex Mono"; color: ${C.mist}; margin-top: 18px; }
    .chart { align-self: center; }
    .key { font: 500 18px "IBM Plex Mono"; color: ${C.sub}; margin-top: 6px; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Check the Take · NBA</p><h1>Is Wemby living at the rim?</h1>
      <p class="dek">A bit more of Victor Wembanyama's shots come at the rim. His finishing there is the real story.</p>
      <p class="verdict">Verdict: too early. The finishing is real</p></div>
    <div class="chart"><svg width="470" height="300" viewBox="0 0 470 300">
${chart}</svg>
      <p class="key">○ 2025-26 &nbsp; ● 2026-27 · band = luck range</p></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function startsFastCard(D) {
  // Pace dumbbells, one row per season: filled sky = first N days, open ring = rest of season.
  const S = D.seasons, days = D.model.days, vals = S.flatMap((r) => [r.early.pace, r.rest ? r.rest.pace : r.early.pace]);
  const lo = Math.floor(Math.min(...vals) - 0.3), hi = Math.ceil(Math.max(...vals) + 0.3), W = 470, L = 96, x = (v) => L + (v - lo) * (W - L - 20) / (hi - lo);
  const rows = S.map((r, i) => { const y = 40 + i * 58, e = x(r.early.pace);
    const tierFill = { big: C.orange, near: "#8f6230" }[D.vs_last.pace.tier];
    return `<text x="0" y="${y + 8}" font-family="IBM Plex Mono" font-size="22" fill="${r.rest ? C.sub : C.mist}" font-weight="${r.rest ? 400 : 600}">${r.season}</text>` +
      (r.rest ? `<line x1="${e}" x2="${x(r.rest.pace)}" y1="${y}" y2="${y}" stroke="${C.slateDark}" stroke-width="6"/>
        <circle cx="${x(r.rest.pace)}" cy="${y}" r="11" fill="${C.ink}" stroke="${C.sub}" stroke-width="3.5"/>
        <circle cx="${e}" cy="${y}" r="12" fill="${C.sky}"/>`
        : `<circle cx="${e}" cy="${y}" r="14" fill="${C.sky}" stroke="${C.mist}" stroke-width="3"/>` +
          (tierFill ? `<rect x="${e + 24}" y="${y - 8}" width="16" height="16" rx="3" fill="${tierFill}"/>` : "")); }).join("");
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr 470px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 92px/.92 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 25px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .key { font: 500 19px "IBM Plex Mono"; color: ${C.sub}; margin-top: 4px; text-align: right; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">NBA · pace and fouls</p><h1>Every season starts fast</h1>
      <p class="dek">2026-27 started slower than last season, not faster. Every season's first ${days} days run fast; the fair comparison is the same days of past seasons.</p></div>
    <div class="chart"><svg width="470" height="370" viewBox="0 0 470 370">${rows}</svg>
      <p class="key">● first ${days} days &nbsp; ○ rest of season · pace</p></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

// Dashboard cards: built once, so they show the dashboard's shape, not today's numbers or team names.
function teamRatingsCard(D) {
  const T = [...D.teams].sort((a, b) => b.net.v - a.net.v);
  const W = 450, row = 9, top = 6, H = top + T.length * row + 34;
  const ext = Math.max(...T.map((t) => Math.abs(t.net.v) + t.net.band)) * 1.05;
  const x = (v) => 10 + (v + ext) / (2 * ext) * (W - 20);
  const fill = { sig: C.orange, edge: "#8f6230", noise: C.slateDark };
  const rows = T.map((t, i) => {
    const y = top + i * row + row / 2;
    return `<line x1="${x(t.net.v - t.net.band)}" x2="${x(t.net.v + t.net.band)}" y1="${y}" y2="${y}" stroke="${C.sky}" stroke-opacity=".22" stroke-width="6" stroke-linecap="round"/>
      <circle cx="${x(t.net.v)}" cy="${y}" r="4" fill="${fill[t.net.cls] || C.slateDark}"/>`;
  }).join("");
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 44px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 20px; }
    h1 { font: 700 104px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .chart text { font-family: "IBM Plex Mono"; font-size: 15px; fill: ${C.sub}; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">NBA · Dashboard · Updated daily</p><h1>Team Ratings</h1>
      <p class="dek">All 30 teams, every morning: who is really good or bad so far, and who is still within luck's range.</p></div>
    <svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <line x1="${x(0)}" x2="${x(0)}" y1="0" y2="${H - 30}" stroke="${C.sub}" stroke-opacity=".5" stroke-width="2"/>${rows}
      <text x="${x(0)}" y="${H - 8}" text-anchor="middle">league average</text>
      <text x="10" y="${H - 8}">worse</text><text x="${W - 10}" y="${H - 8}" text-anchor="end">better</text>
    </svg>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function gameOverviewCard() {
  // Court and shot-zone tints from the playbook (dark theme); home = solid Sky, away = Teal fill with a Sky outline.
  const c3 = Math.sqrt(237.5 ** 2 - 220 ** 2);
  const Zf = { rim: "#2c2c4a", paint: "#273a42", mid: "#353528", c3: "#1d3b31", ab3: "#143c4c" };
  const zone = (d, f) => `<path d="${d}" fill="${f}" fill-rule="evenodd"/>`;
  const ln = `stroke="${C.sub}" stroke-opacity=".55" stroke-width="3" fill="none"`;
  // A fixed, made-up scatter of shots: the card shows the dashboard's look, not a real game.
  let s = 4; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const shots = [];
  for (let i = 0; i < 46; i++) {
    const zoneRoll = rnd(), side = rnd() < 0.5 ? -1 : 1, home = i % 2 === 0;
    let px, py;
    if (zoneRoll < 0.3) { const a = rnd() * Math.PI, r = 8 + rnd() * 34; px = Math.cos(a) * r; py = Math.sin(a) * r - 10; }
    else if (zoneRoll < 0.45) { px = side * (10 + rnd() * 62); py = 40 + rnd() * 95; }
    else if (zoneRoll < 0.6) { const a = 0.35 + rnd() * 2.4, r = 150 + rnd() * 60; px = Math.cos(a) * r; py = Math.sin(a) * r; }
    else if (zoneRoll < 0.72) { px = side * (228 + rnd() * 14); py = -30 + rnd() * 110; }
    else { const a = 0.7 + rnd() * 1.75, r = 252 + rnd() * 34; px = Math.cos(a) * r; py = Math.sin(a) * r; }
    shots.push(home
      ? `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="9" fill="${C.sky}"/>`
      : `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="8" fill="#0a3746" stroke="${C.sky}" stroke-width="3"/>`);
  }
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: minmax(0, 1fr) 440px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 20px; }
    h1 { font: 700 96px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .key { display: flex; gap: 22px; margin-top: 22px; font: 500 18px "IBM Plex Mono"; color: ${C.sub}; align-items: center; }
    .key i { display: inline-block; width: 16px; height: 16px; border-radius: 50%; margin-right: 8px; vertical-align: -2px; }
    .court { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">NBA · Dashboard · Updated daily</p><h1>Game Overview</h1>
      <p class="dek">Last night's games: where each team shot from, and the one factor that decided it.</p>
      <p class="key"><span><i style="background:${C.sky}"></i>Home</span><span><i style="background:#0a3746;box-shadow:inset 0 0 0 3px ${C.sky}"></i>Away</span></p></div>
    <div class="court"><svg width="440" height="352" viewBox="-250 -50 500 400">
      ${zone(`M -250 ${c3} L -220 ${c3} A 237.5 237.5 0 0 0 220 ${c3} L 250 ${c3} L 250 350 L -250 350 Z`, Zf.ab3)}
      ${zone(`M -220 -47.5 L -220 ${c3} A 237.5 237.5 0 0 0 220 ${c3} L 220 -47.5 Z M -80 -47.5 L -80 142.5 L 80 142.5 L 80 -47.5 Z`, Zf.mid)}
      ${zone(`M -250 -47.5 L -250 ${c3} L -220 ${c3} L -220 -47.5 Z M 220 -47.5 L 220 ${c3} L 250 ${c3} L 250 -47.5 Z`, Zf.c3)}
      ${zone("M -80 -47.5 L -80 142.5 L 80 142.5 L 80 -47.5 Z M -40 -47.5 L -40 0 A 40 40 0 0 0 40 0 L 40 -47.5 Z", Zf.paint)}
      ${zone("M -40 -47.5 L -40 0 A 40 40 0 0 0 40 0 L 40 -47.5 Z", Zf.rim)}
      <rect x="-80" y="-47.5" width="160" height="190" ${ln}/><path d="M -60 142.5 A 60 60 0 0 0 60 142.5" ${ln}/>
      <line x1="-250" y1="-47.5" x2="250" y2="-47.5" ${ln}/><line x1="-220" y1="-47.5" x2="-220" y2="${c3}" ${ln}/><line x1="220" y1="-47.5" x2="220" y2="${c3}" ${ln}/>
      <line x1="-250" y1="${c3}" x2="-220" y2="${c3}" ${ln}/><line x1="220" y1="${c3}" x2="250" y2="${c3}" ${ln}/>
      <path d="M -220 ${c3} A 237.5 237.5 0 0 0 220 ${c3}" ${ln}/><circle cx="0" cy="0" r="7.5" ${ln}/>
      ${shots.join("")}
    </svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function teamProfileCard() {
  // A fixed, made-up profile: offense and defense Four Factor bars (right = helps the team) and a
  // shot-quality vs shot-making dumbbell. No names or numbers, so the card never goes out of date.
  const rows = [["eFG%", .55, "o"], ["TOV%", -.25, "n"], ["ORB%", .3, "n"], ["FTr", .1, "n"],
                ["eFG%", .85, "o"], ["TOV%", .2, "n"], ["ORB%", -.45, "e"], ["FTr", -.15, "n"]];
  const fill = { o: C.orange, e: "#8f6230", n: C.slateDark };
  const W = 440, cx = 250, half = 170, rowH = 34;
  const bars = rows.map(([lab, v, t], i) => {
    const y = (i < 4 ? 30 : 64) + i * rowH, x = v >= 0 ? cx : cx + v * half;
    return `<text x="0" y="${y + 6}" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${lab}</text>
      <rect x="${x}" y="${y - 8}" width="${Math.abs(v) * half}" height="16" rx="4" fill="${fill[t]}"/>`;
  }).join("");
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: minmax(0, 1fr) ${W}px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 20px; }
    h1 { font: 700 96px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">NBA · Dashboard · Updated daily</p><h1>Team Profile</h1>
      <p class="dek">Every team on one page: how they win possessions, good shots vs good shooting, and who's carrying them.</p></div>
    <div class="chart"><svg width="${W}" height="400" viewBox="0 0 ${W} 400">
      <text x="0" y="14" font-family="IBM Plex Mono" font-size="15" fill="${C.sub}" letter-spacing="2">OFFENSE</text>
      <text x="0" y="${64 + 4 * rowH - 18}" font-family="IBM Plex Mono" font-size="15" fill="${C.sub}" letter-spacing="2">DEFENSE</text>
      <line x1="${cx}" y1="18" x2="${cx}" y2="${64 + 8 * rowH - 12}" stroke="${C.sub}" stroke-opacity=".6" stroke-width="2"/>
      ${bars}
      <text x="${cx - 8}" y="392" text-anchor="end" font-family="IBM Plex Mono" font-size="15" fill="${C.sub}">← worse</text>
      <text x="${cx + 8}" y="392" font-family="IBM Plex Mono" font-size="15" fill="${C.sub}">better →</text>
    </svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function leagueCard(page) {
  // The three League pages (nba/league/...). Fixed, made-up shapes with no names or numbers, so the cards never go
  // out of date: an offense-vs-defense map, four factor strips, or a grid of small zone maps.
  const W = 440, H = 400;
  let seed = { summary: 11, factors: 23, shots: 5 }[page]; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let chart = "";
  if (page === "summary") {
    const m = 24, X = (v) => m + v * (W - 2 * m), Y = (v) => m + v * (H - 2 * m);
    const lines = [-.4, -.2, 0, .2, .4].map((n) => `<line x1="${X(0)}" y1="${Y(0 - n)}" x2="${X(1)}" y2="${Y(1 - n)}" stroke="${C.sub}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="${n ? "3 7" : "8 6"}"/>`).join("");
    const dots = Array.from({ length: 30 }, () => { const o = .1 + rnd() * .8, d = Math.min(.92, Math.max(.06, 1 - o + (rnd() - .5) * .55)); const net = o - (1 - d);
      return `<circle cx="${X(o).toFixed(1)}" cy="${Y(1 - d).toFixed(1)}" r="9" fill="${Math.abs(net) > .38 ? C.orange : Math.abs(net) > .3 ? "#8f6230" : C.slateDark}"/>`; }).join("");
    chart = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><clipPath id="c"><rect x="${m}" y="${m}" width="${W - 2 * m}" height="${H - 2 * m}"/></clipPath></defs><g clip-path="url(#c)">${lines}</g>${dots}</svg>`;
  } else if (page === "factors") {
    const rows = ["Shooting", "Turnovers", "Off. rebounds", "Free throws"];
    chart = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` + rows.map((lab, i) => { const y = 50 + i * 95;
      const dots = Array.from({ length: 30 }, () => { const v = rnd() * .9 + .05, far = Math.abs(v - .5) > (i === 3 ? .28 : .36);
        return `<circle cx="${(20 + v * (W - 40)).toFixed(1)}" cy="${y + (rnd() - .5) * 14}" r="8" fill="${far ? C.orange : C.slateDark}"/>`; }).join("");
      return `<text x="20" y="${y - 22}" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${lab}</text><rect x="${W * .3}" y="${y - 16}" width="${W * .4}" height="32" rx="6" fill="${C.sky}" fill-opacity=".22"/>${dots}`; }).join("") + `</svg>`;
  } else {
    const c3 = Math.sqrt(237.5 ** 2 - 220 ** 2);
    const court = `<path d="M -250 -47.5 L 250 -47.5 L 250 305 L -250 305 Z" fill="${C.sky}" fill-opacity=".22"/><path d="M -220 -47.5 L -220 ${c3} A 237.5 237.5 0 0 0 220 ${c3} L 220 -47.5" fill="none" stroke="${C.sub}" stroke-width="10"/><rect x="-80" y="-47.5" width="160" height="190" fill="none" stroke="${C.sub}" stroke-width="10"/><path d="M -40 -47.5 L -40 0 A 40 40 0 0 0 40 0 L 40 -47.5" fill="none" stroke="${C.sub}" stroke-width="10"/>`;
    chart = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` + Array.from({ length: 9 }, (_, i) =>
      `<svg x="${(i % 3) * 148}" y="${Math.floor(i / 3) * 134}" width="140" height="122" viewBox="-260 -60 520 375">${court}</svg>`).join("") + `</svg>`;
  }
  const T = { summary: ["League stats", "Which NBA teams are clearly good or bad so far, and which could still be luck."],
              factors: ["Four factors", "Shooting, turnovers, offensive rebounds and free throws for every NBA offense and defense."],
              shots: ["Shot profile", "Where every NBA team shoots from, and where it lets opponents shoot."] }[page];
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: minmax(0, 1fr) ${W}px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 20px; }
    h1 { font: 700 96px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">NBA · All 30 teams · Updated daily</p><h1>${T[0]}</h1><p class="dek">${T[1]}</p></div>
    <div class="chart">${chart}</div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function playerProfileCard() {
  // A fixed, made-up usage vs true-shooting cloud with one player ringed, plus dashed league lines.
  // No names or numbers, so the card never goes out of date.
  const W = 440, H = 380, m = 24;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pts = Array.from({ length: 70 }, () => { const u = .12 + rnd() * .55 + (rnd() - .5) * .1; return [u, .2 + rnd() * .55 + (rnd() - .5) * .15 - Math.max(0, u - .6) * .3]; });
  const X = (v) => m + v * (W - 2 * m), Y = (v) => H - m - v * (H - 2 * m);
  const dots = pts.map(([u, s]) => `<circle cx="${X(u).toFixed(1)}" cy="${Y(s).toFixed(1)}" r="7" fill="${C.slateDark}"/>`).join("");
  const me = [.86, .74];
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: minmax(0, 1fr) ${W}px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 20px; }
    h1 { font: 700 96px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">NBA · Dashboard · Updated daily</p><h1>Player Profile</h1>
      <p class="dek">Every player on one page: how much he carries and how well, good shots vs good shooting, and this season against last.</p></div>
    <div class="chart"><svg width="${W}" height="${H + 30}" viewBox="0 0 ${W} ${H + 30}">
      <line x1="${X(.42)}" y1="${m}" x2="${X(.42)}" y2="${H - m}" stroke="${C.sub}" stroke-opacity=".6" stroke-width="2" stroke-dasharray="6 6"/>
      <line x1="${m}" y1="${Y(.48)}" x2="${W - m}" y2="${Y(.48)}" stroke="${C.sub}" stroke-opacity=".6" stroke-width="2" stroke-dasharray="6 6"/>
      ${dots}
      <circle cx="${X(me[0])}" cy="${Y(me[1])}" r="20" fill="none" stroke="${C.sky}" stroke-width="4"/>
      <circle cx="${X(me[0])}" cy="${Y(me[1])}" r="11" fill="${C.sky}"/>
      <text x="${W - m}" y="${H + 22}" text-anchor="end" font-family="IBM Plex Mono" font-size="15" fill="${C.sub}">usage →</text>
      <text x="${m}" y="${H + 22}" font-family="IBM Plex Mono" font-size="15" fill="${C.sub}">↑ true shooting</text>
    </svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function midtermsCard(D) {
  // Mini version of the story's dot chart: districts within 10 points, before and after redistricting, with the majority flags.
  const W = 440, H = 300, R = 10, P = 14, x = (v) => P + (v + R) * (W - 2 * P) / (2 * R);
  const DEM = "#7b9fe0", REP = "#e8746e";
  const row = (list, cy, t) => {
    const near = list.filter((d) => Math.abs(d.m) <= R).map((d) => -d.m).sort((a, b) => a - b), placed = [];
    let dots = "";
    for (const v of near) {
      const px = x(v); let k = 0, y = 0;
      for (;;) { y = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 9; if (!placed.some((p) => Math.abs(p.px - px) < 9 && Math.abs(p.y - y) < 9)) break; k++; }
      placed.push({ px, y });
      dots += `<circle cx="${px.toFixed(1)}" cy="${(cy + y).toFixed(1)}" r="4" fill="${v < 0 ? DEM : REP}"/>`;
    }
    const fx = x(t);
    return dots + `<line x1="${fx}" x2="${fx}" y1="${cy - 46}" y2="${cy + 46}" stroke="${C.mist}" stroke-width="3"/>`;
  };
  return `${base}<style>
    .wrap { position: absolute; inset: 64px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 44px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.sub}; margin-bottom: 22px; }
    h1 { font: 700 80px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    h1.long { font-size: 58px; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .chart text { font-family: "IBM Plex Sans"; font-size: 17px; fill: ${C.sub}; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 26px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Politics · 2026 midterms</p><h1 class="long">How the new district maps changed the race for the House</h1>
      <p class="dek">Democrats would need to gain ${D.t26[0]} points on the 2024 vote to win the House on the new maps, up from ${D.t24[0]} on the old ones.</p></div>
    <svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <text x="${P}" y="20">2024 maps</text>${row(D.d24, 84, D.t24[0])}
      <text x="${P}" y="170">2026 maps</text>${row(D.districts, 234, D.t26[0])}
      <text x="${x(D.t26[0]) + 10}" y="166" style="fill:${C.mist};font-weight:600">+${(D.t26[0] - D.t24[0]).toFixed(1)} pts</text>
    </svg>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function resultsCard() {
  // The results page changes as counts come in, so its card carries no numbers: three made-up count lines that cross
  // the middle, the shape of the page's "How the count moved" replay. Labeled as an illustration on the card.
  const DEM = "#7b9fe0", REP = "#e8746e", W = 440, H = 300, mid = 150;
  const lines = [[[0, 70], [60, 90], [120, 120], [200, 140], [300, 160], [420, 170]],
                 [[0, 230], [80, 200], [160, 170], [240, 150], [330, 130], [420, 120]],
                 [[0, 120], [90, 135], [170, 150], [260, 155], [340, 152], [420, 158]]];
  const path = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x + 10},${y}`).join("");
  return `${base}<style>
    .wrap { position: absolute; inset: 64px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 44px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.sub}; margin-bottom: 22px; }
    h1 { font: 700 88px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .chart text { font-family: "IBM Plex Sans"; font-size: 17px; fill: ${C.sub}; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 26px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Politics · 2026 midterms</p><h1>The 2026 count</h1>
      <p class="dek">Who leads each House, Senate and governor race, straight from the states' own files, and how the count moved on election night.</p></div>
    <svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <rect x="10" y="20" width="420" height="${mid - 20}" fill="${DEM}" opacity=".18"/>
      <rect x="10" y="${mid}" width="420" height="${mid - 20}" fill="${REP}" opacity=".18"/>
      <line x1="10" x2="430" y1="${mid}" y2="${mid}" stroke="${C.sub}" stroke-width="2"/>
      ${lines.map((l) => `<path d="${path(l)}" fill="none" stroke="${C.mist}" stroke-width="4" stroke-linejoin="round"/>`).join("")}
      <text x="14" y="${H - 4}">Illustration: leads move as each kind of ballot is counted</text>
    </svg>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function districtsCard(DV) {
  // Part 2's headline chart in miniature: all 435 House seats as dots, grouped by kind of place, colored by AP's call
  // (solid), the leader in the count (faded) or neither (gray). Reads the page's own data.
  const COLS = { d: "#7b9fe0", r: "#e8746e", dl: "rgba(123,159,224,.45)", rl: "rgba(232,116,110,.45)", "": "#3a5762" };
  const ORDER = { d: 0, dl: 1, "": 2, rl: 3, r: 4 };
  const groups = [["metro", "Mostly big metro"], ["city", "Mostly mid-size cities"], ["rural", "Mostly small towns and rural"]];
  const cols = 30, pitch = 14.5, W = 470;
  let y = 4, svg = "";
  groups.forEach(([k, lab]) => {
    const ds = DV.dists.filter((d) => d.kind === k).sort((a, b) => ORDER[a.s] - ORDER[b.s]);
    svg += `<text x="0" y="${y + 14}" class="lab">${lab}</text>`;
    ds.forEach((d, i) => { svg += `<circle cx="${6 + (i % cols) * pitch}" cy="${y + 30 + Math.floor(i / cols) * pitch}" r="5.4" fill="${COLS[d.s]}"/>`; });
    y += 30 + Math.ceil(ds.length / cols) * pitch + 6;
  });
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 48px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 44px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.sub}; margin-bottom: 22px; }
    h1 { font: 700 80px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 25px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .chart .lab { font: 600 17px "IBM Plex Sans"; fill: ${C.sub}; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 22px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Politics · 2026 midterms</p><h1>The House, district by district</h1>
      <p class="dek">All 435 seats, sorted by who lives there: big cities or small towns, richer or poorer. Plus a profile of every district.</p></div>
    <svg class="chart" width="${W}" height="${y}" viewBox="0 0 ${W} ${y}">${svg}</svg>
    <div class="foot">${lockup(56)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function seaweedCard(CMP) {
  // Mini version of the story's "Mexico or the Caribbean?" chart: share of summer weeks with seaweed off each coast.
  // Colors: the story's seaweed ramp, dark-mode version (proposed exception to the palette, see the story's PR).
  const RAMP = ["#5a4a34", "#8f6230", "#c88030", "#f99a2b", "#f9cda2"], LV = [0.05, 0.2, 0.4, 0.6, 1.01];
  const SHORT = { "Riviera Maya (Tulum)": "Riviera Maya", "Costa Maya (Mahahual)": "Costa Maya", "Turks & Caicos (Grace Bay)": "Turks & Caicos", "Nassau / Paradise Island": "Nassau" };
  const rows = [...CMP.places].sort((a, b) => b.share - a.share);
  const W = 470, rh = 22, H = rows.length * rh, nw = 150, x0 = nw + 10, x1 = W - 10;
  const bars = rows.map((p, i) => {
    const y = i * rh, lv = LV.findIndex((m) => p.share < m), w = Math.max(3, p.share * (x1 - x0));
    return `<text x="0" y="${y + 16}" ${p.region === "Mexico" ? `style="fill:${C.mist};font-weight:600"` : ""}>${SHORT[p.name] || p.name}</text>` +
      `<rect x="${x0}" y="${y + 5}" width="${w.toFixed(1)}" height="13" rx="2" fill="${RAMP[lv]}"/>`;
  }).join("");
  const top = rows[0], low = rows.filter((p) => p.share < 0.05).map((p) => SHORT[p.name] || p.name);
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 44px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.sub}; margin-bottom: 22px; }
    h1 { font: 700 84px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .chart text { font-family: "IBM Plex Sans"; font-size: 16px; fill: ${C.sub}; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Travel · Mexico and the Caribbean</p><h1>Where the seaweed lands</h1>
      <p class="dek">Off the ${SHORT[top.name] || top.name}, seaweed showed up about ${Math.round(top.share * 10)} in 10 summer weeks. ${low.slice(-2).join(" and ")}: almost never.</p></div>
    <svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bars}</svg>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function stateCard(D, o = {}) {
  // Mini version of the story's headline chart: a state laid over another place (Indiana over Portugal, its land twin;
  // Alaska over Texas for the Alaska page, Nov 19, 2026), both at true size,
  // each in a Lambert equal-area view centered on itself (same method as the page, done here without d3).
  const pts = (id) => D.outlines[id].map((poly) => poly.map((r) => { const a = []; for (let i = 0; i < r.length; i += 2) a.push([r[i], r[i + 1]]); return a; }));
  const rad = Math.PI / 180;
  const laea = (c) => ([lon, lat]) => {
    const l = (lon - c[0]) * rad, p = lat * rad, p0 = c[1] * rad;
    const k = Math.sqrt(2 / (1 + Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l)));
    return [k * Math.cos(p) * Math.sin(l), -k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l))];
  };
  const main = (polys) => polys.reduce((a, b) => (b[0].length > a[0].length ? b : a)); // biggest piece sets the center
  const center = (polys) => { const r = main(polys)[0]; return [r.reduce((s, q) => s + q[0], 0) / r.length, r.reduce((s, q) => s + q[1], 0) / r.length]; };
  const proj = (id) => { const P = pts(id), f = laea(center(P)); return P.map((poly) => poly.map((r) => r.map(f))); };
  const o2 = { state: "US-Indiana", under: "PRT", sLabel: "Indiana", uLabel: "Portugal", kicker: "Numbers · Data story",
    title: "How big is your state, really?", dek: "Lay your state on any country at true size. Indiana and Portugal have about the same land.", ...o };
  const st = proj(o2.state), ct = proj(o2.under);
  const mainBox = (P) => { const xs = main(P)[0].map((q) => q[0]), ys = main(P)[0].map((q) => q[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const bs = mainBox(st), bc = mainBox(ct);
  const W = 400, H = 400, k = Math.min(W * 0.86 / Math.max(bs[2] - bs[0], bc[2] - bc[0]), H * 0.86 / Math.max(bs[3] - bs[1], bc[3] - bc[1]));
  const path = (P, b) => P.map((poly) => poly.map((r) => "M" + r.map((q) => `${(W / 2 + (q[0] - (b[0] + b[2]) / 2) * k).toFixed(1)},${(H / 2 + (q[1] - (b[1] + b[3]) / 2) * k).toFixed(1)}`).join("L") + "Z").join("")).join("");
  const keep = (P, b) => P.filter((poly) => poly[0].every((q) => Math.abs(W / 2 + (q[0] - (b[0] + b[2]) / 2) * k - W / 2) < W && Math.abs(H / 2 + (q[1] - (b[1] + b[3]) / 2) * k - H / 2) < H));
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.sub}; margin-bottom: 22px; }
    h1 { font: 700 84px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .chart text { font-family: "IBM Plex Mono"; font-size: 18px; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">${o2.kicker}</p><h1>${o2.title}</h1>
      <p class="dek">${o2.dek}</p></div>
    <svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <path d="${path(keep(ct, bc), bc)}" fill="${C.slateDark}" stroke="${C.sub}" stroke-opacity=".7" stroke-width="1.5"/>
      <path d="${path(keep(st, bs), bs)}" fill="${C.orange}" fill-opacity=".14" stroke="${C.orange}" stroke-width="4" stroke-linejoin="round"/>
      <text x="${W - 4}" y="24" text-anchor="end" fill="${C.orange}">${o2.sLabel}</text>
      <text x="${W - 4}" y="${H - 8}" text-anchor="end" fill="${C.sub}">${o2.uLabel}</text>
    </svg>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function hotColdCard() {
  // A fixed, made-up dot plot of players over the hill luck alone would make, with dashed luck lines and
  // orange dots out in the tails. No names or numbers, so the card never goes out of date.
  const W = 440, H = 330, y0 = 290, step = 13, r = 5.5, zmax = 3.6;
  const X = (z) => 20 + (z + zmax) / (2 * zmax) * (W - 40);
  const pdf = (z) => Math.exp(-z * z / 2);
  let hill = `M ${X(-zmax)} ${y0}`;
  for (let z = -zmax; z <= zmax + 1e-9; z += .05) hill += ` L ${X(z).toFixed(1)} ${(y0 - 230 * pdf(z)).toFixed(1)}`;
  hill += ` L ${X(zmax)} ${y0} Z`;
  // column heights follow the hill, a few dots past the lines on each side
  const cols = [];
  for (let z = -3.1; z <= 3.15; z += .31) cols.push([z, Math.max(1, Math.round(16 * pdf(z) + (Math.abs(z) > 2 ? 0.4 : 0)))]);
  const dots = cols.map(([z, n]) => Array.from({ length: n }, (_, k) => {
    const fill = Math.abs(z) > 2 ? C.orange : Math.abs(z) > 1.6 ? "#8f6230" : C.slateDark;
    return `<circle cx="${X(z).toFixed(1)}" cy="${y0 - r - 1 - k * step}" r="${r}" fill="${fill}"/>`;
  }).join("")).join("");
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: minmax(0, 1fr) ${W}px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 20px; }
    h1 { font: 700 88px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">NBA · Dashboard · Updated daily</p><h1>Hot and Cold Shooters</h1>
      <p class="dek">Hot streak or just luck? Every shooter against an average shooter taking the same shots.</p></div>
    <div class="chart"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <path d="${hill}" fill="${C.sky}" fill-opacity=".22"/>
      ${[-2, 2].map((z) => `<line x1="${X(z)}" x2="${X(z)}" y1="20" y2="${y0}" stroke="${C.sub}" stroke-opacity=".6" stroke-width="2" stroke-dasharray="6 6"/>`).join("")}
      ${dots}
      <line x1="20" x2="${W - 20}" y1="${y0}" y2="${y0}" stroke="${C.sub}" stroke-opacity=".6" stroke-width="2"/>
      <text x="20" y="${H - 6}" font-family="IBM Plex Mono" font-size="15" fill="${C.sub}">← colder</text>
      <text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-family="IBM Plex Mono" font-size="15" fill="${C.sub}">luck</text>
      <text x="${W - 20}" y="${H - 6}" text-anchor="end" font-family="IBM Plex Mono" font-size="15" fill="${C.sub}">hotter →</text>
    </svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function weirdStatCard() {
  // Three rubber stamps, one per tag: Legit in orange (the only signal), On purpose in Paper, Fluke in slate.
  // No names or numbers, so the card never goes out of date.
  const stamp = (t, color, rot, x, y, size) => `<div class="stamp" style="color:${color};left:${x}px;top:${y}px;font-size:${size}px;transform:rotate(${rot}deg)">${t}</div>`;
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: minmax(0, 1fr) 420px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 20px; }
    h1 { font: 700 96px/.92 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 26px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .stamps { position: relative; }
    .stamp { position: absolute; font-family: "Barlow Semi Condensed"; font-weight: 700; text-transform: uppercase; letter-spacing: .04em;
      line-height: 1; padding: .18em .3em .14em; border: .09em solid currentColor; border-radius: .14em; white-space: nowrap; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Pro basketball · New every morning</p><h1>Weird stat of the day</h1>
      <p class="dek">The strangest number from last night's NBA games, and whether it's a real habit or just luck.</p></div>
    <div class="stamps">
      ${stamp("Fluke", "#9fb1b8", 6, 210, 20, 58)}
      ${stamp("On purpose", C.mist, -3, 10, 120, 58)}
      ${stamp("Legit", C.orange, -7, 120, 228, 84)}
    </div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function flightDelaysCard(D) {
  // Share of flights arriving late by departure hour: sky line, 6 a.m. and 7 p.m. marked in orange.
  const H = D.hours, W = 500, Ht = 330, L = 50, B = 290, T = 30;
  const ymax = Math.ceil(Math.max(...H.map((d) => d.late)) / 10) * 10;
  const x = (h) => L + (h - 5) * (W - L - 20) / 18, y = (v) => B - v * (B - T) / ymax;
  const line = H.map((d, i) => `${i ? "L" : "M"}${x(d.h).toFixed(1)},${y(d.late).toFixed(1)}`).join("");
  const grid = [0, 10, 20, 30].filter((v) => v <= ymax).map((v) => `<line x1="${L}" x2="${W - 20}" y1="${y(v)}" y2="${y(v)}" stroke="${C.rule}" stroke-width="2"/><text x="${L - 10}" y="${y(v) + 6}" text-anchor="end" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${v}%</text>`).join("");
  const six = H.find((d) => d.h === 6), sev = H.find((d) => d.h === 19);
  const mark = (d, lab, right) => `<circle cx="${x(d.h)}" cy="${y(d.late)}" r="11" fill="${C.orange}" stroke="${C.ink}" stroke-width="3"/>
    <text x="${x(d.h) + (right ? 18 : -18)}" y="${y(d.late) + (right ? 30 : -18)}" text-anchor="${right ? "start" : "end"}" font-family="IBM Plex Sans" font-weight="600" font-size="24" fill="${C.mist}">${lab}: ${Math.round(d.late)}%</text>`;
  const ticks = [[6, "6 a.m."], [12, "noon"], [18, "6 p.m."]].map(([h, t]) => `<text x="${x(h)}" y="${B + 30}" text-anchor="middle" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${t}</text>`).join("");
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr 500px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 70px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 24px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Travel · US flights</p><h1>The later you fly, the more likely you'll be late</h1>
      <p class="dek">Share of flights arriving 15+ minutes late, by departure time. Plus: look up your own route.</p></div>
    <div class="chart"><svg width="${W}" height="${Ht + 20}" viewBox="0 0 ${W} ${Ht + 20}">${grid}${ticks}
      <path d="${line}" fill="none" stroke="${C.sky}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
      ${mark(six, "6 a.m.", true)}${mark(sev, "7 p.m.", false)}</svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function dominoCard(D) {
  // Flight delays Part 2: of every 100 handed-down minutes, those still on board past the next flight in orange.
  const w = D.hops.w, beyond = 100 - w.hop_1, s = 30, g = 6;
  const sq = Array.from({ length: 100 }, (_, i) => `<rect x="${(i % 10) * (s + g)}" y="${Math.floor(i / 10) * (s + g)}" width="${s}" height="${s}" rx="4" fill="${i >= w.hop_1 ? C.orange : C.slateDark}"/>`).join("");
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr 354px; grid-template-rows: 1fr auto; column-gap: 56px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 66px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 24px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .chart { align-self: center; display: grid; gap: 14px; }
    .chart p { font-size: 20px; color: ${C.sub}; } .chart b { color: ${C.mist}; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Travel · US flights · Part 2</p><h1>How a late plane spreads delay across the country</h1>
      <p class="dek">Big hubs send delay out; smaller airports take it in. Plus Delta's and Southwest's meltdowns, day by day.</p></div>
    <div class="chart"><svg width="354" height="354" viewBox="0 0 354 354">${sq}</svg>
      <p><b>${beyond} of every 100</b> handed-down minutes ride on past the plane's next flight</p></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function blockbustersCard(D) {
  // Typical running time by five-year period: big live-action hits (orange) pull away from the typical U.S. film (sky).
  const P = D.table.filter((t) => t.label.includes("–")).map((t) => ({ ...t, mid: +t.label.slice(0, 4) + 2 }));
  const W = 500, Ht = 330, L = 64, R = 24, B = 290, T = 30;
  const x = (yr) => L + (yr - 1982) * (W - L - R) / 40, y = (m) => B - (m - 80) * (B - T) / 70;
  const path = (k) => P.map((p, i) => `${i ? "L" : "M"}${x(p.mid).toFixed(1)},${y(p[k]).toFixed(1)}`).join("");
  const grid = [90, 120, 150].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${C.rule}" stroke-width="2"/><text x="${L - 10}" y="${y(v) + 6}" text-anchor="end" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${{ 90: "1½ hr", 120: "2 hr", 150: "2½ hr" }[v]}</text>`).join("");
  const ticks = [1980, 2000, 2020].map((t) => `<text x="${x(t)}" y="${B + 30}" text-anchor="middle" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${t}</text>`).join("");
  const a = P[0], b = P[P.length - 1];
  const dot = (p, lab, right) => `<circle cx="${x(p.mid)}" cy="${y(p.live)}" r="11" fill="${C.orange}" stroke="${C.ink}" stroke-width="3"/>
    <text x="${x(p.mid) + (right ? 18 : -18)}" y="${y(p.live) + (right ? 38 : -18)}" text-anchor="${right ? "start" : "end"}" font-family="IBM Plex Sans" font-weight="600" font-size="24" fill="${C.mist}">${lab}</text>`;
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr 500px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 70px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 24px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Culture · Movies</p><h1>Movies didn't get longer. Blockbusters did.</h1>
      <p class="dek">Typical running time: the year's biggest live-action hits vs the typical U.S. film, 1980–2024.</p></div>
    <div class="chart"><svg width="${W}" height="${Ht + 20}" viewBox="0 0 ${W} ${Ht + 20}">${grid}${ticks}
      <path d="${path("all")}" fill="none" stroke="${C.sky}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${path("live")}" fill="none" stroke="${C.orange}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
      <text x="${x(b.mid)}" y="${y(b.all) + 34}" text-anchor="end" font-family="IBM Plex Sans" font-size="20" fill="${C.sub}">typical film ${Math.round(b.all)} min</text>
      ${dot(a, `${Math.round(a.live + 0.01)} min`, true)}${dot(b, `${Math.round(b.live)} min`, false)}</svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function eggCard(D) {
  // A dozen eggs each month since 1980 in today's money (orange) against the price at the time (sky), with the 2025 record and today's price.
  const W = 500, Ht = 300, L = 54, R = 20, B = 262, T = 24;
  const t = (k) => +k.slice(0, 4) + (+k.slice(5) - 1) / 12, t1 = t(D.last);
  const x = (v) => L + (v - 1980) * (W - L - R) / (t1 - 1980), y = (v) => B - v * (B - T) / 7;
  const line = (f) => { let d = "", pen = false; for (const [k, p, m] of D.m) { const v = p == null || m == null ? null : f(p, m); if (v == null) { pen = false; continue; } d += (pen ? "L" : "M") + x(t(k)).toFixed(1) + "," + y(v).toFixed(1); pen = true; } return d; };
  const grid = [0, 2, 4, 6].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${C.rule}" stroke-width="2"/><text x="${L - 10}" y="${y(v) + 6}" text-anchor="end" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">$${v}</text>`).join("");
  const ticks = [1980, 2000, 2020].map((v) => `<text x="${x(v)}" y="${B + 30}" text-anchor="middle" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${v}</text>`).join("");
  const pk = D.m.find((r) => r[0] === D.peak), last = D.m[D.m.length - 1];
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 64px/.98 "Barlow Semi Condensed"; }
    .dek { font-size: 24px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Economy · Egg prices</p><h1>Eggs hit a record in 2025. Now they cost less than in 1980.</h1>
      <p class="dek">A dozen eggs each month since 1980: orange in today's money, blue at the time.</p></div>
    <div class="chart"><svg width="${W}" height="${Ht + 20}" viewBox="0 0 ${W} ${Ht + 20}">${grid}${ticks}
      <path d="${line((p) => p)}" fill="none" stroke="${C.sky}" stroke-width="3" stroke-linejoin="round"/>
      <path d="${line((p, m) => p * m)}" fill="none" stroke="${C.orange}" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="${x(t(pk[0]))}" cy="${y(pk[1] * pk[2])}" r="9" fill="${C.orange}" stroke="${C.ink}" stroke-width="3"/>
      <text x="${x(t(pk[0])) - 16}" y="${y(pk[1] * pk[2]) + 8}" text-anchor="end" font-family="IBM Plex Sans" font-weight="600" font-size="24" fill="${C.mist}">$${pk[1].toFixed(2)}</text>
      <circle cx="${x(t1)}" cy="${y(last[1])}" r="9" fill="${C.orange}" stroke="${C.ink}" stroke-width="3"/>
      <text x="${x(t1)}" y="${y(last[1]) + 64}" text-anchor="end" font-family="IBM Plex Sans" font-weight="600" font-size="24" fill="${C.mist}" paint-order="stroke" stroke="${C.ink}" stroke-width="6">now $${last[1].toFixed(2)}</text></svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function growthCard(D) {
  // Every state's growth in a year as a bar, fastest first; the three fastest in orange, the states that shrank below the line.
  const S = D.states.filter((s) => !s.dc).sort((a, b) => b.pct - a.pct);
  const W = 500, H = 330, L = 8, R = 8, T = 64, B = 290;
  const hi = Math.max(...S.map((s) => s.pct)), lo = Math.min(...S.map((s) => s.pct));
  const y = (v) => T + (hi - v) * (B - T) / (hi - lo), bw = (W - L - R) / S.length;
  const bars = S.map((s, i) => { const a = y(Math.max(0, s.pct)), b = y(Math.min(0, s.pct));
    return `<rect x="${(L + i * bw + 1).toFixed(1)}" y="${a.toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${Math.max(1.5, b - a).toFixed(1)}" fill="${i < 3 ? C.orange : C.sky}"/>`; }).join("");
  const shrank = S.filter((s) => s.pct < 0).length, first = S.findIndex((s) => s.pct < 0);
  const fmt = (v) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1) + "%";
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 60px/.98 "Barlow Semi Condensed"; }
    .dek { font-size: 24px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Geography · Population, ${D.V}</p><h1>${D.headline}</h1>
      <p class="dek">Every state's growth in a year, fastest first.</p></div>
    <div class="chart"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bars}
      <line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" stroke="${C.sub}" stroke-width="2"/>
      <text x="${L}" y="${T - 34}" font-family="IBM Plex Sans" font-weight="600" font-size="24" fill="${C.mist}">${S[0].name} ${fmt(S[0].pct)}</text>
      <text x="${L}" y="${T - 10}" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">then ${S[1].name}, ${S[2].name}</text>
      <text x="${W - R}" y="${B + 32}" text-anchor="end" font-family="IBM Plex Sans" font-weight="600" font-size="22" fill="${C.mist}">${shrank} states shrank</text>
      <line x1="${(L + first * bw).toFixed(1)}" x2="${W - R}" y1="${B + 8}" y2="${B + 8}" stroke="${C.sub}" stroke-width="2"/></svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function billionCard() {
  // The story's opening guess, unanswered: a line from 0 to 1 billion with a question mark where readers tend to put a million.
  const W = 500, L = 24, R = 476, Y = 170;
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 40px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 84px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 25px; line-height: 1.35; color: ${C.sub}; margin-top: 22px; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Numbers · Big numbers</p><h1>How much is a billion?</h1>
      <p class="dek">Most of us file a million and a billion in the same mental drawer. Where would you put a million?</p></div>
    <div class="chart"><svg width="${W}" height="300" viewBox="0 0 ${W} 300">
      <text x="${W / 2}" y="${Y - 62}" text-anchor="middle" font-family="IBM Plex Sans" font-weight="600" font-size="26" fill="${C.mist}">Where does 1 million go?</text>
      <line x1="${L}" x2="${R}" y1="${Y}" y2="${Y}" stroke="${C.slateDark}" stroke-width="10" stroke-linecap="round"/>
      <line x1="${L}" x2="${L}" y1="${Y - 22}" y2="${Y + 22}" stroke="${C.sub}" stroke-width="3"/>
      <line x1="${R}" x2="${R}" y1="${Y - 22}" y2="${Y + 22}" stroke="${C.sub}" stroke-width="3"/>
      <circle cx="${W / 2}" cy="${Y}" r="24" fill="${C.ink}" stroke="${C.orange}" stroke-width="5"/>
      <text x="${W / 2}" y="${Y + 11}" text-anchor="middle" font-family="IBM Plex Sans" font-weight="700" font-size="30" fill="${C.mist}">?</text>
      <text x="${L}" y="${Y + 58}" font-family="IBM Plex Mono" font-size="20" fill="${C.sub}">0</text>
      <text x="${R}" y="${Y + 58}" text-anchor="end" font-family="IBM Plex Mono" font-size="20" fill="${C.sub}">1 billion</text></svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function houseplantsCard(D) {
  // Each plant's driest month at home (humidity), as bars per 5-point band, against a heated January living room (orange).
  const vals = D.plants.filter((p) => p.driest != null).map((p) => p.driest);
  const home = D.home[0].rh_in, bins = {};
  vals.forEach((v) => { const k = Math.floor(v / 5) * 5; bins[k] = (bins[k] || 0) + 1; });
  const top = Math.max(...Object.values(bins)), W = 520, Ht = 330, L = 20, R = 20, B = 270, T = 40;
  const x = (v) => L + v * (W - L - R) / 100, h = (n) => n * (B - T - 72) / top, bw = (W - L - R) / 20 - 4;
  const bars = Object.entries(bins).map(([k, n]) => `<rect x="${x(+k) + 2}" y="${B - h(n)}" width="${bw}" height="${h(n)}" rx="3" fill="${C.sky}"/>`).join("");
  const ticks = [0, 50, 100].map((v) => `<text x="${x(v)}" y="${B + 32}" text-anchor="${v ? (v === 100 ? "end" : "middle") : "start"}" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${v}%</text>`).join("");
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 36px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 66px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 23px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Nature · Houseplants</p><h1>Why your houseplants survive your living room</h1>
      <p class="dek">A heated home in January: ${home}% humidity. Every one of ${vals.length} popular houseplants has a driest month at home at least twice that.</p></div>
    <div class="chart"><svg width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}">
      <line x1="${L}" x2="${W - R}" y1="${B}" y2="${B}" stroke="${C.rule}" stroke-width="2"/>${bars}${ticks}
      <line x1="${x(home)}" x2="${x(home)}" y1="${T - 10}" y2="${B}" stroke="${C.orange}" stroke-width="5" stroke-linecap="round"/>
      <text x="${x(home) + 14}" y="${T + 8}" font-family="IBM Plex Sans" font-weight="600" font-size="24" fill="${C.mist}">Your living room: ${home}%</text>
      <text x="${W - R}" y="${T + 44}" text-anchor="end" font-family="IBM Plex Sans" font-size="19" fill="${C.sub}">Bars: plants' driest month at home</text></svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function thanksgivingCard(D) {
  // Every Thanksgiving high in the default city (South Bend), warmest and coldest in sky, and this year in orange:
  // the forecast (a diamond) before Thanksgiving, the actual high (a dot) once it is in the records.
  const P = D.places.find((p) => p.slug === D.default), R = P.r, fc = P.fc, now = P.now;
  const W = 560, Ht = 360, L = 52, Rt = 24, B = 316, T = 20, lo = 10, hi = 80;
  const x0 = R[0][0], x1 = D.year;
  const x = (yr) => L + (yr - x0) * (W - L - Rt) / (x1 - x0), y = (v) => B - (v - lo) * (B - T) / (hi - lo);
  const grid = [20, 40, 60, 80].map((v) => `<line x1="${L}" x2="${W - Rt}" y1="${y(v)}" y2="${y(v)}" stroke="${C.rule}" stroke-width="2"/><text x="${L - 10}" y="${y(v) + 6}" text-anchor="end" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${v}°</text>`).join("");
  const ticks = [1900, 1950, 2000].map((t) => `<text x="${x(t)}" y="${B + 30}" text-anchor="middle" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${t}</text>`).join("");
  const rec = (r) => r[1] === P.warm || r[1] === P.cold;
  const dots = R.map((r) => `<circle cx="${x(r[0]).toFixed(1)}" cy="${y(r[1]).toFixed(1)}" r="${rec(r) ? 8 : 4.5}" fill="${rec(r) ? C.sky : C.sub}"${rec(r) ? ` stroke="${C.ink}" stroke-width="2"` : ` fill-opacity=".45"`}/>`).join("");
  const med = `<line x1="${L}" x2="${W - Rt}" y1="${y(P.median)}" y2="${y(P.median)}" stroke="${C.sub}" stroke-opacity=".6" stroke-width="2" stroke-dasharray="6 6"/>`;
  const nowm = now ? `<circle cx="${x(x1).toFixed(1)}" cy="${y(now.high).toFixed(1)}" r="10" fill="${C.orange}" stroke="${C.ink}" stroke-width="2"/>` : "";
  const fcm = fc ? (() => { const cx = x(x1), cy = y(fc.high), s = 11; return `<path d="M${cx},${cy - s}L${cx + s},${cy}L${cx},${cy + s}L${cx - s},${cy}Z" fill="${C.orange}" stroke="${C.ink}" stroke-width="2"/>`; })() : "";
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 32px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 72px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 23px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Weather · ${D.places.length} US cities</p><h1>Thanksgiving weather, every year</h1>
      <p class="dek">Each dot is one Thanksgiving's high in ${P.name}, ${P.st} since ${P.first}. Pick your city and see where ${D.year}${now ? " landed" : "'s forecast lands"}.</p></div>
    <div class="chart"><svg width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}">${grid}${ticks}${med}${dots}${nowm}${fcm}</svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function recordLowsCard(D) {
  // Records per 100 by chance, by decade: lows in orange (the signal), highs in sky, dashed line at chance.
  const R = D.decades, W = 520, Ht = 340, L = 56, Rt = 136, B = 300, T = 24, top = 200;
  const x = (i) => L + i * (W - L - Rt) / (R.length - 1), y = (v) => B - v * (B - T) / top;
  const path = (k) => R.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d[k] * 100).toFixed(1)}`).join("");
  const grid = [0, 100, 200].map((v) => `<line x1="${L}" x2="${W - Rt}" y1="${y(v)}" y2="${y(v)}" stroke="${C.rule}" stroke-width="2"${v === 100 ? ` stroke-dasharray="6 6" stroke="${C.sub}" stroke-opacity=".6"` : ""}/><text x="${L - 10}" y="${y(v) + 6}" text-anchor="end" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${v}</text>`).join("");
  const ticks = R.map((d, i) => (R.length - 1 - i) % 4 === 0 ? `<text x="${x(i)}" y="${B + 30}" text-anchor="middle" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${d.d}s</text>` : "").join("");
  const last = R[R.length - 1], n = R.length - 1;
  const end = (v, col, lab) => `<circle cx="${x(n)}" cy="${y(v)}" r="9" fill="${col}" stroke="${C.ink}" stroke-width="3"/>
    <text x="${x(n) + 16}" y="${y(v) + 8}" font-family="IBM Plex Sans" font-weight="600" font-size="24" fill="${C.mist}">${lab} ${Math.round(v)}</text>`;
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 32px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 76px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 24px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Weather · ${D.places.length} US cities</p><h1>Record lows are disappearing</h1>
      <p class="dek">Daily records set each decade, for every 100 chance alone would give.</p></div>
    <div class="chart"><svg width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}">${grid}${ticks}
      <path d="${path("rhi")}" fill="none" stroke="${C.sky}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${path("rlo")}" fill="none" stroke="${C.orange}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
      ${end(last.rhi * 100, C.sky, "Highs")}${end(last.rlo * 100, C.orange, "Lows")}</svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function firstFreezeCard(D) {
  // Each place stacked by the week of its usual first freeze: orange = still waiting, unusually late (the signal),
  // sky = has frozen, rings = still waiting, nothing unusual. Dashed line = the latest day in the records.
  const FROM = 45, TO = 229, NB = Math.ceil((TO - FROM) / 7), W = 560, Ht = 360, L = 6, B = 316;
  const order = { frozen: 0, late: 1, edge: 2, waiting: 3 };
  const bins = Array.from({ length: NB }, () => []);
  D.places.filter((p) => p.med !== null && p.status in order).forEach((p) => bins[Math.max(0, Math.min(NB - 1, Math.floor((p.med - FROM) / 7)))].push(p));
  bins.forEach((b) => b.sort((a, c) => order[a.status] - order[c.status] || a.med - c.med));
  const colW = (W - 2 * L) / NB, r = 4.6, per = 2, col = { frozen: C.sky, late: C.orange, edge: "#8f6230" };
  const dots = bins.map((b, i) => b.map((p, j) => {
    const cx = L + i * colW + colW / 2 + ((j % per) - .5) * (2 * r + 1), cy = B - r - 2 - Math.floor(j / per) * (2 * r + 1);
    return p.status === "waiting" ? `<circle cx="${cx}" cy="${cy}" r="${r - .8}" fill="none" stroke="${C.slateDark}" stroke-width="1.6"/>` : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col[p.status]}"/>`;
  }).join("")).join("");
  const tx = L + (D.now + .5 - FROM) / 7 * colW;
  const mon = [["Sep", 62], ["Oct", 92], ["Nov", 123], ["Dec", 153], ["Jan", 184], ["Feb", 215]].map(([m, o]) => `<text x="${L + (o - FROM) / 7 * colW}" y="${B + 30}" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${m}</text>`).join("");
  const late = D.places.filter((p) => p.status === "late").length;
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 32px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 70px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 24px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .dek b { color: ${C.orange}; font-weight: 600; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Weather · ${D.places.length} US places</p><h1>First freeze dates are running late</h1>
      <p class="dek"><b>${late} places</b> are still waiting, later than 9 falls in 10.</p></div>
    <div class="chart"><svg width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}">
      <line x1="${L}" x2="${W - L}" y1="${B + 3}" y2="${B + 3}" stroke="${C.rule}" stroke-width="2"/>${dots}${mon}
      <line x1="${tx}" x2="${tx}" y1="40" y2="${B + 3}" stroke="${C.mist}" stroke-width="2" stroke-dasharray="5 5"/>
      <text x="${tx + 8}" y="52" font-family="IBM Plex Mono" font-size="18" fill="${C.mist}">Nov 8</text></svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function shortestDayCard(D) {
  // The default city's sunset clock time, Nov 1 to Jan 31: the low point (orange, the signal) comes about two weeks
  // before the shortest day (dashed line). Sky line = sunset time.
  const c = D.cities.find((x) => x.name + ", " + x.st === D.default);
  const a = D.days.indexOf("2026-11-01"), z = D.days.indexOf("2027-01-31"), sol = D.days.indexOf("2026-12-21");
  const es = D.days.indexOf(c.es), W = 560, Ht = 360, L = 110, R = 10, T = 40, B = 300;
  const vals = c.set.slice(a, z + 1), lo = Math.min(...vals), hi = Math.max(...vals);
  const X = (i) => L + (i - a) / (z - a) * (W - L - R), Y = (v) => B - (v - lo) / (hi - lo) * (B - T);
  const path = vals.map((v, k) => (k ? "L" : "M") + X(a + k).toFixed(1) + "," + Y(v).toFixed(1)).join(" ");
  const clock = (m) => { const t = Math.round(m), h = Math.floor(t / 60) % 24; return (h % 12 || 12) + ":" + String(t % 60).padStart(2, "0") + (h < 12 ? " a.m." : " p.m."); };
  const MON = ["Jan.", "Feb.", "March", "April", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
  const md = (s) => { const [, m, d] = s.split("-").map(Number); return MON[m - 1] + " " + d; };
  const gap = sol - es;
  const mon = [["Nov. 1", "2026-11-01"], ["Jan. 1", "2027-01-01"]].map(([m, d]) =>
    `<text x="${X(D.days.indexOf(d))}" y="${B + 34}" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${m}</text>`).join("");
  const ticks = [lo, hi].map((v) => `<text x="${L - 12}" y="${Y(v) + 6}" text-anchor="end" font-family="IBM Plex Mono" font-size="16" fill="${C.sub}">${clock(v)}</text>`).join("");
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 32px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 64px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 24px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .dek b { color: ${C.orange}; font-weight: 600; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Weather · ${D.cities.length} US cities</p><h1>The shortest day doesn't have the earliest sunset</h1>
      <p class="dek">In ${c.name}, the earliest sunset comes <b>${md(c.es)}</b>, ${gap} days before Dec. 21.</p></div>
    <div class="chart"><svg width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}">
      <line x1="${L}" x2="${W - R}" y1="${B + 8}" y2="${B + 8}" stroke="${C.rule}" stroke-width="2"/>${ticks}${mon}
      <line x1="${X(sol)}" x2="${X(sol)}" y1="${T - 10}" y2="${B + 8}" stroke="${C.mist}" stroke-width="2" stroke-dasharray="5 5"/>
      <text x="${X(sol) - 10}" y="${T + 40}" text-anchor="end" font-family="IBM Plex Mono" font-size="18" fill="${C.mist}">Shortest day</text>
      <text x="${X(sol) - 10}" y="${T + 62}" text-anchor="end" font-family="IBM Plex Mono" font-size="18" fill="${C.mist}">Dec. 21</text>
      <path d="${path}" fill="none" stroke="${C.sky}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="${X(es)}" cy="${Y(c.set[es])}" r="9" fill="${C.orange}"/>
      <line x1="${X(es)}" x2="${X(es)}" y1="${Y(c.set[es]) + 10}" y2="${B + 14}" stroke="${C.orange}" stroke-width="2"/>
      <text x="${X(es)}" y="${B + 34}" text-anchor="middle" font-family="IBM Plex Mono" font-size="18" fill="${C.orange}">${md(c.es)}</text>
      <text x="${L}" y="${T - 14}" font-family="IBM Plex Mono" font-size="16" fill="${C.sub}">${c.name} sunset time</text></svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function daysLongerCard(D) {
  // The default city's daylight gained each week after Dec. 21 (Sky bars): a slow start, then faster.
  // The first week's bar is orange (the finding: only a couple of minutes), labeled with the mid-January and fastest weeks.
  const c = D.cities.find((x) => x.name + ", " + x.st === D.default);
  const tot = c.e.map((e, k) => e + c.m[k]), n = tot.length, hi = Math.max(...tot);
  const W = 560, Ht = 360, L = 20, R = 10, T = 50, B = 300, bw = (W - L - R) / n;
  const X = (k) => L + k * bw, Hh = (v) => v / hi * (B - T);
  const MON = ["Jan.", "Feb.", "March", "April", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
  const md = (s) => { const [, m, d] = s.split("-").map(Number); return MON[m - 1] + " " + d; };
  const bars = tot.map((v, k) => `<rect x="${(X(k) + 4).toFixed(1)}" y="${(B - Hh(v)).toFixed(1)}" width="${(bw - 8).toFixed(1)}" height="${Hh(v).toFixed(1)}" rx="2" fill="${k === 0 ? C.orange : C.sky}"/>`).join("");
  const lab = (k, col) => `<text x="${(X(k) + bw / 2).toFixed(1)}" y="${(B - Hh(tot[k]) - 12).toFixed(1)}" text-anchor="middle" font-family="IBM Plex Mono" font-size="18" fill="${col}">+${Math.round(tot[k])}</text>`;
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 32px; }
    .kicker { font: 500 20px "IBM Plex Mono"; letter-spacing: .16em; text-transform: uppercase; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 64px/.95 "Barlow Semi Condensed"; text-transform: uppercase; }
    .dek { font-size: 24px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .dek b { color: ${C.orange}; font-weight: 600; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Weather · ${D.cities.length} US cities</p><h1>When do days start getting longer?</h1>
      <p class="dek">Dec. 22, but slowly. In ${c.name}, the first week adds <b>${Math.round(tot[0])} minutes</b>; by March, ${Math.round(hi)} a week.</p></div>
    <div class="chart"><svg width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}">
      <line x1="${L}" x2="${W - R}" y1="${B + 1}" y2="${B + 1}" stroke="${C.rule}" stroke-width="2"/>${bars}${lab(0, C.orange)}${lab(D.wJan, C.mist)}${lab(n - 1, C.mist)}
      <text x="${L}" y="${B + 34}" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${md(D.weeks[0])}</text>
      <text x="${W - R}" y="${B + 34}" text-anchor="end" font-family="IBM Plex Mono" font-size="17" fill="${C.sub}">${md(D.weeks[n - 1])}</text>
      <text x="${L}" y="${T - 24}" font-family="IBM Plex Mono" font-size="16" fill="${C.sub}">${c.name}: minutes of daylight gained each week</text></svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function coldestDayCard(D) {
  // One dot per city at its typical coldest day, by region: the West sits on the shortest day (dashed line), the rest
  // weeks later. Sentence case (playbook §2, Dec 11, 2026). Sky dots = cities; the dashed line = Dec. 21.
  const regs = ["Northeast", "Midwest", "South", "West"];
  const W = 560, Ht = 380, L = 112, R = 12, x0 = D.x0, x1 = D.x0 + 75;      // Dec. 1 to Feb. 14
  const X = (i) => L + (Math.min(Math.max(i, x0), x1) - x0) / (x1 - x0) * (W - L - R);
  const MON = ["Jan.", "Feb.", "March", "April", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
  const fd = (i) => { const d = new Date(Date.UTC(2001, 6, 1 + i)); return MON[d.getUTCMonth()] + " " + d.getUTCDate(); };
  const rows = [], dots = [];
  let y = 24;
  regs.forEach((r) => {
    const cs = D.cities.filter((c) => c.r === r).sort((a, b) => a.lo - b.lo);
    const st = {};
    cs.forEach((c) => { st[c.lo] = (st[c.lo] || 0) + 1; });
    const h = Math.min(70, Math.max(...Object.values(st)) * 6 + 14), base = y + h;
    rows.push(`<text x="0" y="${base - 4}" font-family="IBM Plex Sans" font-size="20" fill="${C.sub}">${r}</text>` +
      `<line x1="${L}" x2="${W - R}" y1="${base + 4}" y2="${base + 4}" stroke="${C.rule}" stroke-width="2"/>`);
    const seen = {};
    cs.forEach((c) => { const k = seen[c.lo] || 0; seen[c.lo] = k + 1;
      if (k < 9) dots.push(`<circle cx="${X(c.lo).toFixed(1)}" cy="${(base - 4 - k * 6).toFixed(1)}" r="2.8" fill="${C.sky}"/>`); });
    y = base + 14;
  });
  const ticks = [[D.x0, "Dec. 1"], [D.x0 + 31, "Jan. 1"], [D.x0 + 62, "Feb. 1"]].map(([i, t]) =>
    `<text x="${X(i)}" y="${y + 18}" text-anchor="middle" font-family="IBM Plex Mono" font-size="16" fill="${C.sub}">${t}</text>`).join("");
  const sorted = D.cities.map((c) => c.lo).sort((a, b) => a - b), med = sorted[Math.floor((sorted.length - 1) / 2)];
  return `${base}<style>
    .wrap { position: absolute; inset: 56px 72px 56px; display: grid; grid-template-columns: 1fr ${W}px; grid-template-rows: 1fr auto; column-gap: 32px; }
    .kicker { font: 500 20px "IBM Plex Sans"; color: ${C.orange}; margin-bottom: 18px; }
    h1 { font: 700 60px/1 "Barlow Semi Condensed"; }
    .dek { font-size: 24px; line-height: 1.35; color: ${C.sub}; margin-top: 20px; }
    .dek b { color: ${C.orange}; font-weight: 600; }
    .chart { align-self: center; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid ${C.rule}; padding-top: 24px; }
  </style>
  <div class="wrap">
    <div><p class="kicker">Weather · ${D.cities.length} US cities</p><h1>The coldest day of the year comes weeks after the shortest, except in the West</h1>
      <p class="dek">Half of US cities reach their coldest day on <b>${fd(med)}</b> or later.</p></div>
    <div class="chart"><svg width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}">${rows.join("")}
      <line x1="${X(D.sol)}" x2="${X(D.sol)}" y1="8" y2="${y}" stroke="${C.mist}" stroke-width="2" stroke-dasharray="5 5"/>
      <text x="${X(D.sol) - 8}" y="20" text-anchor="end" font-family="IBM Plex Mono" font-size="17" fill="${C.mist}">Dec. 21</text>
      ${dots.join("")}${ticks}</svg></div>
    <div class="foot">${lockup(64)}<span class="url">tallorderdigital.com</span></div>
  </div>`;
}

function homeCard() {
  return `${base}<style>
    .wrap { position: absolute; inset: 0 96px; display: grid; align-content: center; gap: 46px; }
    .tag { font-size: 34px; color: ${C.sub}; line-height: 1.35; }
    .url { position: absolute; left: 96px; bottom: 56px; }
  </style>
  <div class="wrap">${lockup(200)}<p class="tag">Data stories &amp; visualization: the weather, the NBA, and more, told in charts you can play with.</p></div>
  <span class="url">tallorderdigital.com</span>`;
}

(async () => {
  const story = fs.readFileSync(path.join(ROOT, "nba/early-season-mirage-net-rating/index.html"), "utf8");
  const D = JSON.parse(story.match(/const D = (\{.*?\});\n/s)[1]);
  const sd = fs.readFileSync(path.join(ROOT, "nba/shot-diet-three-point-rate/index.html"), "utf8");
  const SD = JSON.parse(sd.match(/const D = (\{.*?\});\n/s)[1]);
  const rc = fs.readFileSync(path.join(ROOT, "nba/role-call-minutes-usage/index.html"), "utf8");
  const RC = JSON.parse(rc.match(/const D = (\{.*?\});\n/s)[1]);
  const ns = fs.readFileSync(path.join(ROOT, "nba/new-team-shot-maps/index.html"), "utf8");
  const NS = JSON.parse(ns.match(/const D = (\{.*?\});\n/s)[1]);
  const it = fs.readFileSync(path.join(ROOT, "nba/injury-tax-missing-stars/index.html"), "utf8");
  const IT = JSON.parse(it.match(/const D = (\{.*?\});\n/s)[1]);
  const rn = fs.readFileSync(path.join(ROOT, "nba/ready-now-rookie-age/index.html"), "utf8");
  const RN = JSON.parse(rn.match(/const D = (\{.*?\});\n/s)[1]);
  const th = fs.readFileSync(path.join(ROOT, "nba/check-the-take-heat-luck/index.html"), "utf8");
  const TH = JSON.parse(th.match(/const D = (\{.*?\});\n/s)[1]);
  const tl = fs.readFileSync(path.join(ROOT, "nba/check-the-take-luka-unguardable/index.html"), "utf8");
  const TL = JSON.parse(tl.match(/const D = (\{.*?\});\n/s)[1]);
  const es = fs.readFileSync(path.join(ROOT, "nba/early-season-surprises-held-up/index.html"), "utf8");
  const ES = JSON.parse(es.match(/const D = (\{.*?\});\n/s)[1]);
  const tk = fs.readFileSync(path.join(ROOT, "nba/check-the-take-kessler-field-goal-percentage/index.html"), "utf8");
  const TK = JSON.parse(tk.match(/const D = (\{.*?\});\n/s)[1]);
  const tw = fs.readFileSync(path.join(ROOT, "nba/check-the-take-wembanyama-rim-shots/index.html"), "utf8");
  const TW = JSON.parse(tw.match(/const D = (\{.*?\});\n/s)[1]);
  const sf = fs.readFileSync(path.join(ROOT, "nba/every-season-starts-fast-pace-fouls/index.html"), "utf8");
  const SF = JSON.parse(sf.match(/const D = (\{.*?\});\n/s)[1]);
  const tr = fs.readFileSync(path.join(ROOT, "nba/dashboards/team-ratings/index.html"), "utf8");
  const TR = JSON.parse(tr.match(/const D = (\{.*?\});\n/s)[1]);
  const mt = fs.readFileSync(path.join(ROOT, "politics/midterms-2026/index.html"), "utf8");
  const MT = JSON.parse(mt.match(/const D = (\{.*?\});\n/s)[1]);
  const dv = fs.readFileSync(path.join(ROOT, "politics/midterms-2026/districts/index.html"), "utf8");
  const DV = JSON.parse(dv.match(/const D = (\{.*?\});\n/s)[1]);
  const sw = fs.readFileSync(path.join(ROOT, "travel/seaweed-beaches-sargassum/index.html"), "utf8");
  const SW = JSON.parse(sw.match(/const CMP = (\{.*?\});\n/s)[1]);
  const sc = fs.readFileSync(path.join(ROOT, "numbers/state-vs-country-size/index.html"), "utf8");
  const SC = JSON.parse(sc.match(/const D = (\{.*?\});\n/s)[1]);
  const ak = fs.readFileSync(path.join(ROOT, "numbers/state-vs-country-size/alaska/index.html"), "utf8");
  const AK = JSON.parse(ak.match(/const D = (\{.*?\});\n/s)[1]);
  const fd = fs.readFileSync(path.join(ROOT, "travel/flight-delays-us-airlines/index.html"), "utf8");
  const FD = JSON.parse(fd.match(/const D = (\{.*?\});\n/s)[1]);
  const dm = fs.readFileSync(path.join(ROOT, "travel/flight-delays-domino-effect/index.html"), "utf8");
  const DM = JSON.parse(dm.match(/const D = (\{.*?\});\n/s)[1]);
  const bb = fs.readFileSync(path.join(ROOT, "culture/blockbusters-got-longer/index.html"), "utf8");
  const BB = JSON.parse(bb.match(/const D = (\{.*?\});\n/s)[1]);
  const rl = fs.readFileSync(path.join(ROOT, "weather/record-lows-disappearing/index.html"), "utf8");
  const RL = JSON.parse(rl.match(/const DATA = (\{.*?\});\n/s)[1]);
  const tg = fs.readFileSync(path.join(ROOT, "weather/every-thanksgiving-weather/index.html"), "utf8");
  const TG = JSON.parse(tg.match(/const DATA = (\{.*?\});\n/s)[1]);
  const ff = fs.readFileSync(path.join(ROOT, "weather/first-freeze-running-late/index.html"), "utf8");
  const FF = JSON.parse(ff.match(/const DATA = (\{.*?\});\n/s)[1]);
  const sd2 = fs.readFileSync(path.join(ROOT, "weather/shortest-day-of-the-year/index.html"), "utf8");
  const SDY = JSON.parse(sd2.match(/const DATA = (\{.*?\});\n/s)[1]);
  const dl = fs.readFileSync(path.join(ROOT, "weather/when-do-days-get-longer/index.html"), "utf8");
  const DL = JSON.parse(dl.match(/const DATA = (\{.*?\});\n/s)[1]);
  const cd = fs.readFileSync(path.join(ROOT, "weather/coldest-day-of-the-year/index.html"), "utf8");
  const CD = JSON.parse(cd.match(/const D = (\{.*?\});\n/s)[1]);
  const hp = fs.readFileSync(path.join(ROOT, "nature/houseplants-native-homes/index.html"), "utf8");
  const eg = fs.readFileSync(path.join(ROOT, "economy/egg-prices-by-year/index.html"), "utf8");
  const EG = JSON.parse(eg.match(/const D = (\{.*?\});\n/s)[1]);
  const HP = JSON.parse(hp.match(/const D = (\{.*?\});\n/s)[1]);
  const fg = fs.readFileSync(path.join(ROOT, "geography/fastest-growing-states/index.html"), "utf8");
  const FG = JSON.parse(fg.match(/const D = (\{.*?\});\n/s)[1]);
  FG.headline = fg.match(/<h1>(.*?)<\/h1>/)[1];
  const cards = [
    ["nba/early-season-mirage-net-rating/share.png", storyCard(D.curve5.avg)],
    ["nba/shot-diet-three-point-rate/share.png", shotDietCard(SD.curve.avg)],
    ["nba/role-call-minutes-usage/share.png", roleCallCard(RC.stab)],
    ["nba/new-team-shot-maps/share.png", newSpotsCard(NS.players.find((p) => p.name === "LeBron James"))],
    ["nba/injury-tax-missing-stars/share.png", injuryCard(IT.stars, IT.tiers.star.median, IT.slope)],
    ["nba/ready-now-rookie-age/share.png", readyNowCard(RN)],
    ["nba/check-the-take-heat-luck/share.png", takeHeatCard(TH)],
    ["nba/check-the-take-luka-unguardable/share.png", takeLukaCard(TL)],
    ["nba/early-season-surprises-held-up/share.png", surprisesCard(ES)],
    ["nba/check-the-take-kessler-field-goal-percentage/share.png", takeKesslerCard(TK)],
    ["nba/check-the-take-wembanyama-rim-shots/share.png", takeWembyCard(TW)],
    ["nba/every-season-starts-fast-pace-fouls/share.png", startsFastCard(SF)],
    ["nba/dashboards/team-ratings/share.png", teamRatingsCard(TR)],
    ["nba/dashboards/game-overview/share.png", gameOverviewCard()],
    ["nba/dashboards/team-profile/share.png", teamProfileCard()],
    ["nba/dashboards/player-profile/share.png", playerProfileCard()],
    ["nba/dashboards/hot-cold/share.png", hotColdCard()],
    ["nba/league/share.png", leagueCard("summary")],
    ["nba/league/four-factors/share.png", leagueCard("factors")],
    ["nba/league/shot-profile/share.png", leagueCard("shots")],
    ["nba/weird-stat/share.png", weirdStatCard()],
    ["politics/midterms-2026/share.png", midtermsCard(MT)],
    ["politics/midterms-2026/results/share.png", resultsCard()],
    ["politics/midterms-2026/districts/share.png", districtsCard(DV)],
    ["travel/seaweed-beaches-sargassum/share.png", seaweedCard(SW)],
    ["numbers/state-vs-country-size/share.png", stateCard(SC)],
    ["numbers/state-vs-country-size/alaska/share.png", stateCard(AK, { state: "US-Alaska", under: "US-Texas", sLabel: "Alaska", uLabel: "Texas",
      kicker: "Numbers · State sizes", title: "How big is Alaska, really?", dek: `Alaska has ${AK.words.tx_x} times as much land as Texas, and about a fifth as much as the lower 48.` })],
    ["travel/flight-delays-us-airlines/share.png", flightDelaysCard(FD)],
    ["travel/flight-delays-domino-effect/share.png", dominoCard(DM)],
    ["culture/blockbusters-got-longer/share.png", blockbustersCard(BB)],
    ["weather/record-lows-disappearing/share.png", recordLowsCard(RL)],
    ["weather/first-freeze-running-late/share.png", firstFreezeCard(FF)],
    ["weather/every-thanksgiving-weather/share.png", thanksgivingCard(TG)],
    ["weather/shortest-day-of-the-year/share.png", shortestDayCard(SDY)],
    ["weather/coldest-day-of-the-year/share.png", coldestDayCard(CD)],
    ["weather/when-do-days-get-longer/share.png", daysLongerCard(DL)],
    ["nature/houseplants-native-homes/share.png", houseplantsCard(HP)],
    ["numbers/how-much-is-a-billion/share.png", billionCard()],
    ["economy/egg-prices-by-year/share.png", eggCard(EG)],
    ["geography/fastest-growing-states/share.png", growthCard(FG)],
    ["assets/share-home.png", homeCard()],
  ];
  // Only build the cards named on the command line, if any (e.g. node tools/share-cards.js nba/dashboards).
  const only = process.argv.slice(2);
  if (only.length) cards.splice(0, cards.length, ...cards.filter(([out]) => only.some((o) => out.startsWith(o))));
  for (const [out] of cards) fs.mkdirSync(path.dirname(path.join(ROOT, out)), { recursive: true });
  const browser = await chromium.launch();
  for (const [out, html] of cards) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.setContent(`<!doctype html><meta charset="utf-8">${html}`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(ROOT, out) });
    console.log("wrote", out);
    await page.close();
  }
  await browser.close();
})();
