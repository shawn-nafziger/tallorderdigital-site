# Tall Order Digital: Design System and Data Viz Playbook

*The shared design rules for everything Tall Order Digital publishes: the website, weather and NBA stories, the live weather page, and Power BI dashboards. Read it before designing any page, chart, story or Power BI visual. Adopted October 29, 2026. Owner: Shawn Nafziger.*

***Master copy: this file, `docs/design-system-and-dataviz-playbook.md` in the `tallorderdigital-site` repo.** Changes arrive as pull requests like any other site change. The Claude Projects "Tall Order Digital", "Weather intelligence" and "NBA analytics" may hold reference copies; if a copy disagrees with this file, this file wins. Last updated December 11, 2026 (dark `--rule` raised and `--axis` added, §1; fonts decided and sentence-case section headings, §2 and §6.4; header restyled with a teal Subscribe and a two-row phone layout, §6.7).*

---

## 0. Why these colors (brand rationale, in Shawn's words)

**Primary colors: ink on paper.** We're moving away from the black-on-white of most interfaces, toward a dark brown "ink" on off-white "paper" backgrounds. Why:
1. **A human touch.** These natural colors feel handcrafted. They reflect the human judgment needed to get the most out of emerging technologies.
2. **A quiet base that lets the data speak.** A neutral foundation means other colors appear only where they highlight a key insight or decision point.
3. **Easier on the eyes.** Warm off-white has less glare than stark white, which makes long reading and dense charts more comfortable. (A comfort benefit, not a measured one: research on background color and reading speed is mixed, so don't claim it's "proven".)

**Secondary colors (teal, sky and orange)** fit the logo, and they:
1. work well for data visualization;
2. are friendlier to common types of color blindness (blue/teal against orange is the classic color-blind-safe pairing);
3. make insights and decision points extremely clear, **as long as they're used sparingly**. The highlight color is reserved for the signal, never decoration.

**Checked, not just asserted:**
- Ink on Paper is 15.7:1 contrast, so the warmer look costs no readability.
- In color-blind simulations (protanopia, deuteranopia, tritanopia), teal and orange stay far apart (ΔE 67-86), and Sky vs Orange stays at ΔE 81 or more. Signal, edge and noise also stay distinct (ΔE ≥ 20), because they differ in lightness as well as hue.
- **One exception:** Mint and Blush look nearly identical to people with deuteranopia, the most common type (ΔE 3.4). That's why the status tints must always carry an icon and a word.

**Exception: showpieces (Nov 16, 2026).** Pages in the `showpiece` series are deliberately built outside this playbook's palette and type, with only data-viz best practice as the rule (see `brand-decisions.md` → Showpieces). They still use the site shell, the accessibility rules in §6 (table views, keyboard focus, reduce motion, no color-only meaning) and the SEO standards. Everything else follows this playbook.

## 1. Color palette

Shawn's palette (12 swatches, adopted Oct 29, 2026; Sky added the same day) is the base for the website and most data visualization. A few **derived** shades (marked †) fill roles the swatches can't fill safely, especially for dark mode. Every role below passed contrast and color-blind separation checks.

### Brand swatches

| Swatch | Hex | Name |
|---|---|---|
| Light neutral | `#F3F4EF` | Paper |
| Warm gray | `#DDDAD3` | Stone |
| Warm dark brown | `#4A403A` | Bark |
| Near-black | `#201914` | Ink |
| Light blue | `#7FC4D6` | Sky |
| Deep teal | `#0A3746` | Teal |
| Deepest teal | `#03222C` | Deep |
| Orange | `#F99A2B` | Orange |
| Burnt orange | `#B36000` | Burnt |
| Pale yellow | `#FFFCBF` | Butter |
| Pale mint | `#D2F4E0` | Mint |
| Pale pink | `#FFD6D6` | Blush |

### Tokens by role

