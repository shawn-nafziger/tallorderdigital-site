#!/usr/bin/env python3
"""Pull the words a reader sees on a page, with the charts taken out, for the cold read
(docs/plain-language-standard.md §2: the skim and read-aloud tests are run by a reviewer that sees only the text).

Usage:
  python3 tools/cold-read-text.py weather/year-of-moonlight-moon-phases/          # print one page
  python3 tools/cold-read-text.py page1/ page2/ --out /tmp/coldread/             # one .txt per page
  python3 tools/cold-read-text.py path/to/template-output.html                    # any built HTML file

Output, per page: the search-result description, then the page text in reading order. Headings start with "## ",
chart titles with "[Chart] ", table captions with "[Table] ". Left out: scripts, styles, the drawn charts (svg, canvas,
images), table bodies, buttons and controls, the share row, the subscribe card, Save buttons, glossary pop-ups, header
and footer. Paragraphs that are hidden alternates for other places (polar regions etc.) are left in and marked
"[Alternate]", because a reader in that place sees them.

Hand the reviewer only this text: no screenshots, no chart, no earlier drafts.
"""
import html, os, re, sys

DROP_BLOCKS = r'script|style|svg|canvas|button|nav|select|template|noscript|picture|video|audio|iframe'
DROP_MARKED = r'share|share-top|subscribe|saved|story-end|chart-howto|theme-toggle'
DROP_CLASSES = ('controls', 'stepnav', 'livegrid', 'legend', 'tip', 'badge', 'gloss-pop', 'glossary-pop', 'share-row',
                'subscribe', 'save-row', 'dots', 'kpbox', 'latbox', 'combo', 'seg', 'yearbox', 'filters', 'filter-group')


def drop_div_by_class(m, cls):
    """Remove <div class="cls ..."> ... </div> blocks, matching nested divs."""
    out, i = [], 0
    pat = re.compile(r'<div\b[^>]*\bclass="(?:[^"]*\s)?' + re.escape(cls) + r'(?:\s[^"]*)?"[^>]*>', re.S)
    while True:
        mm = pat.search(m, i)
        if not mm:
            out.append(m[i:]); break
        out.append(m[i:mm.start()])
        depth, j = 1, mm.end()
        tag = re.compile(r'<(/?)div\b[^>]*>', re.S)
        while depth and (t := tag.search(m, j)):
            depth += -1 if t.group(1) else 1
            j = t.end()
        i = j
    return ''.join(out)


def extract(src):
    desc = re.search(r'<meta name="description" content="([^"]*)"', src)
    title = re.search(r'<title>(.*?)</title>', src, re.S)
    body = src[src.find('<body'):] if '<body' in src else src
    mm = re.search(r'<main\b[^>]*>', body)
    m = body[mm.start():body.find('</main>', mm.start())] if mm else body
    m = re.sub(r'<!--\s*(' + DROP_MARKED + r'):start\s*-->.*?<!--\s*\1:end\s*-->', '', m, flags=re.S)
    # glossary terms are buttons inside the sentence (class "term"): keep their words, drop the button
    m = re.sub(r'<button\b[^>]*\bclass="[^"]*\b(?:term|gloss\w*)\b[^"]*"[^>]*>(.*?)</button>', r'\1', m, flags=re.S)
    m = re.sub(r'<(' + DROP_BLOCKS + r')\b.*?</\1>', '', m, flags=re.S)
    m = re.sub(r'<(img|input)\b[^>]*>', '', m)
    for cls in DROP_CLASSES:
        m = drop_div_by_class(m, cls)
    # tables: keep only the caption
    m = re.sub(r'<table\b.*?</table>', lambda t: ('\n\n[Table] ' + re.sub(r'<[^>]+>', '', c.group(1)) + '\n\n')
               if (c := re.search(r'<caption[^>]*>(.*?)</caption>', t.group(0), re.S)) else '', m, flags=re.S)
    m = re.sub(r'<!--.*?-->', '', m, flags=re.S)
    # hidden alternates
    m = re.sub(r'<(p|span|div)\b([^>]*\bhidden\b[^>]*)>', r'<\1\2>[Alternate] ', m)
    m = re.sub(r'<(h1|h2|h3|h4|summary)\b[^>]*>', '\n\n## ', m)
    m = re.sub(r'<(figcaption|div class="fig-title|p class="fig-title)[^>]*>', '\n\n[Chart] ', m)
    m = re.sub(r'<(p|li|article|section|figure|details|dd|dt|caption|br)\b[^>]*>', '\n\n', m)
    t = html.unescape(re.sub(r'<[^>]+>', '', m))
    t = re.sub(r'[ \t\r\f\v]+', ' ', t)
    t = re.sub(r' *\n *', '\n', t)
    t = re.sub(r'\n{3,}', '\n\n', t).strip()
    head = []
    if title: head.append('[Browser tab] ' + html.unescape(title.group(1)).strip())
    if desc: head.append('[Search-result description] ' + html.unescape(desc.group(1)))
    return '\n'.join(head) + '\n\n[Page text]\n' + t + '\n'


def main(argv):
    out = None
    if '--out' in argv:
        k = argv.index('--out'); out = argv[k + 1]; argv = argv[:k] + argv[k + 2:]
        os.makedirs(out, exist_ok=True)
    if not argv:
        print(__doc__); return 1
    for a in argv:
        path = os.path.join(a, 'index.html') if os.path.isdir(a) else a
        text = extract(open(path, encoding='utf-8').read())
        if out:
            name = re.sub(r'[^a-z0-9]+', '-', os.path.dirname(path).lower()).strip('-') or 'home'
            open(os.path.join(out, name + '.txt'), 'w', encoding='utf-8').write(text)
            print(name, len(text.split()), 'words')
        else:
            print(text)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
