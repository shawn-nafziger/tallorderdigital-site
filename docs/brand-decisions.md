# Tall Order Digital — Brand Decisions

Last updated: November 9, 2026

**Master copy: `docs/brand-decisions.md` in the `tallorderdigital-site` repo.** Project copies are for reference.

**Colors, typography and chart rules now live in `design-system-and-dataviz-playbook.md`** (adopted Oct 29, 2026). Where this doc and the playbook disagree, the playbook wins.

## Positioning: DECIDED (revised Nov 4, 2026; emphasis and one-liner revised Dec 1, 2026)
**Tall Order Digital is a data visualization and data storytelling site, not a portfolio or services site.** It shows Shawn's data viz and storytelling skills through the work itself: data stories (weather and the general stories lead since Nov 16, 2026, with the NBA third; it was NBA first until then) and public dashboards.

- **Portfolio and Power BI live on shawnnafziger.com.** Tall Order Digital doesn't promote Power BI or consulting work. The About page mentions the day job (BI and data-visualization analyst using tools like Power BI and Contentsquare) as background, and links to shawnnafziger.com.
- **The site's one-line description (Dec 1, 2026, Shawn):** "Data stories and visualization: the weather, the NBA, and whatever we're curious about next, told in charts you can play with." It's the home page's search description and the site's description in structured data; the intro under the logo says the same, followed by "Every story shows what the numbers say, how sure we can be, and why it matters." The home share image (`assets/share-home.png`, from `tools/share-cards.js`) reads "Data stories & visualization: the weather, the NBA, and more, told in charts you can play with." Why: "too good to pass up" talked about the data, but the point is making data fun to explore through visuals (Shawn). "Charts you can play with" shows that instead of claiming the site is fun, and the second sentence keeps the trust half. Use the same line on LinkedIn, Buttondown and shawnnafziger.com (`docs/seo-standards.md` §8, one consistent identity). Before: "…the NBA, the weather, and anything else where the data is too good to pass up" (Nov 8–Dec 1, 2026), and before that "…with a focus on NBA analytics."
- Tagline candidate: "Find what stands out." (ties to the logo's standout bar; not yet decided)

## Site structure: DECIDED (Nov 8, 2026)
Readers come for NBA, for weather, or for everything else, and NBA will publish far more often than the rest (a daily automated piece is coming). So the site splits into **topic pages** plus one page for everything else, and nothing is listed twice.

- **Menu look (redesign, Dec 11, 2026):** sentence case in the body font instead of monospace capitals; the current section underlined in ink, not orange; the divider before About kept; **Subscribe as a small teal button**, the only filled item in the header, since the email list is the first way the site will earn money; on phones, two rows (logo and icons, then topics and Subscribe), with About after the topics where it fits (385px and wider) until footers link it. Mockups and decision record: the redesign brief (claude.ai/artifact/X6kr2KPQfzn5o4yywq1nGb) and canvas (claude.ai/artifact/W5GZkp4gVPPYwhHoQvzMez).
- **Menu (revised Nov 16, 2026):** Data stories · Weather · NBA | About · Subscribe. Shawn's call: the site leans toward weather and the general stories, with NBA third. "More stories" became **Data stories** because "More" only works as the last item; first in the list, "Data stories" reads as the general section. Phones show "Stories". Each topic gets a faint underline so the three read as separate items; the current one keeps its orange underline. The home doors follow the same order. (Before: NBA · Weather · More stories | About · Subscribe (a thin divider before About since Nov 9, 2026, setting the topics apart from the site links; Shawn chose it over moving About after Subscribe or a plain wider gap), then search and the light/dark button. "More stories" shortens to "More" on narrow phones. Dashboards left the menu: each topic page shows its own, and the home page links the dashboards hub (`dashboards/`), which stays live.)
- **Strict split:** NBA content appears only under NBA, weather only under Weather. **More stories** (`stories/`) holds everything else (politics and travel today) and is expected to grow quickly.
- **Geography topic (Dec 15, 2026, Shawn):** `geography/` on the Data stories page (with its own filter button) for stories about states, places and where people live. Named to match a planned geography trivia game (`trivia/geography/`), so stories and game can link to each other under one name; chosen over "Places" and "States". First story `geography/fastest-growing-states/` (Dec 23, 2026); Compare any two states and the population density map are planned there. Published size stories stay in `numbers/` ("sense of scale").
- **Series:** every NBA and weather story carries a series (NBA: Check the Take, Weird Stat, Focus stories; weather: Month in review, Record watch, Focus stories, Showpieces; names to be settled once the real mix is known). Each topic page lists every piece newest first with a series filter, and adds "By series" once two or more series have pieces. The existing non-Check-the-Take stories are Focus stories. **Reader-facing labels (Dec 1, 2026, plain-language standard):** "Focus story" shows as **Story** and "Showpiece" as **Featured visual** (the same name as the home page pill) on cards, filter buttons and the series cards; the keys (`focus`, `showpiece`) and `?series=` links are unchanged.
- **NBA page (`nba/`):** Latest Tall Take box, the full NBA list, Browse by series (one small card per series that links to all of it; no story lists, so nothing repeats the Latest list; Nov 8, 2026), the NBA dashboards, the email sign-up. A predictions scorecard is added only once there are graded predictions.
  - Tall Takes moved to `nba/takes/`; every old `takes/` address redirects.
  - Check the Take has a series page at `nba/check-the-take/`; its stories stay at `nba/<slug>/`.
- **Weather page (`weather/`):** the Weather Almanac first (it lives at `weather/almanac/`, built in weather-live and added when the site publishes; at weather.tallorderdigital.com until Nov 10, 2026), then weather stories. The planned "Today in your city" and "Most unusual today" blocks (300+ cities) wait until weather-live publishes a small daily file the page can read. Commit only to a cadence that can be kept.
- **Sentence case sitewide (Dec 11, 2026):** the shared styles drop capitals from page names, labels, back links, section headings and "Open … →" links on every site page; small labels move to the body font. Pages built from templates in other repos follow when those templates are updated.
- **Topic pages (redesigned Dec 11, 2026, to match the home page):** Data stories, Weather and NBA lost their filled cards: the top pieces sit in two columns under an ink line, the stories are rows with a small chart card, headings are in sentence case and hovers underline in ink instead of turning orange. Details in the playbook §6.7 "Topic pages". The series page (`nba/check-the-take/`) shares the rows; its intro and section labels moved to sentence case with every other site page the same day.
- **Home page (redesigned Dec 11, 2026, direction B of the redesign canvas):** the newest Featured visual as the lead with its chart, "Also new" (five newest, numbered) beside it, then one column per topic in menu order, then trivia and guide links and the email signup; the Featured visual, Trivia and Saved pills are gone. Details in the playbook §6.7. Before that: three doors (NBA, Weather, More stories), each with its newest pieces; the Weather door leads with the Almanac. **All three doors are the same size (Nov 8, 2026):** the site is becoming a general data-stories site, and the NBA focus lives on the menu and the `nba/` page. The NBA door shows the game summaries (Game Overview, as "Last night's games, and what decided each one"), the weird stat and the newest focus story; Tall Takes and Check the Take stay on the NBA page, as they draw fewer new readers. Old `?topic=` links forward to the matching page.
- **How it's kept current:** story cards live on their topic page; `tools/build-hubs.js` sorts them and writes the series sections, series pages, Latest Tall Take box and home doors. Later, the data repos could write a list of pieces the site reads instead.
- **Reader's city (when the live weather blocks arrive):** chosen once and remembered in the browser (`localStorage`, like `tod-theme`), never a cookie sent to the server and never in a URL; no location or IP detection; a "Change city" control always visible.
- Later, maybe: per-topic options for the weekly email (Buttondown tags).
- Design canvas (Home, NBA, Check the Take, Weather; light and dark): https://claude.ai/artifact/Txb3Rr3KS4HA6iekMaBn7G. The built pages use the site's existing look (story cards with chart previews) rather than the canvas's cards.

## Showpieces: DECIDED (Nov 16, 2026)
- A **showpiece** is one big interactive visual with its own look, built with no rules beyond data-viz best practice (no playbook palette or type), to see how far a single picture can go. It's a series label (`showpiece`), not a section: each showpiece lives under its topic (`weather/year-of-daylight-hours/`), so addresses follow the subject and never move.
- First: "A year of daylight, every minute of it" (`weather/year-of-daylight-hours/`), published Nov 16, 2026. Built dark-only, with no light/dark button on the page (until Dec 1, 2026).
- **Light/dark on showpieces (Dec 1, 2026, Shawn):** every showpiece shows the light/dark button like every other page, so the menu is the same everywhere. The site opens dark, so most readers see a showpiece fully dark, as designed. A reader who picks light gets the page around the chart in the site's light palette (text, step cards, controls, live panel, tables, header and footer), while the chart cards stay dark, like a framed photo: the moons, the night sky and the aurora only work on black. Each page's CSS has a `light-frame:start`/`light-frame:end` block: light tokens under `:root[data-theme="light"]`, and the chart cards (`.stage`, plus `.kpchart` and `.infotip` on the northern lights page) redeclare their dark colors so they never change. Applied to the daylight, northern lights and moonlight pages; new showpieces are built the same way.
- "How warm was every day since 1900 in your city?" (`weather/every-day-since-1900/`), Dec 2, 2026. Each Almanac place has its own version at `weather/almanac/<place>/every-day/`, rebuilt every morning in weather-live; the showpiece page features Chicago and links every place.
- **Frame in the site's style (Dec 12, 2026, Shawn):** the showpieces keep their colorful, interactive charts untouched, and the frame around them moves to the redesign: Barlow headlines (the colored headline words stay), IBM Plex Sans text, sentence case, stone-tag switches and square ink step buttons, from one shared file, `assets/showpiece-frame.css`, linked by `tools/apply-header.py`. Details: `docs/showpiece-build-guide.md` → Rules that still apply.
- Later, once there are two or three: a `/featured/` collection page listing showpieces across topics (a hub of links, not a folder they live in), linked from the home page and from shawnnafziger.com.
- Sister page: the T15 story "Shortest Day of the Year" (`weather/shortest-day-of-the-year/`, in progress) owns the "shortest day" searches; the showpiece owns "hours of daylight", day length, polar night and Alaska daylight. Link them both ways when T15 publishes.

## Copyright and reuse: DECIDED (Nov 9, 2026)
- **Owner:** Tall Order Digital LLC (a registered LLC). Use the exact legal name from the state filing.
- **Footer notice on every page** (live Nov 9, 2026), on its own line; any footer links that used to share that line ("More stories", "NBA" and so on) now sit on the line below:
  > © 2026 Tall Order Digital LLC. Charts and text may be shared with credit and a link.
  - Same line on the Weather Almanac (city pages and its main page, from `weather-live/almanac/` templates).
  - Story pages and daily dashboards are generated in the data repos, so their templates carry the line too; a new template copied from an existing one gets it.
  - Each page's data credit stays where it is (playbook §6.8). When the site runs into 2027, update the year or use a range ("© 2026–2027").
- **Reuse:** readers may share charts and text with credit and a link, because shared charts spread the name. If a formal license is wanted later, CC BY 4.0 says the same thing in standard terms.
- **What the notice covers:** the analysis, charts, writing, code and design. Raw facts and stats can't be copyrighted, and US government weather data (NOAA) is public domain. Check each data source's terms of use (especially NBA data) for credit or commercial-use limits.
- **AI-assisted work:** only the human-authored parts are protected, so don't rely on the notice for mostly generated pieces.
- **Ownership:** work Shawn creates belongs to him personally until he assigns it, so the notice is fully accurate only once a written IP assignment to the LLC is signed (see open items). Trademark search and any filing go in the LLC's name; once the mark is in use, "™" can follow it without registration ("®" only after registration).
- Copyright registration is optional (needed only before suing); the Copyright Office's group option for short online articles keeps it cheap if it's ever wanted.
- Not legal advice; see a lawyer if the site starts earning money or important work gets copied.

## Privacy notes (working, Nov 8, 2026)
- Saving the reader's theme and city in their own browser is a user-chosen preference; no cookie banner is expected for it. Not legal advice; revisit if the site adds location detection or third-party embeds.
- Third-party embeds (Power BI publish-to-web, video, social) can set their own cookies: use the image fallback, and consider "click to load" on desktop.

## Business direction (working, revised Nov 4, 2026)
- Tall Order Digital: data stories, dashboards and the weekly email build an audience and show the skills.
- shawnnafziger.com: the portfolio, including Power BI work and case studies.
- Launch: soft launch to friends by text (Nov 4, 2026), asking for feedback; links carry `?ref=text` so GoatCounter shows them as their own source.

## Superseded positioning (Oct 28-29, 2026, kept for history)
- "Tall Order Digital turns scattered data sources into Power BI dashboards and data visualizations that tell stories people understand", aimed at small and mid-sized businesses, with the NBA and weather projects as Power BI case studies, Power BI and data viz project work as early revenue, productized templates/retainers/training later, and weather-sensitive businesses as a niche to test.

## Logo: DECIDED — Direction "A+", colors "Option 3: teal-to-sky steps" (Oct 29, 2026)
- Mark: four bars sorted tallest to shortest, left to right. The first bar is orange and much taller than the rest; the three shorter bars step down evenly in height **and fade in color toward the background**. It reads as "tall" + "order" and as the outlier.
- Bar geometry (100 × 100 grid, bar width 18, gap 6, corner radius 3, shared baseline at y = 94):
  - Orange: height 88
  - Shorter bars: heights 44, 34, 24

### Logo colors
| Element | Light backgrounds (Paper / white) | Dark backgrounds (Deep) |
|---|---|---|
| Tall bar | Orange `#F99A2B` | Orange `#F99A2B` |
| Bar 2 (h 44) | Teal `#0A3746` | Sky `#7FC4D6` |
| Bar 3 (h 34) | Mid `#366F80` | `#4F8D9E` |
| Bar 4 (h 24) | Light `#62A8BB` (Sky darkened so it holds at favicon size) | `#2E6272` |
| "TALL ORDER" | Ink `#201914` | Paper `#F3F4EF` |
| "DIGITAL" | Bark `#4A403A` | Stone `#DDDAD3` |
| App-icon tile | — | Deep `#03222C` (bars use the dark-background colors) |

- Principle: on both themes the shorter bars fade **toward the background**; only orange stays fully saturated.
- `#366F80`, `#62A8BB`, `#4F8D9E` and `#2E6272` are logo-only shades derived from the playbook's Sky → Teal → Deep ramp; they are not chart tokens.
- Wordmark: "TALL ORDER" in Barlow Semi Condensed Bold, with "DIGITAL" below in Barlow Semi Condensed SemiBold, widely letterspaced (0.52em) and indented to start under the stem of the T.
- Order stays tallest-first. Flipping was considered and rejected: rising bars look like a phone signal-strength icon and a generic growth chart.
- Logo kit rebuilt Oct 29 with these colors (Tall-Order-Digital-logo-kit.zip) and live on the website (`assets/brand/`). The logo colors are also in the playbook.
- Design canvas (artboard "A+ new palette · 3 Teal-to-sky steps"): https://claude.ai/artifact/RwgWsq1ir3xf8Ni8wPvNt2

### Animated logo: DECIDED (Nov 9, 2026)
- **The motion:** sixteen dots in a 4×4 grid, already in the logo's colors but mixed up, swirl about two turns around the center. In the last stretch of the spiral each dot widens into its slice of a bar, so the bars come straight out of the swirl (7 + 4 + 3 + 2 dots for the 88 / 44 / 34 / 24 bars). The orange bar settles with a small bounce, then "TALL ORDER" wipes in and "DIGITAL" tightens to its 0.52em spacing. About 3.6 seconds.
- **Where it runs:** once per visit, on whichever page the reader lands on (`sessionStorage` key `tod-intro`, shared across the site): the small header logo (since Nov 23, 2026, when the home page dropped its big hero logo; before that the home page played it on the hero). Every page after that in the same visit shows the static logo. Readers with "reduce motion" on, or without JavaScript, always see the static logo. Shawn chose "first page per visit" over every page load, a shorter every-page version, or hover-only (Nov 9, 2026).
- **Code:** part of the sitewide header. The intro code sits in `assets/site-header.js`, the rule that hides the static logo until it starts sits in `assets/site-header.css`, and a one-line guard script goes in each page's `<head>` right after the saved-theme line (it shows the static logo after 2 s if the intro never starts). `tools/apply-header.py` writes all three, so every page that carries the header gets it. Colors come from the existing `m-o`/`m-2`/`m-3`/`m-4` classes, so it follows light/dark mode.
- **Still to do:** run `tools/apply-header.py` on the templates in the data repos (nba-analytics stories, daily dashboards and weird stat; weather-intelligence; politics-analytics; travel-analytics; the Almanac templates in weather-live), so regenerated pages keep the intro.
- Motion study (replay, scrubber, slow motion; v3 is the one chosen): https://claude.ai/artifact/8j3xdU3sT76Q7Ess7mMKas
- Later, maybe: an MP4/GIF export for video intros and social clips, and a looping version as a dashboard loading state.

### Rejected directions
- Original scatter plot with magnifier and basketball: too detailed for small sizes; basketball ties the brand to sports only.
- B "The outlier" (dot grid with one orange dot): liked the concept, but it blurs at small sizes and doesn't connect to the name.
- Oct 29 bar-color options not chosen: solid teal (too heavy), bark/stone (stone competes with orange on dark), orange + burnt.

## Superseded (Oct 28, kept for history)
- Colors: orange #E8912D, slate #46536F, ink #1F2638, mist #F2F3F7. Replaced by the playbook's Paper / Ink / Teal / Orange palette and the logo colors above.
- Body type: Barlow. Replaced by IBM Plex Sans (body) and IBM Plex Mono (data); Barlow Semi Condensed stays for headlines and the logo.

- Site menu "Stories · Dashboards · About" with one mixed, filterable story list on the home page (Nov 2-7, 2026): replaced by the topic pages above, because daily NBA pieces would bury everything else.

## Featured visual pill: DECIDED (Nov 16, 2026)
- A small "Featured visual" pill under the home page intro links the newest showpiece (first: "A Year of Daylight, Every Minute of It"). A stand-in until the `/featured/` collection page exists (two or three showpieces); then the pill points there. Thin orange outline (Shawn's call, Nov 16, 2026): the one decorative use of the signal color, so the featured piece stands out; the text stays ink.
- **Layout (Nov 23, 2026, Shawn chose "B2" from four mockups):** the home page dropped its big logo (the header already shows it; the main heading stays, hidden, for screen readers and search engines) and starts close under the header. The Featured visual and Weather trivia pills stack, one per line, each in two lines: the label on top, the title below, the arrow at the right (corners 14 px instead of fully round, so two lines sit well). The topic cards now start about 160 px higher on desktop.

## Evergreen story dates: DECIDED (Nov 16, 2026)
- Stories not tied to a moment show **"Updated <date>"** and their data range instead of a publish date, and sort by the updated date, so refreshing one brings it back up. First five (Shawn confirmed Nov 16): Phoenix After Dark, Record Lows Are Disappearing, Why your houseplants survive your living room, Movies didn't get longer. Blockbusters did., and The later you fly, the more likely you'll be late.
- Timely pieces keep their publish date: every NBA story so far (Check the Take included), Tall Takes, Record watch, the midterms pieces and the seaweed story. Reference pages (Stats, explained, About, the Almanac) show no story date.
- Search engines still get the original publish date (`datePublished`) and the updated date (`dateModified`).

## Trivia: DECIDED (weather Nov 17, NBA Nov 24, 2026)
- **NBA trivia (Nov 24, 2026; Shawn: "let's start the NBA trivia"):** its own game at `trivia/nba/`, for a different audience than the weather game. Questions come from the same NBA.com statistics the NBA stories and dashboards already publish, credited the same way (footer line), so it adds no new data-terms exposure. Version 1 uses finished regular seasons only (2020-21 through 2025-26), so no answer changes: season and six-season totals, team records, draft order, pre-draft teams and undrafted players. Totals, not averages, with games played shown in every answer. **Two sets (Shawn, Nov 24, 2026: "one for current season, one for prior seasons"):** *This season*, built every morning in nba-analytics (`dashboards/trivia/`) from the box scores through last night, with each day's five frozen once posted and re-checked a second way, published straight to `main` with the dashboards (`trivia/nba/season.json` joins the daily-publish list); and *Past seasons*, the six finished seasons above. This season is the default. Search demand: "nba trivia" 8,100/mo (difficulty 25), "nba trivia questions" 1,900 (22), "nba trivia questions and answers" 590 (25).
- **`trivia/` is now the trivia home page** listing every game; the home page pill ("Trivia · Weather and NBA") points there. It becomes the general game, mixing every topic, once that's built.

### Weather trivia (Nov 17, 2026)
- **What:** a daily trivia game at `trivia/weather/` ("Weather trivia"; first published at `trivia/` and moved the same evening so each game gets its own address: future games such as NBA trivia go at `trivia/<topic>/` as separate games for separate audiences, and `trivia/` forwards to the weather game until there's a second topic. Then `trivia/` becomes the **general trivia game**, mixing every topic, with links to each topic's own game (Shawn, Nov 16, 2026: "maybe we get to the point of having a bunch of topics")): **Today's 5** (the same five questions for everyone each day, a shareable row of squares, orange for right and gray for wrong) and **Keep playing** (a streak drawn from the whole bank). Shawn chose both modes, Nov 16, 2026.
- **Data first, no hand-written questions:** every question and answer is generated from the Weather Almanac's own numbers (1991–2020 normals, all-time records, record lows since 2000) and NOAA's solar equations for daylight, with minimum gaps so no answer hinges on rounding. Each reveal shows the numbers as a small chart and links the city's Almanac page or the story it came from. NBA questions can join later from facts compiled by hand (facts aren't copyrighted); no automated NBA.com feed.
- **Not in the menu (Shawn, Nov 16, 2026: the menu is getting crowded).** It has its own top-level address so links never change, a second pill under the home page's Featured visual ("Weather trivia · Play today's 5"), and a card under the Almanac on the Weather page. Promote it to the menu later if people play it; that's a one-line change in `tools/apply-header.py`.
- **Privacy:** answers and scores stay in the reader's browser (localStorage); the About page's privacy section says so. GoatCounter gets `trivia/weather/daily-done/<score>`, `trivia/weather/endless` and `share/trivia-weather` events. Saved progress uses `tod-trivia-weather-*` keys, so each game keeps its own.
- Generator and page source: the Tall Order Digital project, `claude/weather-trivia/` (README there).

## Saved stories and charts: DECIDED (Nov 24, revised Nov 30, 2026)
- **No login.** The saved list lives in the reader's browser; `saved/` shows it, and "Copy a link to this list" moves it to another device. `saved/` is `noindex`.
- **Menu (Nov 30):** a bookmark between Subscribe and search, with a small ink badge counting saved items. It appears only once the reader has saved something, so first-time visitors see the same menu as before. It links to `saved/`.
- **On a chart (Nov 30):** a bookmark icon at the chart's top right, beside the title (hollow until saved, filled once saved), with the confirmation in a short note at the bottom of the screen. It replaced a "Save chart" line under the title. **"How to read a <chart> →" moved to the bottom of the chart card.** The point, in Shawn's words: too much to read before the chart. A chart card now opens with its title, subtitle, key and the chart.
- **On a story:** "Save" beside the Share button under the intro, and "Save this story" beside "Share this story" at the end.
- Ink, never orange, like the other buttons (orange is for data).

## Use this chart on your site: DECIDED (Dec 16, 2026)
- **What:** readers can put one of our charts on their own site, with a credit line linking back to the story. Taken from Flourish (which spreads through embeds that carry its name), built into our own pages instead of using Flourish (Shawn, Dec 13, 2026). Every embed with its credit line is a backlink for the growth plan's link-building track.
- **How:** a `</>` icon just left of each chart's bookmark, ink like the other icons, never orange; tooltip "Use this chart on your site". Nothing extra above the chart (the Nov 30 rule). The panel offers light or dark, "Copy code" and "Copy a link instead", and one line of terms that matches the footer: free to use with the credit line and link.
- **The frame shows the chart card only**, light by default (most sites are light), with "From Tall Order Digital: <story> →" and the data credit under it. No header, share row, subscribe card or bookmarks.
- **Opt-in, story by story:** only stories whose data allows others to show the charts. First: the first-freeze story (NOAA). Left out for now: NBA charts until NBA.com's terms are checked; Open-Meteo, IMDb and Queue-Times data; showpieces (next, one by one, starting with the hurricane map and the aurora page); dashboards and daily pages.
- **No new pages:** the embed address is the story with `?embed=<chart id>`, so search engines still see one page. Chart ids, already permanent for Saved, now also live on other sites.
- **Still to do:** add `data-embed` to the first-freeze story's template in weather-intelligence (`--embed-on`), or a re-copied page drops the button; then opt in more stories. Rule and details: `CLAUDE.md` → "Use this chart on your site".

## Story layout: DECIDED (Nov 30, 2026)
- **One frame for every story:** 860px column; text 680px, starting at the same left edge as the charts; every chart on a card. Shawn: the chart cards "look so much better", and differences are fine only when there's a reason. Reasons that count: showpieces, the seaweed story, dashboards and the Almanac, small inline examples in reference text. Rule and details: the playbook, section 6, "Story layout".
- **Travel stories moved onto it** (Shawn chose "match the site" over keeping 1080px-wide maps, Nov 30, 2026). Their maps lost about 20% of their width.
- **Fixed Dec 1, 2026:** the shortest-day story (weather-intelligence) and the true-shooting explainer (nba-analytics) now put their charts on cards.
- **Still to fix:** the power-demand story (760px to 860px), in the "Multi-source data viz" project.

## Story headlines: DECIDED (Dec 4, 2026)
- **One headline style for every story:** sentence case, up to 52px on desktop and 32px on phones, no wider than the 680px reading column, from one shared file (`assets/headline.css`). Shawn chose it ("B") over keeping capitals at 56px ("A") or a quieter 44px ("C"). Rule: the playbook, section 6, "Headlines".
- **Why:** 14 headline styles had built up, one per template family; the most common (88px capitals in a 680px column, from the first NBA template) was built for short titles, and the plain-language rule made headlines full sentences. The longest ran 7 lines and filled most of a laptop screen; now 3 at most on desktop.
- **Section headings stay in capitals** (Shawn, Dec 4, 2026). Index and reference pages get a smaller "page name" style, also in capitals. Showpieces and the seaweed story keep their own look. **Changed Dec 11, 2026:** sentence case everywhere, section headings and page names included (Shawn: normal capitalization reads better); see the playbook §2.
- Four weather headlines written in Title Case were changed to sentence case (Thanksgiving, first freeze, record lows, best-weather cities). Their `<title>` tags, used by search engines, are unchanged.

## Open items
- Sign a written IP assignment from Shawn to Tall Order Digital LLC covering existing and future site content, charts, code and the logo.
- Each January, update the footer year (or switch to a range, "© 2026–2027") across the site, the data-repo templates and the Almanac templates.
- Weather page live blocks ("Today in your city", "Most unusual today"), once weather-live publishes a daily file.
- Run `tools/apply-header.py` on the data-repo and Almanac templates so they carry the animated logo intro.
- Run `tools/apply-header.py` on the story templates in politics-analytics and travel-analytics (their published copies here already have the new menu).
- **Menu room for reference pages (Nov 12, 2026; for the Tall Order Digital project):** the chart guide (`explained/charts/`) and Stats, explained are among the site's most useful pages but aren't in the menu, which has no room for another item. Shawn likes an "Explained" or "Guides" menu item; it needs a decision on a collapsed menu (a hamburger button on phones, or a "More" drop-down) first. Until then they're linked from the More stories page, the home page and under story charts.
- Settle the NBA and weather series names and cadences once the real mix is known.
- Create a one-color version of the mark (for single-color printing, embroidery, stamps).
- Have a human designer produce the final logo files (vector master, icon set), fine-tuning the "DIGITAL" alignment. Their contract must assign the rights to Tall Order Digital LLC. AI-only artwork generally can't be copyrighted in the US.
- Trademark search (USPTO), domain, and social handle checks; any filing in the LLC's name. A quick web search found no exact "Tall Order Digital" match; nearby names include Tall Order Creatives, TallOrder (South Africa), and Tall (UK agency).
- Decide on a tagline ("Find what stands out." is the leading candidate).
- Get one-page case study briefs from the NBA analytics and Weather intelligence projects.

## Dark by default: DECIDED (Dec 1, 2026)
- **A first visit opens in dark mode** on every page (Shawn: dark "should be the default"). The sun/moon button still switches, and a reader's choice is remembered (`tod-theme`). Until Dec 1 the first visit followed the reader's system setting.
- How: the one-line script at the top of each page sets `data-theme` to the saved choice or `dark`, and `assets/theme.js` treats a missing choice as dark. Both are written by `tools/apply-header.py`, which now also replaces an older copy of the line. Without JavaScript, pages still follow the system setting (CSS `prefers-color-scheme`).
- **First-visit tip (Dec 1, 2026):** most people Shawn showed the site to never noticed the sun/moon button. On a reader's first page, a small note under the button says "Prefer light mode? Tap the sun." It shows once per browser, only to readers who haven't picked a theme, only where the button is visible, and goes away on a tap, on scroll or after 8 seconds. Paper on dark pages, ink on light ones. GoatCounter counts `theme-tip/shown` and `theme-tip/switched`, so we can see whether it helps. The About page's privacy section says the browser remembers the choice and the tip.
- **Still to do in other repos:** run `tools/apply-header.py` on the story templates (for the new default and the tip) (nba-analytics, weather-intelligence, misc-analytics, politics-analytics, travel-analytics), and update the daily pages' templates in nba-analytics (dashboards, weird stat) and the Almanac templates in weather-live, which keep their own light/dark script. Until then, a re-built page from those repos goes back to following the system setting.


## One color file, and a stronger gray: DECIDED (Dec 2, 2026)
- **Why:** Shawn found the gray dots (noise) and light orange ("at the edge") hard to see on Hot and Cold and the Thanksgiving story. Since Nov 30 every chart sits on a card, and the old values, picked for the page background, measured about 1.65:1 against the card. Fixing it showed a bigger problem: each of 122 story, dashboard and data pages carried its own copy of the colors, so a color decision only reached pages rebuilt afterwards, repo by repo. Shawn: fix it "once and for all".
- **One file:** every page now takes its colors from `assets/colors.css`. Site pages through `site.css`; every other page links it (`tools/apply-colors.py`). A color change is one PR to that file and reaches every page when merged. The **Check colors** workflow fails a pull request that brings a page with its own copy. Phoenix After Dark and the showpieces keep their own palettes on purpose (listed in the tool).
- **New values (Shawn picked A for light mode, Dec 2):** gray `#AAA59C` light / `#64848F` dark (was `#CDC9C1` / `#3A5762`); light orange `#D9A46D` light / `#B47C40` dark (was `#E3B88A` / `#8F6230`). On the card: dark gray 3.2:1, dark light-orange 3.6:1; light gray 2.45:1, light light-orange 2.2:1. The bands (`--funnel`) stay as they were: a stronger fill swallowed the dots on Role Call's big box. Before/after sheets are in the PR.
- **Also gets a little darker:** the borders of form fields drawn in the gray (subscribe and contact forms), now easier to see.
- **Data repos:** each repo's templates link the file too (one PR per repo, merged after this one), so a rebuilt page doesn't bring back its own copy.
