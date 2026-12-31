#!/usr/bin/env python3
"""
"How to read a <chart> →" links from story charts to the chart guide (Nov 12, 2026). Claude runs this; Shawn doesn't need to.

    python3 tools/apply-chart-howto.py           (write the links on every page listed below)
    python3 tools/apply-chart-howto.py --check   (exit 1 if any page is out of date; changes nothing)

Each link goes on its own line at the bottom of the chart's card (the <figure>, class="figure" or <section class="chart">
holding the title), after the chart and its notes (Nov 30, 2026; it sat under the subtitle before, which put too much
between a chart's title and the chart), between <!-- chart-howto:start --> / <!-- chart-howto:end --> markers, and points at that chart type's page in the guide (explained/charts/<slug>/). Story pages are generated in the
data repos, so a story re-copied from its repo loses its links: re-run this in the same PR (before structured-data.js
and sitemap.js), as with apply-subscribe.py. A chart whose title can't be found is reported and skipped, so a story that
was rebuilt with new chart titles never gets a link in the wrong place; update LINKS when that happens.

LINKS: page folder -> list of (text that starts the chart's title, guide page). Only charts whose type was checked by
eye (Nov 12, 2026); add a chart when a story using one of the guide's types is published.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAMES = {  # guide page -> the name in the link ("How to read a <name>")
    "bar-chart": "bar chart", "dot-plot": "dot plot", "dumbbell": "dumbbell chart", "line-chart": "line chart",
    "slope-chart": "slope chart", "heatmap": "heatmap", "waffle-chart": "waffle chart", "beeswarm": "beeswarm",
    "scatter-plot": "scatter plot", "dot-map": "dot map", "tile-grid-map": "tile grid map", "histogram": "histogram",
    "choropleth": "choropleth map",
    "stacked-bar": "100% stacked bar", "waterfall": "waterfall chart",
}
LINKS = {
    "culture/blockbusters-got-longer": [("The gap between big hits and ordinary films more than tripled", "line-chart"),
                                        ("Animated hits stay much shorter than live action", "line-chart"),
                                        ("Shared editing rooms aren't new", "stacked-bar")],
    "numbers/state-vs-country-size/alaska": [("Only 18 countries have more land than Alaska", "bar-chart")],
    "geography/fastest-growing-states": [("Florida's pull from other states", "dumbbell")],
    "economy/egg-prices-by-year": [("Eggs set a record in 2025", "line-chart"),
                                   ("Three of the five priciest years for eggs", "bar-chart")],
    "nature/houseplants-native-homes": [("Mexico's Gulf coast is home to the most", "choropleth"),
                                        ("Every plant's driest month at home", "beeswarm"),
                                        ("Which one's readership grew the most", "line-chart")],
    "nba/check-the-take-heat-luck": [("Opponent shooting vs what their shot locations predict", "scatter-plot")],
    "nba/early-season-surprises-held-up": [("Picks about who plays held up best", "dot-plot"),
                                           ("Only Memphis, Oklahoma City and Charlotte have changed", "dot-plot")],
    "nba/check-the-take-luka-unguardable": [("Shot making, every qualified player", "beeswarm")],
    "nba/check-the-take-wembanyama-rim-shots": [("shoots from, last season vs this season", "dumbbell")],
    "nba/check-the-take-kessler-field-goal-percentage": [("split into shot location and finishing", "waterfall"), ("Finishing: how much better each player shoots", "beeswarm")],
    "nba/early-season-mirage-net-rating": [("Every team's rating swings wildly at first", "line-chart"),
                                           ("Many early rankings didn't last", "slope-chart")],
    "nba/every-season-starts-fast-pace-fouls": [("Pace: the first", "dumbbell")],  # day count changes when the story is updated
    "nba/injury-tax-missing-stars": [("Teams were usually better with their 20-point scorers", "dot-plot")],
    "nba/new-team-shot-maps": [("LeBron James moved the most toward the rim. Norman", "dumbbell")],
    "nba/ready-now-rookie-age": [("No rookie 23 or older has averaged 30 minutes", "scatter-plot")],
    "nba/role-call-minutes-usage": [("players' roles changed more than a normal first week", "scatter-plot")],  # the count leads the title,
    "politics/midterms-2026": [("Where the seats are: every district the same size", "tile-grid-map")],
    "politics/midterms-2026/results": [("218 seats make a majority", "waffle-chart")],
    "travel/flight-delays-us-airlines": [("Where flights leaving most often arrive late", "dot-map"),
                                         ("Some airlines are worse than average on both counts", "scatter-plot")],
    "weather/phoenix-after-dark": [("How low did it get? Every summer night in Phoenix", "heatmap"),
                                   ("Nights per year that stayed at 90", "bar-chart")],
    "weather/record-lows-disappearing": [("Nine in 10 cities have set fewer record lows since 2000 than a steady climate would give", "dot-map"),
                                         ("Every group has set under two thirds of its share of record lows", "dot-plot")],
    "weather/us-cities-best-weather": [("Mild, dry days are most common on the coasts of", "dot-map"),
                                       ("The 10 cities with the most mild, dry days over a whole year", "bar-chart"),
                                       ("Winter afternoons swung the most from", "bar-chart")],
    "weather/first-freeze-running-late": [("The late places cluster in the Midwest and Great Lakes", "dot-map")],
    "weather/power-demand-heat-records": [("On a 100-degree day, Texas now needs", "scatter-plot"),
                                          ("Texas grew more than twice as much", "dot-plot"),
                                          ("Power use on a hot day, each year compared with 2019", "line-chart")],
    "weather/shortest-day-of-the-year": [("The earliest sunset, shortest day and latest sunrise", "line-chart"),
                                         ("The farther south, the earlier the earliest sunset", "dumbbell"),
                                         ("The light comes back in the evening first", "line-chart")],
    "weather/when-do-days-get-longer": [("Each week adds more daylight than the last", "bar-chart"),
                                        ("The farther north, the sooner the extra light adds up", "dumbbell")],
}
BLOCK = re.compile(r"<!-- chart-howto:start -->.*?<!-- chart-howto:end -->\n?", re.S)
OPEN = re.compile(r'<(figure|section|div)\b([^>]*)>', re.I)


def card(html, i):
    """Start and end (the index of its closing tag) of the innermost chart card around position i, or None."""
    best = None
    for m in OPEN.finditer(html, 0, i):
        tag, attrs = m.group(1).lower(), m.group(2)
        cls = (re.search(r'class="([^"]*)"', attrs) or [None, ""])[1].split()
        if not (tag == "figure" or "figure" in cls or (tag == "section" and "chart" in cls)):
            continue
        depth, pos = 1, m.end()
        tags = re.compile(rf'<(/?){tag}\b[^>]*>', re.I)
        while depth:
            t = tags.search(html, pos)
            if not t:
                break
            depth += -1 if t.group(1) else 1
            pos = t.end()
        close = t.start() if t and not depth else -1
        if close > i:
            best = (m.start(), close)  # later starts are nested deeper, so the last match is the innermost
    return best


def link(page, slug):
    depth = page.count("/") + 1
    href = "../" * depth + f"explained/charts/{slug}/"
    return ('<!-- chart-howto:start --><p class="chart-howto" style="margin:14px 0 0;font:500 13px/1.4 var(--font-data, monospace)">'
            f'<a href="{href}" style="color:var(--ink-2, inherit);text-underline-offset:2px">How to read a {NAMES[slug]} →</a></p><!-- chart-howto:end -->\n')


def apply(page, html, problems):
    html = BLOCK.sub("", html)
    for title, slug in LINKS[page]:
        i = html.find(title, html.find("<main"))
        if i < 0:
            problems.append(f"{page}: chart not found: {title!r}"); continue
        box = card(html, i)
        if not box:
            problems.append(f"{page}: no chart card around {title!r}"); continue
        end = box[1]
        # Travel stories (Nov 30, 2026): the section holds the headline, and the chart sits on a .chart-card inside it,
        # so the link goes at the bottom of that card, as on the other stories.
        inner = html.rfind('<div class="chart-card">', box[0], end)
        if inner >= 0:
            depth, pos = 1, inner + len('<div class="chart-card">')
            while depth:
                t = re.compile(r'<(/?)div\b[^>]*>', re.I).search(html, pos)
                depth += -1 if t.group(1) else 1
                pos = t.end()
            end = t.start()
        html = html[:end].rstrip() + "\n" + link(page, slug) + html[end:]
    return html


def main():
    check = "--check" in sys.argv
    stale, problems, n = 0, [], 0
    for page in LINKS:
        f = ROOT / page / "index.html"
        old = f.read_text()
        new = apply(page, old, problems)
        n += new.count("chart-howto:start")
        if new != old:
            stale += 1
            if check:
                print(f"out of date: {page}/")
            else:
                f.write_text(new); print(f"links written: {page}/")
    for p in problems:
        print("skipped", p)
    if check:
        print(f"{stale} page(s) out of date" if stale else "chart links are current")
        sys.exit(1 if stale or problems else 0)
    print(f"{n} links on {len(LINKS)} pages")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
