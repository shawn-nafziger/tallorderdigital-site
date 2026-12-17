"""Puts the sitewide header pieces into pages: the whole menu (Data stories, Weather, NBA, About, Subscribe, the
search icon and the light/dark button; Nov 8, 2026), the saved-theme line in <head>, the animated logo intro
(its guard line in <head>, its code in the header script; Nov 9, 2026), the sticky-header CSS, the phone
hide-on-scroll script and the light/dark script. Claude runs this; Shawn doesn't need to.
The path to the site root comes from the logo link (class="brand"); the current menu item from the page's folder
(or, for story templates in the data repos, from the repo they're in).

    python3 tools/apply-header.py                      # every page in this repo
    python3 tools/apply-header.py path/to/template.html ...   # specific files (e.g. story templates in the data repos)
    python3 tools/apply-header.py --check              # report pages that are out of date, change nothing

Master copies: assets/site-header.css and assets/site-header.js; for the light/dark button, assets/theme.js and the
".theme-toggle" rules in assets/site.css.
- Pages that use assets/site.css (home, About, Stats explained, dashboards index, search) link those two files.
- Self-contained pages (stories, dashboards, and their templates in nba-analytics / weather-intelligence, and the
  Almanac templates in weather-live, whose logo links to {{MAIN}}) get an
  inline copy between "site-header:start" / "site-header:end" markers. Re-running replaces the copy, so to change
  the header: edit the two asset files, then re-run this on the site pages and on the templates.
Pages without a .site-bar header (404, redirect pages) are skipped, and so are the daily dashboard pages
(nba/dashboards/<name>/index.html) and the unlisted stats workbench (nba/stats/): run this on their templates in nba-analytics instead.
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CSS = (ROOT / "assets/site-header.css").read_text().strip()
JS = (ROOT / "assets/site-header.js").read_text().strip()
ICON = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" '
        'aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>')
THEME_JS = (ROOT / "assets/theme.js").read_text().strip().replace("</", "<\\/")  # a literal "</script>" in a comment would end the inline script
_site_css = (ROOT / "assets/site.css").read_text()
THEME_CSS = "\n".join(l for l in _site_css.splitlines() if l.startswith(".theme-toggle") or l.startswith("  border: 0; border-radius: 50%"))
# Applies a saved light/dark choice before the page draws (no flash of the wrong theme). With no saved choice the
# page opens dark (Dec 1, 2026; until then the first visit followed the reader's system setting).
SAVED = '<script>try{var t=localStorage.getItem("tod-theme");document.documentElement.dataset.theme=t==="light"||t==="dark"?t:"dark"}catch(e){document.documentElement.dataset.theme="dark"}</script>'
SAVED_ANY = re.compile(r'<script>try\{var t=localStorage\.getItem\("tod-theme"\);.*?</script>')
# Animated logo intro (Nov 9, 2026): hides the static logo before drawing on the first page of a visit, unless reduce
# motion is on; the intro code in assets/site-header.js takes over (or the logo comes back after 2 s if it never runs).
INTRO = '<script>try{if(!sessionStorage.getItem("tod-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("tod-intro");setTimeout(function(){if(!window.todIntroStarted)document.documentElement.classList.remove("tod-intro")},2000)}}catch(e){}</script>'
TOGGLE = ('<button type="button" class="theme-toggle" aria-label="Switch theme">'
          '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
          '<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>'
          '</button>')
MAIL = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" '
        'stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6.5L20.5 7"/></svg>')
# Saved list (Nov 30, 2026): a bookmark between Subscribe and search, linking to saved/, with how many items are saved.
# It stays hidden until the reader has saved something; the line after it shows it (and the count) before the page draws,
# reading the list assets/saved.js keeps (localStorage "tod-saved"), so nothing moves. saved.js keeps it current.
BOOKMARK = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" '
            'aria-hidden="true"><path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.6-6.5 4.6v-16a1 1 0 0 1 1-1z"/></svg>')
SAVED_NAV = ('<script>try{var s=JSON.parse(localStorage.getItem("tod-saved")||"[]"),a=document.currentScript.previousElementSibling;'
             'if(Array.isArray(s)&&s.length){a.hidden=false;a.querySelector(".n").textContent=s.length;a.setAttribute("aria-label","Saved ("+s.length+")")}}catch(e){}</script>')
TBLOCK = re.compile(r"/\* theme-toggle:start \*/.*?/\* theme-toggle:end \*/", re.S)
TSCRIPT = re.compile(r"<script>\s*/\* theme-toggle:start \*/.*?/\* theme-toggle:end \*/\s*</script>\n?", re.S)
BLOCK = re.compile(r"/\* site-header:start \*/.*?/\* site-header:end \*/", re.S)
SCRIPT = re.compile(r"<script>\s*/\* site-header:start \*/.*?/\* site-header:end \*/\s*</script>\n?", re.S)


def section_of(path):
    """Which menu item a page belongs to: "nba", "weather", "stories" (Data stories), "about", "subscribe",
    "search" or "" (none). Pages in this repo go by their folder; story templates in the data repos go by
    the repo they live in."""
    p = pathlib.Path(path).resolve()
    try:
        rel = p.relative_to(ROOT).as_posix()
    except ValueError:
        parts = [x.lower() for x in p.parts]
        if "nba-analytics" in parts:
            return "nba"
        if "weather-intelligence" in parts or "weather-live" in parts:  # weather-live: the Almanac templates
            return "weather"
        if any(x in parts for x in ("politics-analytics", "travel-analytics", "misc-analytics")):
            return "stories"
        return ""
    top = rel.split("/", 1)[0] if "/" in rel else ""
    return {"nba": "nba", "takes": "nba", "weather": "weather", "stories": "stories", "politics": "stories",
            "travel": "stories", "numbers": "stories", "culture": "stories", "nature": "stories", "economy": "stories", "geography": "stories", "about": "about", "subscribe": "subscribe", "search": "search", "saved": "saved"}.get(top, "")


def menu(root, here):
    """The whole menu, written fresh every time: Data stories, Weather, NBA (order and label from Nov 16, 2026;
    "Stories" on narrow phones), | About, Subscribe, the Saved bookmark (only once something is saved; Nov 30, 2026),
    then the search icon and the light/dark button. The three topics
    carry .nav-topic, a faint underline each so they read as three separate items. A thin divider before About
    (Nov 9, 2026) separates the topics from the site links (.nav-about in assets/site-header.css). The section the
    page belongs to is marked as current."""
    cur = lambda s: ' aria-current="page"' if here == s else ""
    return ('<nav class="site-nav" aria-label="Site">'
            f'<a class="nav-topic" href="{root}stories/" aria-label="Data stories"{cur("stories")}><span class="nav-long">Data </span>stories</a>'
            f'<a class="nav-topic" href="{root}weather/"{cur("weather")}>Weather</a>'
            f'<a class="nav-topic" href="{root}nba/"{cur("nba")}>NBA</a>'
            f'<a class="nav-about" href="{root}about/"{cur("about")}>About</a>'
            f'<a class="nav-sub" href="{root}subscribe/"{cur("subscribe")}><span class="t">Subscribe</span>{MAIL}</a>'
            f'<a class="nav-saved" href="{root}saved/" aria-label="Saved"{cur("saved")} hidden>{BOOKMARK}<span class="n"></span></a>{SAVED_NAV}'
            f'<a class="nav-search" href="{root}search/" aria-label="Search"{cur("search")}>{ICON}</a>'
            f'{TOGGLE}</nav>')


# Featured visuals (showpieces): the frame around the chart in the site's style (Dec 12, 2026). Each of these pages,
# and any page or template that already links the file (the Almanac's "every day" template), gets
# assets/showpiece-frame.css linked last in <head>, after its own styles, so a rebuilt showpiece keeps it.
SHOWPIECES = ("weather/every-day-since-1900", "weather/hurricane-tracks-map", "weather/northern-lights-forecast",
              "weather/year-of-daylight-hours", "weather/year-of-moonlight-moon-phases")
FRAME = ('<link rel="stylesheet" href="{root}assets/showpiece-frame.css"><!-- showpiece frame: site fonts, sentence case, '
         'stone tags (Dec 12, 2026); written by tools/apply-header.py, keep it last in <head> -->')
FRAME_ANY = re.compile(r'<link rel="stylesheet" href="[^"]*assets/showpiece-frame\.css">(<!--.*?-->)?\n?')


def is_showpiece(path):
    p = pathlib.Path(path).resolve().as_posix()
    return any(p.endswith(s + "/index.html") for s in SHOWPIECES)


def apply(html, path):
    if 'class="site-bar' not in html or 'class="site-nav"' not in html:
        return None
    # The logo links home, so its address is the path to the site root ("./", "../", "../../", ...).
    m = re.search(r'<a class="brand" href="([^"]*)"', html)
    if not m:
        raise SystemExit(f"{path}: can't find the logo link (class=\"brand\") to work out the path to the site root")
    root = m.group(1)
    if root.startswith("{{") and root.endswith("}}"):
        pass  # a template placeholder for the main site's address (the Almanac's {{MAIN}}, "https://tallorderdigital.com/")
    elif root in ("", "./") or not root.endswith("/"):
        root = "" if root in ("", "./") else root + "/"

    # 1. The menu.
    nav = re.search(r'<nav class="site-nav"[^>]*>.*?</nav>', html, re.S)
    html = html[: nav.start()] + menu(root, section_of(path)) + html[nav.end():]

    # 1b. Light/dark: the saved-choice line first thing in <head> (the button is part of the menu).
    head = html.split("</head>", 1)[0]
    old_line = SAVED_ANY.search(head)
    if old_line:
        if old_line.group(0) != SAVED:
            html = html.replace(old_line.group(0), SAVED, 1)
    elif "tod-theme" not in head:
        html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + SAVED, 1)
    # 1c. The animated logo intro's guard line, right after the saved-theme line.
    head = html.split("</head>", 1)[0]
    if "tod-intro" not in head:
        k = head.find("tod-theme")
        end = head.find("</script>", k) + len("</script>") if k >= 0 else -1
        if end > 0:
            html = html[:end] + "\n" + INTRO + html[end:]
        else:
            html = html.replace("</head>", INTRO + "\n</head>", 1)

    # 3 and 4. Styles and script.
    if re.search(r'href="[^"]*assets/site\.css"', html):
        if "assets/site-header.css" not in html:
            html = re.sub(r'(<link rel="stylesheet" href="([^"]*)assets/site\.css">)',
                          r'\1\n<link rel="stylesheet" href="\2assets/site-header.css">', html, count=1)
        if "assets/site-header.js" not in html:
            anchor = re.search(r'<script src="([^"]*)assets/theme\.js" defer></script>', html)
            tag = f'<script src="{root}assets/site-header.js" defer></script>'
            html = html.replace(anchor.group(0), anchor.group(0) + "\n" + tag, 1) if anchor else html.replace("</head>", tag + "\n</head>", 1)
    else:
        if BLOCK.search(html):
            html = BLOCK.sub(lambda _: CSS, html, count=1)
        else:
            i = html.index("</style>")
            html = html[:i] + CSS + "\n" + html[i:]
        # Light/dark styles and script, unless the page already links assets/theme.js or runs its own light/dark
        # script (the Almanac's also redraws its charts; a second click handler would flip the theme back).
        own = re.search(r'localStorage\.setItem\(\s*"tod-theme"', TSCRIPT.sub("", html)) is not None
        if "assets/theme.js" not in html and not own:
            tcss = "/* theme-toggle:start */\n/* Light/dark button. Master copy: tallorderdigital-site/assets/site.css (.theme-toggle). */\n" + THEME_CSS + "\n/* theme-toggle:end */"
            if TBLOCK.search(html):
                html = TBLOCK.sub(lambda _: tcss, html, count=1)
            else:
                i = html.index("</style>")
                html = html[:i] + tcss + "\n" + html[i:]
            ttag = "<script>\n/* theme-toggle:start */\n" + THEME_JS + "\n/* theme-toggle:end */\n</script>\n"
            if TSCRIPT.search(html):
                html = TSCRIPT.sub(lambda _: ttag, html, count=1)
            else:
                j = html.find("<!-- Analytics")
                if j < 0:
                    j = html.rindex("</body>")
                html = html[:j] + ttag + html[j:]
        tag = "<script>\n" + JS + "\n</script>\n"
        if SCRIPT.search(html):
            html = SCRIPT.sub(lambda _: tag, html, count=1)
        else:
            j = html.find("<!-- Analytics")
            if j < 0:
                j = html.rindex("</body>")
            html = html[:j] + tag + html[j:]

    # 5. Showpieces: the frame stylesheet, last in <head>.
    if is_showpiece(path) or FRAME_ANY.search(html):
        html = FRAME_ANY.sub("", html)
        html = html.replace("</head>", FRAME.format(root=root) + "\n</head>", 1)
    return html


def main(argv):
    check = "--check" in argv
    files = [pathlib.Path(a) for a in argv if not a.startswith("--")]
    if not files:
        # The daily pages (the dashboards and the weird stat of the day) are skipped: they're rebuilt from the
        # nba-analytics templates every morning, so run this on those templates instead.
        daily = re.compile(r"nba/(dashboards/[^/]+|weird-stat|stats(/[^/]+)?)/index\.html$")
        files = sorted(p for p in ROOT.rglob("*.html")
                       if ".git" not in p.parts and not daily.search(p.relative_to(ROOT).as_posix()))
    stale = 0
    for f in files:
        old = f.read_text()
        new = apply(old, f)
        if new is None or new == old:
            continue
        stale += 1
        if check:
            print("out of date:", f)
        else:
            f.write_text(new)
            print("updated:", f)
    if check and stale:
        sys.exit(1)


if __name__ == "__main__":
    main(sys.argv[1:])
