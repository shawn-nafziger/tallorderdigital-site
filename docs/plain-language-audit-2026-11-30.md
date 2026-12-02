# Plain-language audit, Nov 30, 2026

Every story, showpiece, explainer and dashboard on tallorderdigital.com, checked against `docs/plain-language-standard.md`.

**Where each page is fixed:** in the template or generator that builds it, never in the copy here. The power-demand story is built in the "Multi-source data viz" Claude Project. NBA stories are built in `nba-analytics`, the general stories (blockbusters, houseplants, numbers, chart guide) in `misc-analytics`, and politics and travel in their own repos (see `CLAUDE.md`).

**How:** each page's HTML was read with scripts off (what a crawler sees). Hubs, About, Subscribe and the trivia games were left out. For the story text (method notes, sources and tables excluded) the check measured the reading grade (Flesch-Kincaid, `fk.js`), the number of sentences over 30 words, acronyms with no explanation nearby, and analysis terms. Then I read the headline, dek, headings and the flagged sentences of every page. The 975 Almanac pages and 60 airport pages are generated from templates, so one of each was checked (Indianapolis), along with their main pages.

## The short version

**Most of the site is already in good shape.** Of the 63 pages checked, 40 pass, 18 need a few lines changed, and 5 need a real rewrite. Most stories read at about grade 5–7, lead with the answer and ask plain questions in their headings. The flight-delay series, the daylight pieces, "How much is a billion?", the state-size pages, the Almanac and the chart explainers are good examples to copy.

**The problems cluster in four patterns:**

1. **Industry names with no explanation.** This is the power-demand story's main problem: six grid acronyms and gigawatts with no reference point.
2. **Statistics shorthand in the NBA "Check the Take" pieces:** "+5.7 pp", "1.4 times the normal chance wobble", "expected eFG%", "15.2 points per 100 possessions better… just short of beyond luck". Even serious fans don't speak this way.
3. **Phrases we made up that only make sense once you've read the method:** "records chance would give", "the due places", "the line for a House majority moves 1.4 points", "Move the tide".
4. **Headlines that are brand names, not findings:** "Role Call", "Ready Now", "The Shot Diet", "The Injury Tax", "New Team, New Spots", "Phoenix After Dark", "Redistricting moved the line". The deks under them are mostly clear, so this is a smaller fix, but a headline should still say what the story found. The search `<title>`s were already rewritten Nov 10, so only the on-page headline is left.

**The reading-grade score didn't catch the worst page.** The power-demand story scored grade 7.3, lower than several clear pages, because the formula only counts word and sentence length. The jargon check and a read-through are what found it, so the standard now requires both.

## Priority 1: rewrite this week

**Status (Dec 1, 2026):** power demand done Nov 30; the four Check the Take pieces (Kessler, Wembanyama, the Heat and Luka) done in #144. The midterms page is left.

