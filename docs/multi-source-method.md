# Multi-source stories: the method

Drafted Nov 17, 2026 in the Tall Order Digital project; moved here Dec 1, 2026 so every thread can read it. Owner: Shawn Nafziger. Start any story from `docs/start-a-story.md`; this file adds what's special about stories that join two or more public datasets on a shared key (a county code, a school ID, an airport and an hour). The idea list (M01–M14) is the **Multi-source** tab of the Story Pipeline sheet.

## The shared keys

| Key | What it joins | Gotchas |
|---|---|---|
| **County FIPS** (5 digits: 2 state + 3 county) | Census ACS, BLS (LAUS, QCEW), CDC PLACES, FEMA, NOAA Storm Events, EPA, HUD, USDA, SPC tornadoes | Store as **text** (Excel and Power BI drop the leading zero). Connecticut replaced counties with 9 planning regions in 2022. HUD splits New England into towns. Some counties merged or were renamed over time (Alaska, Virginia's independent cities) |
| **State FIPS / postal code** | Almost every federal dataset | Keep one lookup table that maps FIPS ↔ postal code ↔ name |
| **Metro area (CBSA code)** | BLS metro CPI and wages, Census commuting, HUD | Metro boundaries are redrawn every few years; note the vintage |
| **ZIP vs ZCTA** | Census uses ZCTAs (areas); ZIPs are mail routes | Use the HUD USPS ZIP crosswalk to go from ZIP to county or tract |
| **Date / date + hour** | Weather, flights, power demand, pageviews | Put everything in one time zone (UTC is safest) before joining by hour |
| **Airport code ↔ weather station** | BTS flights + NOAA hourly observations | Map each airport to its own ASOS station by hand, once |
| **School ID (UNITID)** | College Scorecard, IPEDS | Some data reports under a parent campus (OPEID) |
| **Hospital ID (CCN)** | CMS Care Compare, Medicare payments | One CCN can cover several campuses |
| **Company ID (CIK)** | SEC EDGAR filings and XBRL facts | The same line item is tagged in different ways |
| **Wikidata ID (QID)** | People, places, companies ↔ Wikipedia pageviews | Pageviews are per language and per article title |
| **Make + model + year** | NHTSA recalls and complaints, EPA fuel economy | No shared code: needs a cleaned lookup table |

## How to build one

1. **Write the question first.** One sentence a reader would search for. The join has to be necessary to answer it.
2. **Pull each source raw and save it unchanged**, with the date pulled and the link.
3. **Build the key table** (the dimension): one row per county, school, airport and so on, with every code each source uses.
4. **Check the match rate before any analysis.** Report how many rows matched from each side and list the ones that didn't. A join that silently drops 8% of counties is the most common way these stories go wrong.
5. **Model it like Power BI would:** fact tables per source, one shared dimension, relationships on the key. The model can later be shown as a case study on shawnnafziger.com.
6. **State the limits on the page, in plain words:** different years per source, estimates, small counts left out for privacy, "goes up and down together" rather than cause. If the data shows how much but not why, say so early.
7. **Write for the reader, not the analyst.** Multi-source stories pile up acronyms fast (one per source, plus the key's name), so they're the most at risk of failing `docs/plain-language-standard.md`. Pick the everyday name for each source and unit during the join plan. Keys like FIPS, UNITID or CIK never appear in the story text; they belong in the method note.

## Working titles are not headlines
The names on the Multi-source tab ("Who pays for storms?") are working titles. The published headline or subtitle states the finding with a number, so each one gets rewritten once the data says something.
