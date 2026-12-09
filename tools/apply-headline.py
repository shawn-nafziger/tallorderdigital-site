#!/usr/bin/env python3
"""
One headline style for every story (Dec 4, 2026).

Every story's headline (its <h1>) takes its look from assets/headline.css: sentence case, up to 52px on
desktop, no wider than the 680px reading column. Until now each template set its own, and the site had 14 headline
styles; the longest, a full-sentence finding in 88px capitals, ran 7 lines. Index and reference pages (Stats,
explained, the chart guide, the series lists, the League pages) use the same file's smaller "page name" style.

What this tool does to a page or template:
  1. Adds a link to assets/headline.css (path worked out from the logo link, class="brand"), between
     <!-- headline:start --> and <!-- headline:end --> markers, just before the page's first <style>.
  2. For page-name pages, sets data-headline="page" on <html> (and takes it off any other page).

Run from the site repo:
    python3 tools/apply-headline.py                          # every story and index page here
    python3 tools/apply-headline.py path/to/template.html    # story templates in the data repos
    python3 tools/apply-headline.py --page path/to/template.html   # index or reference page templates
    python3 tools/apply-headline.py --check                  # report pages here that are out of date

Showpieces and the seaweed story keep their own look (EXEMPT). The daily NBA pages (League pages, weird stat)
are built in nba-analytics: run the tool on their templates there with --page.
Rule: docs/design-system-and-dataviz-playbook.md, section 6, "Headlines".
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]

# Their own look, by decision (docs/brand-decisions.md -> Showpieces; the seaweed story is built for
# shawnnafziger.com). A new showpiece goes here, as in apply-colors.py's OWN_PALETTE.
EXEMPT = {
    "weather/every-day-since-1900/index.html",
    "weather/hurricane-tracks-map/index.html",
    "weather/northern-lights-forecast/index.html",
    "weather/year-of-daylight-hours/index.html",
    "weather/year-of-moonlight-moon-phases/index.html",
    "numbers/powerball-odds-one-in-292-million/index.html",
    "travel/seaweed-beaches-sargassum/index.html",
}
# Index and reference pages: short page names, the smaller style. Prefix match on the page's folder.
PAGES = ["explained", "nba/check-the-take", "nba/takes/index.html"]
# Built every morning in nba-analytics; their templates there carry the link (run this tool on them).
DAILY = ["nba/dashboards/", "nba/league/", "nba/weird-stat/"]

START, END = "<!-- headline:start -->", "<!-- headline:end -->"
MARKED = re.compile(re.escape(START) + r".*?" + re.escape(END) + r"\n?", re.S)


def root_of(html):
    m = re.search(r'<a class="brand" href="([^"]*)"', html)
    if not m:
        return None
    root = m.group(1)
    if root.startswith("{{") and root.endswith("}}"):
        return root
    return "" if root in ("", "./") else (root if root.endswith("/") else root + "/")


def apply(html, page):
    root = root_of(html)
    if root is None:
        raise SystemExit("no logo link (class=\"brand\") to work out the path to assets/")
    html = MARKED.sub("", html)
    block = f'{START}\n<link rel="stylesheet" href="{root}assets/headline.css">\n{END}\n'
    i = html.find("<style")
    if i < 0:
        i = html.find("</head>")
    html = html[:i] + block + html[i:]
    tag = re.search(r"<html\b[^>]*>", html)
    t = re.sub(r'\s+data-headline="[^"]*"', "", tag.group(0))
    if page:
        t = t[:-1] + ' data-headline="page">'
    return html[:tag.start()] + t + html[tag.end():]


def is_page(rel):
    return any(rel == p or rel.startswith(p.rstrip("/") + "/") for p in PAGES)


def targets():
    out = []
    for f in sorted(ROOT.rglob("index.html")):
        rel = f.relative_to(ROOT).as_posix()
        if rel.startswith((".", "node_modules/", "assets/")) or rel in EXEMPT or rel.startswith(tuple(DAILY)):
            continue
        html = f.read_text(encoding="utf-8")
        if 'http-equiv="refresh"' in html:
            continue
        # stories: every page with the story share row; index pages: the PAGES list
        if "share-top:start" in html or is_page(rel):
            out.append((f, is_page(rel)))
    return out


def main(argv):
    check = "--check" in argv
    page_flag = "--page" in argv
    paths = [a for a in argv if not a.startswith("--")]
    todo = [(pathlib.Path(p), page_flag) for p in paths] if paths else targets()
    stale = 0
    for f, page in todo:
        html = f.read_text(encoding="utf-8")
        new = apply(html, page)
        if new != html:
            stale += 1
            if check:
                print(f"out of date: {f}")
            else:
                f.write_text(new, encoding="utf-8")
    if check:
        print("headlines are current" if not stale else f"{stale} page(s) out of date: run python3 tools/apply-headline.py")
        return 1 if stale else 0
    print(f"{stale} of {len(todo)} page(s) updated")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