| Page | Main problems | Fix |
|---|---|---|
| `weather/power-demand-heat-records/` | Six grid acronyms never explained (PJM ×8, ERCOT ×7…). "GW" ×10 with no reference point. "Population-weighted" and "modeled peak" everywhere. Method in the opening paragraph. The dek says three records, but a table heading says four grids "beat their highest". No "why should I care". | **Done Nov 30, 2026** (republished; rewrite in `docs/plain-language-example-power-demand.md`). Also check the old Texas record date (Aug 20, 2024 on the page, but EIA's Aug 2026 note says Aug 10, 2023; both are 85.5 GW). |
| `nba/check-the-take-kessler-field-goal-percentage/` | "+8.8 pp", "1.4 times the normal chance wobble", "expected eFG%", "per 100 possessions… just short of beyond luck", "on/off" (×4). | Say "8.8 points better than the league's 53.5%". Replace "N times the chance wobble" with a verdict: "could still be luck" / "too big to be luck". Explain "expected" once: "what an average player would make on the same shots". Say "on/off" as "with him on the floor vs. off it". |
| `nba/check-the-take-wembanyama-rim-shots/` | The same pp and wobble talk in the lead box: "+5.0 pp rise, 1.5 times the normal chance wobble", "±3.3 pp". | The same fixes. The lead box should read like: "Probably, but it's too early to be sure. 41% of his shots now come at the rim, up from 36%." |
| `nba/check-the-take-heat-luck/` | "opponents' shot diet… was worth an expected eFG% of 52.9%". "Percentage points" and "chance wobble" chips. | Replace with: "Miami's opponents are taking harder shots than almost anyone's: shots that an average team would make less often." |
| `politics/midterms-2026/` | The dek: "the line for a House majority moves 1.4 points. Use the tide below…". The headings "Move the tide" and "Redistricting moved the line". These are political-analyst terms, on the section's landing page. | **Done Dec 1, 2026** (rewritten in `politics-analytics/analysis/midterms_2026_hub/template.html`, copied here). Checked against the model: the 218th seat sits 3.14 points to the Republican side on the 2024 maps and 4.57 on the 2026 maps, so Democrats need 1.43 points more (shown as 3.2, 4.6 and 1.4). A "point" is one point of the gap between the parties in the 2024 presidential vote, not a House vote forecast, so the page says "gain about 1.4 points more on the 2024 presidential vote" rather than "win the national vote by". Headings "How much would the vote need to shift?" and "Which states drew new maps, and which way?"; slider "What if the vote shifts?". Chart ids pinned to the ones the live page already used. |

## Priority 2: fix a few lines

| Page | What to fix |
|---|---|
| `weather/record-lows-disappearing/` | The key idea, "records chance would give", is explained in the lead but used without explanation in the dek and headings ("Half the cold records chance would give"). Dek: "Since 2000, U.S. cities have set only about half as many record lows as you'd expect in a steady climate." Heading: "Half as many record lows as a steady climate would give". |
| `weather/northern-lights-forecast/` | The dek says "(Kp 5 or more)" before saying what Kp is. Add once, early: "Kp is a 0-to-9 scale of how strong a solar storm is". Change the headings "Kp index: last day observed, next three days forecast" → "How strong will storms be the next three days?" and "Storms by solar cycle" → "Storms come in 11-year waves". 6 sentences over 30 words. |
| `weather/first-freeze-running-late/` | The heading "A third of the due places are still waiting" → "A third of the places that usually freeze by now haven't yet". **Done Dec 1, 2026** (rewritten in `weather-intelligence/analysis/first_freeze/template.html`): that heading, plus question headings, chart titles that state the finding, a "why it matters" and a "what the records can't say" line up top, NOAA spelled out, "usual" for the middle date throughout, and a headline that leads with "first freeze dates". |
| `nba/early-season-mirage-net-rating/` | **Done Dec 2, 2026** (headline "Wait about 14 games before trusting an NBA team's start", question headings; fixed in its nba-analytics template). The headline "The Early-Season Mirage" and the headings "Every team starts as a rumor", "Last season knows more than you think" are clever, not plain. Headline: "How many games before an NBA team's record means anything?". "Correlation" is explained well; keep that. |
| `nba/role-call-minutes-usage/`, `nba/shot-diet-three-point-rate/`, `nba/ready-now-rookie-age/`, `nba/injury-tax-missing-stars/`, `nba/new-team-shot-maps/` | Headlines are brand names. Give each a finding headline (keep the brand name as a kicker if wanted), e.g. "One week in, a player's role is real. His shooting isn't." Team abbreviations in Role Call (MIN, BOS, PHI…) need a key or full names in the text. **Done Dec 2, 2026:** finding headlines (brand names kept as kickers), question headings, team names in the text, "pp" and "wobble" replaced; fixed in the nba-analytics templates. |
| `nba/check-the-take-luka-unguardable/` | The lightest of the four Check the Take pieces: "on/off" and "per 100 possessions" need the same fix as Kessler. |
| `nba/takes/memphis-good-not-ten-net-rating/` | "Not +10 good" assumes the reader knows net rating. Add a one-line explanation near the top (the team pages already have one: "points scored minus allowed per 100 possessions"). Also say what +10 means: "the kind of margin only a title contender has". |
| `weather/phoenix-after-dark/` | The headline is a title. The dek is excellent: lift it, e.g. "Phoenix nights that stay above 90 degrees used to be rare. Now they happen every summer." |
| `explained/charts/heatmap/`, `dot-map/`, `histogram/`, `treemap/` | They use "MW" and "PJM" without explaining them (the electricity example data). Spell out "megawatts" and give PJM's region. |
| `nba/dashboards/player-profile/`, `team-profile/` | The `<h1>` is empty in the HTML until a script fills it. That's an SEO-standards issue more than wording, but it means no headline for crawlers or for anyone whose scripts fail. |

## Trivia (checked Nov 30, 2026; fixed in site PR #139)

The three trivia pages (`trivia/`, `trivia/weather/`, `trivia/nba/`) and every question and answer as players see them: 3,822 weather questions, 2,793 past-season NBA questions and the 1,080 in that day's this-season NBA file. The question wording lives in the game engines (`claude/trivia/engine.js`, `claude/trivia/nba/engine.js` in the Tall Order Digital project), so one fix covers every day's questions, including the ones the morning NBA run builds.

**Before:** reading level was already fine (grade 5–7.6, no question sentence over 30 words). The read-through found:
- Team codes in this season's NBA answers ("scored 38 at IND", "against LAC").
- Abbreviated units in sentences ("averages 90 in of snow", "91.8°F", "38 pts").
- Our own shorthand in the record-lows questions ("A steady climate would give about 73", "within what chance alone produces").
- Awkward lines: "a reading it has hit twice", "Whose best scoring game so far this season is the highest?", and a pre-draft-team hint that left out high school (LeBron's answer).
- On the pages: NOAA never spelled out, "the sun's own math", 3 sentences over 30 words, and "Where do the answers come from?" not answered in its first sentence.

**After (PR #139):** sentences say degrees, below zero, inches and points (option buttons and charts keep °F and "in"); team names instead of codes; "if the climate weren't changing"; "reached on July 4, 1911 and on one other day"; "Who has scored the most points in one game so far this season?"; NOAA spelled out where it first appears; the G League explained. Scores: pages grade 5.3–5.8, questions 6.9 (weather), 7.5 (past NBA), 7.0 (this season), no sentence over 30 words anywhere. The remaining capital letters are state codes and players' initials.

## Passes (no change needed, or one small touch)

`weather/every-thanksgiving-weather/` · `weather/shortest-day-of-the-year/` · `weather/year-of-daylight-hours/` · `weather/almanac/` and city pages (sample: Indianapolis) · `travel/flight-delays-us-airlines/` · `travel/flight-delays-domino-effect/` · `travel/airport-delays/` and airport pages (sample: Indianapolis) · `travel/seaweed-beaches-sargassum/` · `numbers/how-much-is-a-billion/` · `numbers/state-vs-country-size/` and `/alaska/` · `culture/blockbusters-got-longer/` (its grade-11 score comes from the 466-item list of films; the story text reads fine) · `nature/houseplants-native-homes/` (the long sentences are in the data notes) · `politics/midterms-2026/districts/` · `politics/midterms-2026/results/` · `nba/every-season-starts-fast-pace-fouls/` · `nba/weird-stat/` · `nba/dashboards/game-overview/`, `hot-cold/`, `team-ratings/` · `explained/true-shooting/` (the formula is the point of the page; the dek explains it) · `explained/charts/` and the other 17 chart pages (grade 3.5–5.9).

## Scores

Story text only, method and tables excluded. "Long" counts sentences over 30 words. Acronyms are the ones with no explanation found nearby.

| Page | Grade | Words/sentence | Long | Unexplained acronyms |
|---|---|---|---|---|
| weather/power-demand-heat-records | 7.3 | 14.2 | 5 | GW, PJM, ERCOT, SPP, MISO, CAISO, ISO-NE, NYISO |
| weather/northern-lights-forecast | 8.3 | 17.6 | 6 | GFZ, G1, G5 (and Kp before its explanation) |
| weather/every-thanksgiving-weather | 8.2 | 14.6 | 1 | – |
| weather/year-of-daylight-hours | 6.5 | 14.9 | 3 | – |
| weather/record-lows-disappearing | 6.1 | 12.8 | 2 | – |
| weather/first-freeze-running-late | 5.9 | 12.5 | 0 | – |
| weather/shortest-day-of-the-year | 5.7 | 11.8 | 2 | UTC |
| weather/phoenix-after-dark | 5.4 | 10.0 | 0 | – |
| weather/almanac/indianapolis | 6.0 | 8.9 | 2 | RCC-ACIS |
| nba/check-the-take-heat-luck | 6.3 | 12.7 | 2 | FG |
| nba/check-the-take-wembanyama-rim-shots | 5.6 | 13.1 | 4 | FG, pp |
| nba/check-the-take-kessler-field-goal-percentage | 5.2 | 11.6 | 3 | FG, TSN, pp |
| nba/check-the-take-luka-unguardable | 5.2 | 12.1 | 2 | FG |
| nba/early-season-mirage-net-rating | 6.2 | 10.9 | 0 | – |
| nba/ready-now-rookie-age | 6.2 | 11.7 | 0 | – |
| nba/every-season-starts-fast-pace-fouls | 5.9 | 13.5 | 3 | FTA, FGA |
| nba/injury-tax-missing-stars | 5.8 | 11.7 | 1 | – |
| nba/shot-diet-three-point-rate | 5.4 | 11.4 | 1 | – |
| nba/takes/memphis-good-not-ten-net-rating | 5.2 | 11.6 | 0 | – |
| nba/new-team-shot-maps | 5.1 | 12.1 | 1 | team codes |
| nba/role-call-minutes-usage | 5.0 | 10.9 | 0 | team codes |
| explained/true-shooting | 7.7 | 14.5 | 5 | (formula terms, explained) |
| culture/blockbusters-got-longer | 11.4* | 13.1 | 2 | – |
| nature/houseplants-native-homes | 6.8 | 13.8 | 7 | (in data notes) |
| politics/midterms-2026 | 6.0 | 11.2 | 0 | – |
| politics/midterms-2026/districts | 6.8 | 14.1 | 5 | – |
| politics/midterms-2026/results | 5.8 | 10.6 | 2 | – |
| travel/flight-delays-us-airlines | 4.5 | 10.4 | 1 | – |
| travel/flight-delays-domino-effect | 4.2 | 8.3 | 5 | – |
| travel/airport-delays/indianapolis-ind | 6.7 | 9.0 | 1 | – |
| travel/seaweed-beaches-sargassum | 5.8 | 12.4 | 0 | – |
| numbers/how-much-is-a-billion | 4.7 | 10.1 | 2 | – |
| numbers/state-vs-country-size/alaska | 5.5 | 9.4 | 0 | – |
| explained/charts hub + 21 chart pages | 3.5–5.9 | 7.3–10.0 | 0–1 | MW, PJM on 4 pages |

\* Inflated by the list of every top-10 film.

## Next steps

1. Publish the power-demand rewrite (after the three checks listed in that file).
2. Priority 1 pages, then Priority 2, one PR per section. Change words only: addresses stay the same.
3. Put `plain-language-standard.md` into the `tallorderdigital-site` repo's `docs/` as the master copy, and point every repo's `CLAUDE.md` and `docs/showpiece-build-guide.md` to it, so sessions that start from a repo read it too.
4. Generated pages (Almanac, airports, NBA dashboards, weird stat): their templates passed. Any new template gets the same check before it ships.