| Role | Light mode | Dark mode | Notes |
|---|---|---|---|
| Page background | Paper `#F3F4EF` | Deep `#03222C` | Stone works as an alternate "paper" for bands and sections |
| Card / surface | `#FFFFFF`† | Teal `#0A3746` | |
| Primary text | Ink `#201914` (15.7:1) | Paper `#F3F4EF` (15:1) | |
| Secondary text | Bark `#4A403A` (9.1:1) | Stone `#DDDAD3` (11.9:1) | |
| Small labels (axes, captions, meta) | `#6E645D`† | `#9FB1B8`† | 4.5:1 or better on the page background |
| Rules, gridlines, borders | Stone `#DDDAD3` | `#26505E`† | Recessive. Dark changed Dec 11, 2026 from `#1E3A44`, which was 1.06:1 on the dark card, so gridlines and baselines vanished. Now 1.45:1 on the card and 1.9:1 against the page, so card edges show |
| **Axis** (chart baselines, zero lines, axes) | `#8C857C`† (3.7:1 on white) | `#557885`† (2.7:1 on the card) | Added Dec 11, 2026. A step stronger than gridlines, quieter than noise marks. Checked on the card |
| **Signal** (the one thing that matters) | **Burnt `#B36000`** | **Orange `#F99A2B`** | Orange is too light on Paper for text or thin marks (1.96:1); Burnt carries the signal in light mode |
| **At the edge** | `#D9A46D`† (2.2:1 on white) | `#B47C40`† (3.6:1 on the card) | A tint of Burnt / Orange, weaker than the signal (changed from Orange on Oct 29, 2026; made stronger Dec 2, 2026, from Peach `#E3B88A` / `#8F6230`) |
| **Noise** (ordinary marks) | `#AAA59C`† (2.45:1 on white) | `#64848F`† (3.2:1 on the card) | Visible but quiet. Made stronger Dec 2, 2026 (from `#CDC9C1` / `#3A5762`, about 1.65:1): since Nov 30 every chart sits on a card, where the old gray nearly vanished. Checked on the card, not the page |
| **Comparison** series (lines, dots, labels) | Teal `#0A3746` | **Sky `#7FC4D6`** (8.5:1 on Deep, 6.5:1 on Teal) | |
| Bands and fills (normal range, shaded areas) | Sky at about 25-30% opacity | Sky at about 25-30% opacity | In light mode Sky is **fills only**: as text or thin lines it's too pale on Paper (1.8:1) |
| Brand accent (logo bar, headline highlights) | Orange `#F99A2B` | Orange `#F99A2B` | **Decided Oct 29, 2026:** the logo moves from `#E8912D` to `#F99A2B` |
| Warm side of a diverging scale | Burnt → Peach | Orange | |
| Cold side of a diverging scale | Teal → Sky | Sky | |
| Diverging midpoint ("normal") | Paper / Stone | `#1E3A44` | Never a hue at the midpoint |
| Status backgrounds | Butter (notable), Mint (normal / OK), Blush (alert, e.g. heat advisory) | Same hues at about 15% opacity on Deep | **UI state only, never a data encoding.** Always paired with an icon and a label: Mint and Blush are indistinguishable with deuteranopia |

### Color rules

1. **Color keys:** orange = the real signal; light orange = almost there; gray = noise. Where the colors say whether a change is real or luck, the key, labels and verdicts use the same three phrases everywhere (Dec 2, 2026): **Orange: Too big to be luck. Light orange: Almost too big to be luck. Gray: Could still be luck.** The cut-offs (2 and 1.6 standard errors) go in the method note, not the key. The key words stay the same in both themes, even though the shades shift.
2. **Above / below normal** (temperature anomalies, a player vs league average) uses the **teal/sky ↔ orange diverging scale** with a neutral midpoint: below = blue, above = orange. Never a rainbow.
3. **Magnitude** (precipitation, counts, shot volume) uses a **single-hue sequential ramp**: Sky → Teal → Deep.
4. **Color follows meaning, never rank.** Filtering must not repaint the remaining series.
5. **Text wears text colors.** Labels and values stay Ink/Bark (Paper/Stone in dark mode); a colored mark beside them carries the meaning.
6. **Every chart states its colors.** Each key goes on its own line, starting with the color word shown in that color.
7. **No color-only meaning.** Pair color with a label, position or icon; every chart also has a table view.
8. **Run the palette validator** on any new color combination before shipping it.
9. **Orange is earned.** If more than one or two things on a view are orange, the highlight stops working (Von Restorff, §5).
10. **NBA stories and dashboards:** home and away share **one hue**: home is solid, away is outlined (see *NBA Game Overview colors* below). Burnt/Orange marks the primary advantage. No team colors or logos. *(Changed Oct 30, 2026: the earlier plan of Teal home / Sky away is retired, because a second blue clashed with the shot-zone tints.)*

### Logo colors

The mark's three shorter bars fade **toward the background**; only the tall orange bar stays fully saturated. These shades are **logo-only**, never chart colors.

