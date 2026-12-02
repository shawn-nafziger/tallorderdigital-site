## What changes

<!-- One or two lines. -->

## Cold read (required for any change to words a reader sees)

<!-- docs/plain-language-standard.md §2. Pull the page's text with `python3 tools/cold-read-text.py <page folder>`,
     give ONLY that text to a reviewer that hasn't seen the charts or the drafts (a separate session or subagent),
     and paste its findings here. A PR that changes reader-facing words without this section isn't ready. -->

- Pages read:
- Skim test (the reviewer's one-sentence retelling, with the main number):
- Lines flagged, and what changed for each:
  - "…" → "…"
- Not changed, and why:

## Other checks

- [ ] Subtitle, opening and meta description are full sentences about the finding, not descriptions of the chart
- [ ] Reading level: `node tools/fk.js` (grade 10 or lower)
- [ ] Light and dark, desktop and phone width, no script errors
- [ ] `apply-header.py --check`, `apply-subscribe.py --check`, `build-hubs.js --check`; search index, structured data and sitemap rebuilt if pages were added, moved or retitled
- [ ] `node tools/check-layout.js` for a new or re-copied story
