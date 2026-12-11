#!/usr/bin/env python3
"""
One shared color file for the whole site (Dec 2, 2026).

Every page gets its colors (page, cards, text, chart roles, logo) from assets/colors.css, so a color
decision is made once, in that file, and reaches every page the moment the change is merged. Until now
each story and dashboard carried its own copy of the colors, so a change reached only pages rebuilt
afterwards.

What this tool does to a page or template:
  1. Removes the shared color tokens (the names in NAMES) from the page's own :root / dark-mode rules.
     Page-specific tokens (a court, zone tints, a hero band...) stay in the page.
  2. Adds a link to assets/colors.css (path worked out from the logo link, class="brand"), between
     <!-- colors:start --> and <!-- colors:end --> markers, just before the page's first <style>.

Pages that use site.css (home, About, 404...) already get the file: site.css imports it.

Run from the site repo:
    python3 tools/apply-colors.py                     # every page here
    python3 tools/apply-colors.py path/to/template.html ...   # templates in the data repos
    python3 tools/apply-colors.py --check             # report pages that carry their own copy; change nothing

A page with a deliberately different palette goes in OWN_PALETTE (pages here) or carries the marker
<!-- colors:own --> (templates in the data repos), and is left alone.
The "Check colors" workflow runs --check on every pull request.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]

# The shared tokens. Every one of them lives in assets/colors.css and nowhere else.
NAMES = ["bg", "surface", "ink", "ink-2", "ink-3", "rule", "axis", "sub-bg", "sub-fg", "sub-line", "sub-hover", "chip", "chip-h", "ghost", "navy", "amber", "edge", "funnel",
         "s1", "s2", "s3", "logo-2", "logo-3", "logo-4", "logo-ink", "logo-sub"]

# Pages with their own palette on purpose. They keep their own colors and this file doesn't reach them:
# Phoenix After Dark (its night palette) and the showpieces, which have their own look outside the
# playbook (docs/brand-decisions.md -> Showpieces). A new showpiece goes in this list.
OWN_PALETTE = {
    "weather/phoenix-after-dark/index.html",
    "weather/every-day-since-1900/index.html",
    "weather/hurricane-tracks-map/index.html",
    "weather/northern-lights-forecast/index.html",
    "weather/year-of-daylight-hours/index.html",
    "weather/year-of-moonlight-moon-phases/index.html",
    # The seaweed story is also built for shawnnafziger.com (no colors.css there), so its template keeps
    # its own copy; the copy here may carry it too when re-copied.
    "travel/seaweed-beaches-sargassum/index.html",
}

START, END = "<!-- colors:start -->", "<!-- colors:end -->"
MARKED = re.compile(re.escape(START) + r".*?" + re.escape(END) + r"\n?", re.S)
# Rules that set the page's colors: :root (light), the dark-mode :root rules, html.
ROOT_SEL = re.compile(r"^\s*(:root|html)(\s*,\s*(:root|html))*\s*$|^\s*:root(:not\(\[data-theme=[\"']?light[\"']?\]\)|\[data-theme=[\"']?dark[\"']?\])\s*$")
DECL = re.compile(r"\s*--(" + "|".join(re.escape(n) for n in sorted(NAMES, key=len, reverse=True)) + r")\s*:\s*[^;{}]+;")


def is_root(sel):
    sel = re.sub(r"/\*.*?\*/", "", sel, flags=re.S).strip()
    return bool(ROOT_SEL.match(sel))


def strip_tokens(css):
    """Remove the shared tokens from root-level rules; drop rules and dark-mode @media blocks left empty."""
    def rule(m):
        sel, body = m.group(1), m.group(2)
        if not is_root(sel):
            return m.group(0)
        new = DECL.sub("", body)
        if new == body:
            return m.group(0)
        return "" if not new.strip() else f"{sel}{{{new}}}"
    css = re.sub(r"([^{}]*?)\{([^{}]*)\}", rule, css)
    css = re.sub(r"@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*\}", "", css)
    return css


def carries_tokens(css):
    for m in re.finditer(r"([^{}]*?)\{([^{}]*)\}", css):
        sel = m.group(1)
        if is_root(sel) and DECL.search(m.group(2)):
            return True
    return False


def root_of(html, path):
    m = re.search(r'<a class="brand" href="([^"]*)"', html)
    if not m:
        return None
    root = m.group(1)
    if root.startswith("{{") and root.endswith("}}"):
        return root  # a template placeholder for the main site's address (the Almanac's {{MAIN}})
    return "" if root in ("", "./") else (root if root.endswith("/") else root + "/")


SITE_CSS = re.compile(r'<link\b[^>]*href="[^"]*assets/site\.css"', re.I)


def uses_site_css(html):
    """A real link to site.css (which imports colors.css). Stories mention "assets/site.css" in comments
    copied from the header and Save tools, so the bare text doesn't count."""
    return bool(SITE_CSS.search(html))


def styles(html):
    return re.finditer(r"(<style[^>]*>)(.*?)(</style>)", html, re.S)


def apply(html, path):
    """The page converted, or None if the tool doesn't touch it."""
    if 'http-equiv="refresh"' in html or "<head" not in html:
        return None
    if uses_site_css(html) and not any(carries_tokens(m.group(2)) for m in styles(html)):
        return None  # a site page: site.css imports colors.css
    root = root_of(html, path)
    if root is None:
        return None
    # 1. Shared tokens out of the page's own styles.
    html = re.sub(r"(<style[^>]*>)(.*?)(</style>)", lambda m: m.group(1) + strip_tokens(m.group(2)) + m.group(3), html, flags=re.S)
    # 2. The link, just before the first <style> (or </head>).
    link = f'{START}<link rel="stylesheet" href="{root}assets/colors.css">{END}\n'
    html = MARKED.sub("", html, count=1)
    head_end = html.index("</head>")
    first_style = html.find("<style", 0, head_end)
    at = first_style if first_style != -1 else head_end
    return html[:at] + link + html[at:]


def problems(html, path):
    if 'http-equiv="refresh"' in html or "<head" not in html:
        return []
    out = []
    if any(carries_tokens(m.group(2)) for m in styles(html)):
        out.append("carries its own copy of the shared colors")
    if not uses_site_css(html) and root_of(html, path) is not None and START not in html:
        out.append("doesn't link assets/colors.css")
    return out


def main(argv):
    check = "--check" in argv
    files = [pathlib.Path(a) for a in argv if not a.startswith("--")]
    if not files:
        files = sorted(p for p in ROOT.rglob("*.html") if ".git" not in p.parts and "node_modules" not in p.parts)
    bad = 0
    for f in files:
        try:
            rel = f.resolve().relative_to(ROOT).as_posix()
        except ValueError:
            rel = f.as_posix()
        if rel in OWN_PALETTE:
            continue
        old = f.read_text(encoding="utf-8")
        if "<!-- colors:own" in old:
            continue  # a template with its own palette on purpose
        if check:
            for p in problems(old, f):
                bad += 1
                print(f"{rel}: {p}")
            continue
        new = apply(old, f)
        if new is not None and new != old:
            f.write_text(new, encoding="utf-8")
            print("updated:", rel)
    if check:
        print("All pages take their colors from assets/colors.css." if not bad else
              f"\n{bad} problem(s). Run: python3 tools/apply-colors.py <page or template>")
        sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main(sys.argv[1:])