| Element | Light | Dark |
|---|---|---|
| Tall bar | Orange `#F99A2B` | Orange `#F99A2B` |
| Bar 2 | Teal `#0A3746` | Sky `#7FC4D6` |
| Bar 3 | `#366F80` | `#4F8D9E` |
| Bar 4 | `#62A8BB` | `#2E6272` |
| "TALL ORDER" | Ink `#201914` | Paper `#F3F4EF` |
| "DIGITAL" | Bark `#4A403A` | Stone `#DDDAD3` |

### NBA Game Overview colors (adopted Oct 30, 2026)

From the Game Overview dashboard (`nba/dashboards/game-overview/`). Checked with the palette validator and the color-blind simulations (Machado 2009, protan / deutan / tritan; OKLab ΔE×100) on Oct 30, 2026.

**Home / away: one hue, filled vs outlined.** Shape, not color, tells them apart, so it holds for every type of color vision.

| Mark | Light | Dark |
|---|---|---|
| Home | Solid Teal `#0A3746` | Solid Sky `#7FC4D6` |
| Away | `#FFFFFF` fill, `#0A3746` outline | Teal `#0A3746` fill, `#7FC4D6` outline |

- Checked: home vs away fill ΔE ≥ 46 in every simulation; the mark (and the away outline) is 6:1 or better against the card and page in both themes, and 4.3:1 or better against every zone tint (Nov 2, 2026 tints).
- In dark mode the away fill equals the card color, so the outline is the whole mark: keep it at least 1.5 px.

**The deciding factor:** on Game Overview, orange (`--amber`: Burnt light, Orange dark) marks **only the one factor that decided the game**. Every other edge is gray (`--ghost`). Checked: signal vs gray ΔE ≥ 27 in every simulation. The gray is recessive by design (1.65:1 on the card), so each factor also carries its name and value in text.

**Shot-zone tints: court areas only** (redone Nov 2, 2026 as "option D"). Background fills for the five zones, never a data encoding. Three rules travel with them:
- **Zone lines** between every pair of touching zones, in `--z-line`, 3:1 or better against every fill.
- **Zone names on the court**, haloed in their own zone's fill.
- **The key's swatches are the fills themselves**, outlined in `--z-line`, each beside its word.

| Zone | Light fill | Dark fill |
|---|---|---|
| Rim | `#D5CCE8` | `#231933` |
| Paint | `#F7F1E9` | `#3C342A` |
| Midrange | `#EADDC1` | `#5A4B2C` |
| Corner 3 | `#D8FCEA` | `#002719` |
| Above the break 3 | `#B2CFE1` | `#315265` |
| Zone line (`--z-line`) | `#75706D` | `#8A9FA3` |

Code: `nba-analytics/dashboards/shared/` (`court_tokens.css`, `court.js`, `zone_key.html`), shared by Game Overview and Player Profile.

What the checks found (Nov 2, 2026; OKLab ΔE×100, worst of normal vision and the Machado 2009 protan / deutan / tritan simulations):
- **Touching zones differ in lightness as well as hue**, so they hold up for every type of color vision checked. Worst touching pair: ΔE 9.0 dark, 5.1 light (the Oct 30 set was 1.7 and 0.6, about the limit of what can be seen).
- **Corner 3 vs Above the break**, the narrow strip where a small area needs a bigger difference: ΔE 17.5 dark, 12.3 light.
- **Lines:** 3.0:1 or better against every fill in both modes (the Oct 30 lines were drawn in the card color, 1.03:1 in dark mode, and disappeared).
- **Shot marks:** made dots (`--ink`) 7.5:1 or better on every fill; missed × (`--ink-3`) 3.5:1 or better. Zone names (`--ink-2`) 6:1 or better.
- **Away from the signal colors:** every fill is ΔE ≥ 29 from Burnt/Orange and ≥ 9 from the light-orange "at the edge" color in its mode, so no zone reads as a signal.
- None of these tints is a chart token. They are not used outside the court.
- **Retired (Oct 30 set):** the separate saturated key chips (`--zc-*`). They didn't look like the dark fills, so the key couldn't be matched to the court.

### Website tokens (as live)

The site's CSS names these roles as: `--amber` signal, `--edge` at the edge, `--ghost` noise, `--navy` comparison, `--funnel` bands, `--ink` / `--ink-2` / `--ink-3` text, `--rule` gridlines, `--axis` chart baselines and axes, `--logo-*` logo bars. **They live in one file, `assets/colors.css`, and every page takes them from it (Dec 2, 2026).** Site pages get it through `site.css`; stories, dashboards and data pages link it (written by `tools/apply-colors.py`). Never copy these tokens into a page or template: change a color in `assets/colors.css` and every page follows as soon as the change is merged. The **Check colors** workflow fails any pull request with a page that carries its own copy. Pages with their own palette on purpose (Phoenix After Dark, the showpieces) are listed in the tool and keep their own colors.

