#!/usr/bin/env python3
"""Sentence case everywhere (Dec 11, 2026; playbook §2): no CSS rule on a page or template puts reader-facing text
in capitals. This finds every rule with `text-transform: uppercase` in a page's own <style> blocks and rewrites it:
capitals off, the extra letter spacing removed, and small monospace labels (`font: ... 12px ... var(--font-data)`)
moved to the body font two pixels larger. Table headers keep their monospace font; box-score abbreviations under
NBA stat numbers (PTS, REB) keep their capitals; the logo wordmark and the phone menu's first letter are left alone.
Blocks written by other tools (between `name:start` / `name:end` markers) aren't touched.

    python3 tools/apply-sentence-case.py                 # every page here except the exceptions below
    python3 tools/apply-sentence-case.py --check         # report pages with capitals, change nothing
    python3 tools/apply-sentence-case.py path/to/template.html ...   # templates in the data repos

Skipped: the daily NBA pages (rebuilt from nba-analytics templates every morning: run it on those), the
showpieces (their charts keep their own look; the frame comes from assets/showpiece-frame.css) and the seaweed
story (its template builds the shawnnafziger.com copy). After running it, look at the page: the text a rule
used to put in capitals now shows as written, so it must be written in sentence case.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
TABLEISH = re.compile(r'(^|[\s>,(])(th|td|tr|table)\b|\bsmall\b|\.gsl\b|\.ws-big span')
KEEP = re.compile(r'^\s*\.(wm|site-nav)\b|\.stats small|\.gsn small|first-letter')
SKIP = re.compile(r"^(nba/(dashboards/[^/]+|weird-stat|league(/[^/]+)?|stats(/[^/]+)?)/index\.html|"
                  r"weather/(every-day-since-1900|hurricane-tracks-map|northern-lights-forecast|year-of-daylight-hours|"
                  r"year-of-moonlight-moon-phases)/index\.html|travel/seaweed-beaches-sargassum/index\.html)$")


def managed_spans(s):
    spans=[]
    for m in re.finditer(r'(?:/\*|<!--)\s*([\w-]+):start\s*(?:\*/|-->)', s):
        name=m.group(1)
        e=re.search(r'(?:/\*|<!--)\s*'+re.escape(name)+r':end\s*(?:\*/|-->)', s[m.end():])
        if e: spans.append((m.start(), m.end()+e.end()))
    return spans
def fix_rule(sel, body):
    if KEEP.search(sel): return body
    body=re.sub(r'text-transform:\s*uppercase', 'text-transform: none', body)
    body=re.sub(r'letter-spacing:\s*\.?[0-9][0-9.]*(em|px)', lambda m: m.group(0) if re.match(r'letter-spacing:\s*0(em|px)?$', m.group(0)) else 'letter-spacing: 0', body)
    if not TABLEISH.search(sel):
        def font(m):
            size=float(m.group(2)); new=min(size+2, 15)
            ns=('%g' % new)
            return f'font:{m.group(1)}{ns}px{m.group(3) or ""} var(--font-body)'
        body=re.sub(r'font:(\s*\d+\s+)([\d.]+)px(/[\d.]+)?\s+var\(--font-data\)', font, body)
    return body
def process(s):
    spans=managed_spans(s)
    out=[]; pos=0; n=0
    for m in re.finditer(r'<style[^>]*>(.*?)</style>', s, re.S):
        a,b=m.span(1)
        if any(x<=a<y for x,y in spans): continue
        css=s[a:b]
        def rule(rm):
            nonlocal n
            sel, body = rm.group(1), rm.group(2)
            if 'uppercase' not in body: return rm.group(0)
            # rule start position inside managed span?
            abs_pos=a+rm.start()
            if any(x<=abs_pos<y for x,y in spans): return rm.group(0)
            nb=fix_rule(sel, body)
            if nb!=body: n+=1
            return sel+'{'+nb+'}'
        css2=re.sub(r'([^{}]+)\{([^{}]*)\}', rule, css)
        out.append(s[pos:a]); out.append(css2); pos=b
    out.append(s[pos:])
    return ''.join(out), n


def main(argv):
    check = "--check" in argv
    files = [pathlib.Path(a) for a in argv if not a.startswith("--")]
    if not files:
        files = sorted(p for p in ROOT.rglob("*.html") if ".git" not in p.parts
                       and not SKIP.search(p.relative_to(ROOT).as_posix()))
    stale = 0
    for f in files:
        old = f.read_text()
        new, n = process(old)
        if not n:
            continue
        stale += 1
        if check:
            print(f"capitals: {f} ({n} rule{'s' if n > 1 else ''})")
        else:
            f.write_text(new)
            print(f"updated: {f} ({n} rule{'s' if n > 1 else ''})")
    if check and stale:
        print("Fix with: python3 tools/apply-sentence-case.py <page or template>, then check the text reads in sentence case.")
        sys.exit(1)
    if check and not stale:
        print("Every page is in sentence case.")


if __name__ == "__main__":
    main(sys.argv[1:])
