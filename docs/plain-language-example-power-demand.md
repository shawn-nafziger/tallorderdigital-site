# Plain-language example: the power-demand story rewrite

The worked example for `docs/plain-language-standard.md`. The rewrite below was applied and the page republished on Nov 30, 2026 (`weather/power-demand-heat-records/`); the live page differs in small ways, because the build thread's fact checks added two notes to the method section. Use this file to see what each kind of change looks like.

Page: `weather/power-demand-heat-records/` (published Nov 24, 2026)
Rewritten Nov 30, 2026 to meet `tallorderdigital-site/docs/plain-language-standard.md`. This changes the words only. The address, data, charts (including the dot chart, its uncertainty lines and the six small charts), chart ids, tables and method stay the same. The one new element is the "seven grids" box, which is text.

**Applying it (answers to the build thread's questions, Nov 30, 2026):**
- **All the places the words live:** `09_page.py` (the page), `11_share_card.py` (share image text), `10_site_page.py` (`og:title` and description), and the story's card blurb on `weather/index.html`. Then re-run `search-index.js` so search shows the new headline.
- **"How to read" links:** chart titles change, so update this story's lines in `tools/apply-chart-howto.py` `LINKS` in the same PR, re-run it, and confirm with `--check` that every link is still there.
- **Date:** keep Nov 24, 2026 as the date readers see. This is a wording fix, not a data refresh, so only `article:modified_time` moves.
- **Reading level:** `tools/fk.js` in the site repo (from PR #125) or `textstat`; either is fine.

**Reading level (Flesch-Kincaid grade, story text only):** 8.2 before, 6.3 after. The score barely moved because the original's problem was never long words. It was acronyms and analysis terms the formula can't see. See the end of this file.

---

## Kicker
WEATHER · POWER GRIDS

## Headline (h1)
Texas now needs a fifth more electricity on a hot day than it did in 2019

## `<title>` (search)
Why Texas Broke Its Power Record in 2026: More Demand, Not Just Heat · Tall Order Digital

## Dek
Three of the country's biggest power grids set records in summer 2026. The heat helped, but the bigger reason is that they now use much more power on a hot day than they used to.

## Byline line (unchanged)
By Shawn Nafziger · Published Nov 24, 2026 · Data through November 18, 2026
Sources: U.S. Energy Information Administration, NOAA, Census Bureau

## Opening

On a 100-degree summer day, Texas now uses about 23% more electricity than it did on an equally hot day in 2019. That growth, more than the heat, is why the Texas power grid set a new record this summer.

The record day, July 22, was less than 1 degree hotter than the old record day in 2024. Yet Texas used 5.6 more gigawatts of power, enough for about 1.4 million more homes.

Why it matters: a grid that needs more power on every hot day has less to spare when a real heat wave hits. That's when grid operators ask people to cut back, and when the risk of outages goes up.

The heat did help. Summer 2026 was the hottest or second-hottest of the last 11 summers in Texas and on the Great Plains, and the U.S. Energy Information Administration (EIA) called it the hottest summer on record for the country as a whole.

## The seven grids in this story *(new box, placed before the first chart)*

A power grid operator runs the high-voltage system that moves electricity from power plants to the local utilities that serve homes and businesses. These seven serve about 220 million people.

| Short name | Full name | Where |
|---|---|---|
| **Texas** (ERCOT) | Electric Reliability Council of Texas | Most of Texas |
| **Plains** (SPP) | Southwest Power Pool | The Great Plains, from the Dakotas to Oklahoma and the Texas Panhandle |
| **Mid-Atlantic** (PJM) | PJM Interconnection | 13 states and D.C., from New Jersey to Chicago |
| **Midwest** (MISO) | Midcontinent Independent System Operator | 15 states, from Minnesota and Indiana down to Louisiana |
| **California** (CAISO) | California Independent System Operator | Most of California |
| **New England** (ISO-NE) | ISO New England | The six New England states |
| **New York** (NYISO) | New York Independent System Operator | New York State |

*Check before publishing: the state counts and areas for PJM, MISO and SPP (SPP expanded west in 2026).*

## Key facts

- **On a 100-degree weekday, Texas now needs about 90 gigawatts at its busiest hour, up from 74 in 2019.** The extra 17 gigawatts is enough for about 4 million Texas homes.
- **Other grids grew less.** On equally hot days, the Plains grid uses 10% more power than in 2019, the Mid-Atlantic 7% more, the Midwest 4% and California 3%. New England uses about the same, and New York uses 6% less.
- **Three grids set all-time records this summer:** Texas, the Plains and the Mid-Atlantic (EIA).
- **The Plains set its record on a cooler day than the old one,** about 1 degree cooler. That's growth, not heat.
- **How we know:** we compared about 930 summer weekdays for each grid, 2016 to 2026, matching each day's peak power use with that day's high temperature.

---

## How much more power does the same hot day take now?

In Texas, about a fifth more. Each dot below is one summer weekday. Left to right shows how hot it got; bottom to top shows the most power Texas used at one time that day. The orange 2026 dots sit well above the blue 2019 dots at every temperature.

For temperature, we use the day's high where most people live. Hot days in Houston, Dallas and San Antonio count for more than hot days in empty ranchland, because that's where the air conditioners are.

**Chart title:** On a 100-degree day, Texas now needs about 90 gigawatts. In 2019 it needed 74.
**Chart subtitle:** Each dot is one summer weekday, 2016 to 2026.
**Legend:** Orange: summer 2026 · Blue: summer 2019 · Gray: other summers. The lines show the typical pattern for each year.
**Horizontal axis:** Day's high where most people live (°F)
**Vertical axis:** Most power used at one time that day (gigawatts)
**Labels on the chart:** Old record: 85.5 GW on a 101.6° day (Aug. 2024) · New record: 91.1 GW on a 102.4° day (July 22, 2026) · 23% more on a 100° day
**Under the chart:** The new record day was less than 1 degree hotter than the old one, yet Texas used 5.6 more gigawatts.

*Note: the current chart title says "91 GW", which is easy to confuse with the 91.1 GW record. The modeled figure is 90.5, so "about 90" keeps them apart.*

## Is it just Texas?

No, but Texas is far ahead. On equally hot days, the Plains grid now uses 10% more power than in 2019 and the Mid-Atlantic grid 7% more. New York uses 6% less.

**Chart title:** The other six grids: the Plains and Mid-Atlantic went up, New York went down
**Chart subtitle:** The grids are very different sizes, so each panel shows power use as a percent of what that grid needed on a hot day in 2019. 100% means the same as 2019.
**Panel labels:** Plains +10% · Mid-Atlantic +7% · Midwest +4% · California +3% · New England 0% · New York −6%
**Horizontal axis (each panel):** Day's high (°F)

## Which grids changed the most?

Texas, by far. Its power use on a hot day grew 23% from 2019 to 2026, more than twice as much as any other grid.

**Chart title:** Texas grew more than twice as much as any other grid
**Chart subtitle:** Change in power use on an equally hot summer day, 2019 to 2026
**Legend:** Orange: Texas · Blue: a real change, too big to be chance · Gray: too small to tell from no change (New England)
**Under the chart:** The short line through each dot shows how far the number could move by chance. If the line crosses 0%, we can't be sure that grid changed at all.
**Row labels:** Texas +22.8% · Plains +9.7% · Mid-Atlantic +7.2% · Midwest +3.8% · California +2.6% · New England +0.5% · New York −6.1%

## When did Texas start pulling away?

In 2021. Since then, Texas has needed more power on a hot day every summer. The other grids stayed within about 5% of 2019 through 2024, and the Plains and Mid-Atlantic started climbing in 2025.

**Chart title:** Power use on a hot day, each year compared with 2019
**Legend:** Orange: Texas · Gray: the other six grids
**End labels:** Texas +23% · Plains +10% · Mid-Atlantic +7% · Midwest +4% · California +3% · New England 0% · New York −6%

## Did the heat matter at all?

Yes, especially in the East, though in a different way. There, the summer as a whole was ordinary, but the single hottest day was hotter than the day of the old record.

The Mid-Atlantic grid needed both heat and growth. Its record day, July 2, was about 2 degrees hotter than its old record day, and it beat the old record by 2 gigawatts (162.6 vs 160.6).

New York shows the opposite. Its busiest day this year was about 5 degrees hotter than its busiest day in 2016, yet it used 1 gigawatt less, because New York now uses less power on a hot day than it used to.

**Table title:** Four grids beat their busiest hour since 2015. Three of those are all-time records.
**Table subtitle:** Each grid's busiest hour before 2026 and in 2026, with the date and that day's high. The last column ranks summer 2026's heat among the last 11 summers.
**Columns:** Grid · Busiest hour before 2026 · Busiest hour in 2026 · New high? · How hot was summer 2026?
**Rows:** use the short names (Texas, Plains, Mid-Atlantic, Midwest, California, New England, New York). Values unchanged. "2nd hottest of 11 summers" stays.
**Under the table:** Our data starts in July 2015. Texas, the Plains and the Mid-Atlantic set all-time records. The Midwest beat its highest since 2015 but not its all-time record, which was set before our data begins. New York's all-time record, 34.0 gigawatts, dates from 2013.

## Why is Texas using so much more power?

This data can't say. It shows how much more power each grid uses on a hot day, not what's using it. The likely reasons are new data centers, new factories, more people, electric cars, and oil fields switching from gas engines to electric equipment. This data can't separate them.

Two other things can make a grid look bigger or smaller. Rooftop solar panels make a grid look smaller at midday, because homes use their own power first. That's part of why California looks flat. And when a grid takes on new areas, that shows up here as growth.

## How this was measured *(keep as is, with these additions)*

- Add at the start: "In short: for each grid, we compared every summer weekday since 2016, matching the most power used in any hour that day with that day's high temperature where people live. Then we asked how much power each year needed at the same temperature."
- Add: "Weekends and holidays are left out because offices and factories use less power on those days."
- Add: "Homes comparison: ERCOT estimates that 1 megawatt can serve about 250 homes in Texas during peak hours (ERCOT fact sheet). Homes elsewhere use different amounts, so we use this comparison for Texas only."
- The technical terms (population-weighted, 95th-percentile summer high, log model, intervals) stay here.

## Share card and meta description

**Share card text:** Texas now needs 23% more electricity on a hot day than in 2019
**Meta description (≈150 characters):** On a 100-degree day, Texas now uses 23% more electricity than in 2019. That growth, more than the heat, set this summer's power records.

---

## To check before publishing

1. **Texas's old record.** The page says 85.5 GW on Aug 20, 2024. EIA's Aug 3, 2026 note gives the previous ERCOT record as 85.5 GW on Aug 10, 2023, "according to ERCOT." Both are about 85.5 GW (ERCOT's 2024 number may have been unofficial and later revised). Confirm which date matches EIA-930 and ERCOT's official record, and say which one we use.
2. The PJM, MISO and SPP areas in the grid box.
3. The note under the records table says MISO's all-time record was set before 2015. EIA names only three grids with records this summer, which fits, but confirm the date on MISO's own record page.
4. The "1.4 million" and "4 million" homes figures: 5.6 GW and 16.8 GW × 250 homes per MW (ERCOT). Rounded down.

## Reading level, before and after

Flesch-Kincaid grade for the story text (headline, dek, opening, key facts, headings and paragraphs; method, tables and chart labels left out), measured with `tools/fk.js` (the standard formula with a simple syllable count):

| | Before | After |
|---|---|---|
| Grade level | 8.2 | 6.3 |
| Average words per sentence | 17.0 | 13.9 |
| Sentences over 30 words | 5 | 1 |
| Acronyms in the story text | 6 grid acronyms, plus EIA, NOAA, GW | short place names, each acronym spelled out once in the grid box |