### Rollout

**Done Oct 29, 2026:** website tokens, logo kit, header and home-hero marks, favicon and icons, regenerated stories.
**Still to do:** a Power BI theme JSON built from these tokens (weather and NBA models).

## 2. Typography

Decided Dec 11, 2026 (Shawn, after comparing four pairings: these against Newsreader headlines, Source Serif 4 body text and an all-serif set). Today's set stays because it matches the logo, suits the NBA and data pages, and needs no font change in the story templates:
- **Barlow Semi Condensed:** headlines, section headings, big numbers (key-number tiles, stat strips), the logo and tags.
- **IBM Plex Sans:** body text, the menu and controls.
- **IBM Plex Mono:** small data only: chart axes, tables, dates and timestamps (tabular figures). Never for big numbers: its narrow % sign looks squeezed at large sizes. Never for the menu, buttons or paragraphs.
- **Sentence case everywhere** (Dec 11, 2026): headlines, page names, section headings, labels above titles (`.kicker`), back links (`.crumb`), "Open … →" links, form labels, the menu and buttons. Small labels are in the body font (IBM Plex Sans) at 13–15px in `--ink-3`; section headings (`.section-head`) are Barlow Semi Condensed at 30px under a 2px ink line. `tools/apply-sentence-case.py` enforces it on every page and template (a pull request fails on a rule that puts text in capitals; Dec 13, 2026). The shared rules live in `assets/site.css` and `assets/headline.css`; every template in the data repos was converted on Dec 11–12, 2026. Kept in capitals: the logo wordmark and box-score abbreviations (PTS, REB). The showpieces' charts keep their own look; their frame comes from `assets/showpiece-frame.css`.

Keep body text near 65 characters per line. Use one type scale per page.

## 3. Choosing the chart: start from the question

Pick the form by the **question**, then the data shape. The chart families (from the DataViz Clarity *Chart Chooser*) are **comparison, composition, distribution, chronology** and **cartography**. Each chart carries a risk profile: cognitive load, need for context, and risk of misleading.

### Weather questions → chart forms

| Question | Best forms | Notes |
|---|---|---|
| How unusual is today / yesterday? | **Strip / beeswarm** of every same-date value, with today highlighted; **percentile bar** | The core view. Show the record, normal range and today's position at once |
| How far to the record? | **Leapfrog-style dot + gap bar** (value → record or → normal) | Adapted from Playfair Data's Leapfrog chart |
| What's normal through the year? | **Band chart:** normal range shaded (Sky fill), record high/low as faint lines, this year as a line | The classic NYT-style weather chart |
| How has a month or season changed? | **Line or dots with a trend line**, plus the 95% range; **dumbbell** (then vs now) | Avoid zero-based bars for temperature |
| Warming pattern across months × decades | **Heatmap of anomalies** (difference from each month's normal), diverging colors | Keep months and years in time order; sort by value only for categories |
| Streaks: heat waves, dry spells, 90° nights | **Pilula (pill) chart:** one row per year, a pill for each consecutive run | Adapted from Playfair Data's Pilula chart. Ideal for "longest streak of 100°F days" |
| Every day at once | **Calendar or night grid** (one row per year, one cell per day) | The Phoenix After Dark hero view |
| Distribution by month or city | **Box plot, ridgeline, histogram** | A box plot hides two-peak shapes; check with a histogram |
| Comparing cities | **Small multiples, slope charts, dot plots** | Same scale in every panel |
| How accurate are forecasts by lead time? | **Error distribution by lead time** (box or strip); **dumbbell** forecast vs actual; bias by season (diverging bars) | 1-, 3-, 5-, 7- and 10-day leads |
| Why did forecasts miss? | **Root-cause chain:** decomposition tree (by city, season, lead time) → box plot (is it a slow tail?) → Pareto (which conditions?) | See §4 |
| Where? | **Dot map or hex map** of cities, colored by anomaly | Avoid choropleths of station data (stations are points, not areas) |
| Headline number | **A big number with context**: "88°F, 3rd warmest of 155" | Not a gauge |

### NBA questions → chart forms

| Question | Best forms | Notes |
|---|---|---|
| Where does a player or team shoot, and how well? | **Hex shot chart**: size = volume, color = above/below league average (diverging) | Needs enough shots per hex; follow the sample-size minimums in `methods.md` |
| How does one player compare with the league? | **Beeswarm** of all qualifying players, the player highlighted | Shows rank and spread at once |
| What changed from last season? | **Dumbbell** (last season → this season), colored signal / edge / noise | Ring = last season, per the NBA style rules |
| Which factor created the separation? | **Diverging bars** of the gap per factor; a **waterfall** if the parts add up | Lead with the answer ("Second chances created the separation") |
| Comparing teams | **Small multiples or dot plots**, same scale | Exclude the "Unknown / Unassigned" team from rank pools |
| How a game unfolded | **Line of the score margin over time**, key runs annotated | |

**Avoid everywhere:** gauges, pies and donuts (except a single simple share), 3-D, radar charts, dual axes, rainbow color scales, and stacked areas for anything people need to read precisely.

## 4. Reporting vs diagnosing (from *Charts for Root Cause Analysis*)

Most dashboards **report** a number ("forecast error rose to 4°F") and stop. A great one also answers **why**. Seven diagnostic charts, each answering one question:

| Chart | Question it answers | Watch out |
|---|---|---|
| Decomposition tree | Which part of the number is dragging it down? | The biggest branch is where to *start* looking, not the answer |
| Pareto | Which few causes actually matter? | 80/20 is a pattern, not a law |
| Waterfall | What moved the number from then to now? | Only honest when the parts add up |
| Heatmap | Which *combination* of two things is the problem? | Sort axes by value (time stays in time order) |
| Box plot | What is the average hiding? | Can hide two peaks; use a histogram when shape matters |
| Scatter | Do these two things really move together? | Correlation is never causation |
| Sankey | Where does the volume go, and where does it leak? | Too many nodes turns into spaghetti |

They work **in sequence**, each one narrowing what the next has to explain. Use this on the **forecast accuracy** pages (where errors grew, whether it's a tail, which conditions) and for NBA questions like "why did the offense drop?" (which lineups, which shot zones, which game situations).

## 5. UX principles applied (from Laws of UX, lawsofux.com)

| Law | What it means here |
|---|---|
| **Jakob's Law:** users expect your site to work like the ones they already use | Keep familiar conventions (weather: city name on top, big current temperature, an hourly strip, a daily list; NBA: box-score order, team abbreviations). Put the *new* things (context, ranks) inside that familiar frame |
| **Doherty Threshold:** responses under ~400 ms keep people engaged | Pages load instantly from pre-computed files; no spinners for the core view |
| **Aesthetic-Usability Effect:** attractive designs feel easier and more trustworthy | Visual polish is part of credibility for a data source |
| **Von Restorff Effect:** the item that stands out is remembered | Only the signal is orange. If everything is highlighted, nothing is |
| **Hick's Law / Choice Overload:** more choices mean slower decisions | One primary question per view; few filters; good defaults (the user's city, °F, the current season) |
| **Miller's Law / Cognitive Load / Chunking:** working memory is small | Group numbers into chunks (Now, Today, Tomorrow, Yesterday), at most about 5-7 items per group |
| **Law of Proximity / Common Region / Similarity:** layout implies relationships | A number sits next to its context (rank, normal, record); related numbers share a card; the same color means the same thing everywhere |
| **Peak-End Rule:** people remember the high point and the ending | Lead with the most striking fact; end each page with a clear takeaway or next question |
| **Serial Position Effect:** first and last items are remembered | The headline insight goes first; the "what it means" line goes last |
| **Tesler's Law:** some complexity can't be removed, only moved | Hide the statistics (ranges, methods) behind "How to read this" and "How this was measured", but never remove them |
| **Paradox of the Active User:** people skip instructions | Charts must explain themselves: titles that state the finding, direct labels, short notes |
| **Fitts's Law:** small, distant targets are slow to hit | Large tap targets on phones (at least 44 px), with filters close to what they control |
| **Mental Model:** people expect "high" to mean the day's maximum | Always label final / so far / forecast, and show "as of" times |
| **Goal-Gradient / Zeigarnik:** progress and unfinished tasks pull people back | "Day 6 of a 90° streak" and "on pace for a record" give a reason to return |

## 6. Page and dashboard standards

1. **Lead with the answer**: titles state the finding ("Phoenix nights stopped cooling off"), not the topic ("Temperature by year"). The finding goes in the headline or subtitle, in plain words a reader with a high-school education would use, with no acronyms or analysis terms (`docs/plain-language-standard.md`, Nov 30, 2026).
2. **Every number has context:** the normal or league average, the record, the rank with its count, and an *as of* time.
3. **Final / so far / forecast** are always labeled differently, in text and in style (forecast marks are hollow or dashed).
4. **Phone first:** single column, no sideways scrolling, large tap targets. Power BI embeds get an image version on phones.
   - **Story layout (Nov 30, 2026):** every story page uses one frame. The column is **860px**, centered. Reading text (intro, paragraphs, notes) is capped at **680px** and **starts at the same left edge as the charts**, so a reader's eye never jumps sideways between text and chart. Section headlines and subtitles sit on the page; **every chart sits on a card**: `--surface` background, 1px `--rule` border, 6px corners, 20px padding (`.figure` on most stories, `.chart-card` on the travel stories), holding the chart's key, the chart, how-to-read line, notes, table and "How to read a <chart> →" link. Small multiples get one card per panel (the meltdown pair). A lookup or explorer is the chart, so it gets the card too, with no second card inside. Marks drawn with a halo in the page color (airport dots, map labels) use `--surface` for the halo on a card. Why: the card separates the chart from the text around it and makes it read as something to explore; on the dark theme it's what makes a chart stand out (Shawn, Nov 30, 2026). Exceptions on purpose: **showpieces** (their own look, by decision), the **seaweed story** (built for shawnnafziger.com), **dashboards** and the **Almanac** (tools, not stories), and small inline examples inside reference text (Stats, explained). Anything else that differs is a mistake to fix. An audit on Nov 30, 2026 found the travel stories (760px text centered over 1080px charts, mostly no cards), the shortest-day story and the true-shooting explainer (no cards; fixed Dec 1, 2026), and the power-demand story (760px frame; fixed Dec 3, 2026). **Checked automatically (Dec 1, 2026):** `node tools/check-layout.js` measures every story page in a browser and names any chart not on a card or off the frame's left edge; the **Check layout** workflow runs it on every pull request. A new on-purpose exception goes in the tool's lists with its reason, and in this paragraph.
   - **Headlines (Dec 4, 2026):** every story's headline (its `<h1>`) takes one style from `assets/headline.css`: Barlow Semi Condensed bold, **sentence case**, `clamp(32px, 4.6vw, 52px)` (52px on desktop, 32px on phones), line height 1.08, no wider than the **680px** reading column so it lines up with the summary under it. Written in sentence case too: a capital first letter and names only ("Record lows are disappearing", not "Record Lows Are Disappearing"). Index and reference pages (Stats, explained, the chart guide, the series lists, the NBA League pages) use the file's smaller **page name** style: up to 44px, for short names, in sentence case like everything else (capitals until Dec 11, 2026). Section headings inside stories are in sentence case too, in Barlow Semi Condensed bold, clearly larger than the body text (Shawn, Dec 11, 2026; they were in capitals from Dec 4). They are usually questions a reader would ask, which read slowly in capitals. Pages and templates link the file through `tools/apply-headline.py` (`--page` for page names) and never restyle their `<h1>`. Why: until Dec 4 each template set its own headline, 14 styles from 48px to 96px, mostly in capitals; once the plain-language rule put the finding in the headline, the longest ran 7 lines and about 585px, most of a laptop screen. Sentences in capitals read slowly, and the summary and key numbers belong on the first screen. Showpieces and the seaweed story keep their own look. `node tools/check-layout.js` flags a story headline that doesn't use the file, is over 52px or is in capitals.
5. **Both themes**, designed separately rather than auto-inverted. The first visit follows the reader's system setting; a sun/moon button in the header switches themes and remembers the choice (`assets/theme.js`, saved as `tod-theme`). Pages read `:root[data-theme="light" | "dark"]`, and charts redraw when it changes.
6. **Accessibility:** color never carries meaning alone, every chart has a table view, keyboard focus is visible, and motion respects "reduce motion".
7. **Interaction:** hover/tap tooltips on every mark, with hit targets larger than the marks; filters in one row above the charts.
   - **Tags (stone tags, Dec 11, 2026):** the pill-shaped controls for choosing (topic and series filters, months, dates, a weather station) and for jump links on long pages. A warm stone tag with no outline (`--chip`, hover `--chip-h` in `assets/colors.css`), Barlow Semi Condensed 16px, 2px corners, 32px tall (44px on phones). The chosen one fills with ink (paper in dark mode), bold; never orange. Counts in parentheses, one size smaller: "Record watch (2)", "Thu, Dec 10 (13)". Not the default rounded, thin-outlined pill. The topic filter (`assets/topic-filter.js`) uses them; the choice is kept in the address so a filtered list can be shared. "Show all N stories" is a plain underlined link with an arrow, not a pill.
   - **Home page (Dec 11, 2026):** a wider page (1080px) so the lead and its chart have room. First the one-line intro, then the **lead**: the newest Featured visual, with its headline, summary and its card's chart drawn large on a card, and "Open it →". Beside it, **Also new**: the five newest other pieces from every topic, numbered, each with its topic and date, title and first sentence. Then **one column per topic** in menu order (Data stories, Weather, NBA), divided by rules under a 2px ink line, never three matching cards; each shows three pieces it hasn't already shown above (the NBA column leads with the game summaries and the weird stat; the Weather column with the Almanac). Then plain links to trivia, the dashboards and the guides, and the email signup. On phones everything stacks, and the lead's chart is on the first screen. `tools/build-hubs.js` writes the lead, Also new and the columns. Story card titles are written in sentence case so they read right here.
   - **Featured visuals page (`featured/`, Dec 13, 2026):** 1080px like the home page. The page name and one line of intro, then a 2px ink line and every showpiece, newest first: the newest wide (its chart still on the left, 7 parts to 4), the rest two across (one column under 820px). Each piece: the page's chart still on a dark card (6px corners, 1px `--rule` border, `object-fit: contain` on the showpieces' near-black so stills of different heights line up), then a topic and date label, a Barlow title, the card's summary and an underlined "Open it →". The still is a link but hidden from screen readers; the title link carries the name. On the home page, a showpiece lead gets "All featured visuals →" beside "Open it →".
   - **Topic pages (Dec 11, 2026):** Data stories, Weather and NBA carry `class="topic"` on `<main>`. The intro: a short line in the body font, the page name in Barlow (sentence case), the summary. Then a **band**: two columns under a 2px ink line, divided by a 1px rule, no filled cards (`<div class="band">`; `band-one` for one column): the weird stat and NBA trivia, then the Dashboards list and the Latest Tall Take; the Almanac and weather trivia; the chart guide. Each column: a small label, a Barlow title, a sentence and an underlined "… →" link. Then the story list under a Barlow section heading with the tags to its right, as **rows**: label (series or topic · date), Barlow title, summary, a small "charts · minutes" line, and the card's chart on a small card at the right (below the text on phones). "Browse by series" uses columns divided by rules, like the home page. Hovers underline in ink; orange stays with the data. Series pages (`nba/check-the-take/`) use the same rows.
   - **Index tabs (Dec 11, 2026):** for switching between a few views that always fit on one line (Games / Teams / Players / League; Summary / Box score / Team stats; the Almanac's Overview / Records / Frost dates / Every day). Stone tabs sitting on a 1px ink line; the chosen tab takes the page color and joins the page below. Never for jump links or dates, which wrap. Built in the dashboard and Almanac templates (nba-analytics, weather-live).
   - **Site header (restyled Dec 11, 2026):** pinned to the top while scrolling (same background as the page, so nothing shows through). On phones it slides away while you scroll down and comes back on any scroll up, so it never eats reading space. Anchor links land below it. Menu: Data stories, Weather, NBA, a thin divider (1 px, `--ink-3` at 55%; Nov 9, 2026), About, **Subscribe**, the Saved bookmark (once something is saved), search and the light/dark button. Menu items are sentence case in IBM Plex Sans 15px, ink; the current section has a 2px ink underline and hover underlines in `--ink-3`, never orange. **Subscribe is a small teal button**, the only filled item in the header, because the email list comes first: logo Teal with paper text in light mode, dark teal `#123F4E` with a 1.5px Sky outline in dark mode, 2px corners, 36px tall (tokens `--sub-bg`, `--sub-fg`, `--sub-line`, `--sub-hover` in `assets/colors.css`). Icons are 44px tap targets in `--ink-2`, hover ink. **Under 780px the header is two rows:** the logo with Saved, search and light/dark on the right; then the topics on the left and Subscribe (with its envelope icon) on the right. About sits after the topics (without the divider on phones) down to 385px, and hides below that until footers link it. "Data stories" shortens to "Stories" at 480px and under. Down to 320px everything fits without wrapping.
   - **Search:** a page, not a pop-over (`search/`), so it works the same on every page and phone. Results update as you type and show the type (Story, Dashboard, Stats, explained), topic and date; matched words are bold ink, never colored. The query is kept in the address (`?q=`).
   - **Hub cards (`dashboards/`):** one card per subject on a white card (`--surface`), two across on desktop, stacked on phones. Each has a schematic preview on top (tokens only, no numbers or labels, so it never goes stale), then kicker, title, one-line summary, what's inside, and an "Open … →" line. The whole card is the link.
   - **Status tag** (e.g. "Preview"): small mono caps, `--ink-2` text in a thin `--ink-3` outline. Never colored, since color is reserved for data meaning.
   - **Tall Takes (`takes/`, added Nov 5, 2026):** opinion columns, kept apart from the chart-led stories. The section page lists takes newest first as white cards (`.take-card`: mono kicker with the date, display headline, dek; a "With Claude's read" status tag when the take has one). Each take is a single text column built from `nba-analytics/analysis/tall_takes/` with a **Claude's read** box (`.ai-read`: white card, Teal/Sky left rule, mono "Claude's read" kicker, always labeled as an AI's take) and a collapsible fact check whose luck chips use the usual orange / light orange / gray. On the home page, a **Latest Tall Take** strip (`.latest-take`) sits at the top of the story list and shows only while the NBA topic filter is on (changed Nov 7, 2026; it was under the hero for every topic): white card, ink left rule, ink headline that turns Burnt/Orange on hover only. Not in the menu yet.
   - **Email signup (`.subscribe`, added Nov 3, 2026; restyled Dec 11, 2026):** one block with the same words everywhere: "Get new stories by email" and "Be the first to see what's new. Unsubscribe anytime." It promises no schedule or contents until the email itself is planned (Shawn, Dec 11, 2026). White card, 1px rule, 4px corners, Barlow heading in sentence case, then an email box and a **teal Subscribe button** (the header's `--sub-*` colors). A small mono note underneath names Buttondown and links to the privacy section. No pop-ups, ever. Placement: the header's Subscribe button on every page, the card on the home and topic pages, on `subscribe/`, and last in each story (just above the footer); footers carry "About · Get new stories by email" (`tools/apply-subscribe.py` writes it on stories). Dashboards get only the header button.
   - **Share row (`.share-row`, added Nov 8, 2026):** last in each story, just above the subscribe card: one line in secondary ink ("Know someone who'd like this?") and an outlined ink **Share this story** button with a share icon. Outlined in ink with 2px corners, so it ranks below the teal Subscribe button; on hover it fills with the stone tag color, never orange. On phones the button opens the device's share menu; elsewhere it copies the link and says so in a small mono status line. Stories, plus the weird stat of the day, where it sits right under the stat card ("Share this weird stat", `share-solo` spacing) and shares the night on screen. Not on dashboards. **Top Share button (`.share-top`, added Nov 8, 2026):** a quiet second way in, on its own line under each story's byline (or date/status line, or the intro paragraph when there's neither): share icon plus the underlined word "Share", in the byline's mono secondary ink, 32px tall. Same behavior as the end button; GoatCounter says which one was used. The share row and subscribe card always line up with the story's text column: on stories whose sections set their own margins (the travel stories), the tool wraps both in the story's centered 860px frame (`.story-end`; 760px until Nov 30, 2026), so they line up with the text.
8. **Trust signals:** the data source on every page, a methods note, and clearly labeled modeled data. NBA pages name NBA.com as the source and keep the "not affiliated with the NBA" line.
9. **Sample sizes:** say how many years (or games, or shots) a figure is out of; mark uncertain changes as "Almost too big to be luck" or "Could still be luck", never in the signal color.

## 7. Reference sources

- *Chart Chooser: 56 Charts Analysis*, DataViz Clarity (datavizclarity.com): chart families and per-chart risk profiles.
- Playfair Data chart examples: custom charts ([Leapfrog](https://playfairdata.com/introducing-leapfrog-charts-in-tableau/), [Pilula](https://playfairdata.com/introducing-pilula-aka-dr-mario-charts-in-tableau/)) and families for change over time, comparison, correlation, distribution, location, magnitude and part-to-whole.
- *Charts for Root Cause Analysis* (Shawn's reference doc): seven diagnostic charts and how they chain.
- [Laws of UX](https://lawsofux.com/): 30 principles; the most relevant are applied in §5.
