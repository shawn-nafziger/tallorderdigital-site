# Start a story

Adopted Dec 1, 2026. Owner: Shawn Nafziger. **Master copy: this file, in the `tallorderdigital-site` repo.**

**Why this file exists.** Shawn starts stories in many Claude Projects and repos. Rules pasted into each thread go stale, get missed, and have to be pasted again whenever they change. So the rules live only in this repo's `docs/`, and starting a story always takes the same one line:

> **New story: [the idea in a sentence or two]. Follow `tallorderdigital-site/docs/start-a-story.md`.**

That line never changes. When a rule changes, it changes here (by PR), and every thread that starts afterward gets it. Nobody re-pastes anything.

---

## For Claude: how to run a new story

### 0. Read the rules, from this repo
This repo is public. Attach or clone `shawn-nafziger/tallorderdigital-site` if your session doesn't have it. Then read, in this order:
1. `docs/plain-language-standard.md`: how every word on the page must read. It wins any wording conflict. The worked example is `docs/plain-language-example-power-demand.md`.
2. `docs/seo-standards.md`: what goes on the page and where.
3. `docs/design-system-and-dataviz-playbook.md` (with `docs/brand-decisions.md`): how it looks.
4. `CLAUDE.md`: how pages are built, copied and published.
5. If the story joins two or more datasets: `docs/multi-source-method.md`. If it's one big interactive visual: `docs/showpiece-build-guide.md`.
6. The `CLAUDE.md` of the data repo the story will be built in (nba-analytics, weather-intelligence, weather-live, politics-analytics, travel-analytics or misc-analytics) for its methods, sources and build steps.

**If your session can't attach or clone the repo** (a Claude Project chat with no GitHub access, for example), read the same files on the web. The repo is public, and these addresses always show the current version:
- https://raw.githubusercontent.com/shawn-nafziger/tallorderdigital-site/main/docs/start-a-story.md
- https://raw.githubusercontent.com/shawn-nafziger/tallorderdigital-site/main/docs/plain-language-standard.md
- https://raw.githubusercontent.com/shawn-nafziger/tallorderdigital-site/main/docs/plain-language-example-power-demand.md
- https://raw.githubusercontent.com/shawn-nafziger/tallorderdigital-site/main/docs/seo-standards.md
- https://raw.githubusercontent.com/shawn-nafziger/tallorderdigital-site/main/docs/design-system-and-dataviz-playbook.md
- https://raw.githubusercontent.com/shawn-nafziger/tallorderdigital-site/main/docs/brand-decisions.md
- https://raw.githubusercontent.com/shawn-nafziger/tallorderdigital-site/main/docs/multi-source-method.md
- https://raw.githubusercontent.com/shawn-nafziger/tallorderdigital-site/main/docs/showpiece-build-guide.md
- https://raw.githubusercontent.com/shawn-nafziger/tallorderdigital-site/main/CLAUDE.md

**Copies of rules in a Claude Project: handle them without asking Shawn.** Don't save copies of these files into a project; a copy stops updating the day it's made. If a session saved a copy, summary or restatement of any site rule in your project, replace it with a one-line pointer to its web address above, then tell Shawn in one line what you changed. Files Shawn uploaded can't be edited from a session: leave them, and where they disagree with the repo, the repo wins. Never ask Shawn what to do about a rule copy.

**Never ask Shawn to paste or upload a rules file.** If a copy of a rule in a Claude Project disagrees with this repo, this repo wins. If you can't reach the repo, say so in one line and stop.

### 1. The question and the finding (stop here for Shawn's OK)
- The question: one sentence a reader would actually type into a search box, in their words, not ours.
- Sources: each dataset with its link, years covered, license, and whether it's still published.
- A chart list: what each chart shows, what a reader should see in it, and which chart carries the headline.
- A working headline that states the expected finding in plain words, and a note on what the data can't say.
- The page's address (`<topic>/<slug>/`) and one or two search phrases to check.

### 2. Build
- For multi-source stories, keep the idea's Status and Notes current on the Multi-source tab of the Story Pipeline sheet.
- Pull the data, check it (match rates for joins, sample sizes, the data repo's methods rules), then do the analysis.
- Every claim in the text is checked by the build script, which stops if a refresh breaks one.
- Layout follows the playbook's "Story layout" section (`docs/design-system-and-dataviz-playbook.md`), as it stands when you build; don't copy its numbers into the story's notes. Start the page from an existing story template so it inherits the current layout.
- Fixed `id` on every chart; site header, share row and Save buttons from `tools/apply-header.py` and `tools/apply-subscribe.py`; colors from `tools/apply-colors.py`; the headline style from `tools/apply-headline.py` (never style the `<h1>` in the template itself). Write the headline in sentence case: capital first letter and names only. Sentence case from `tools/apply-sentence-case.py` (run it on the template; `--check` reports any rule that puts text in capitals, and a pull request fails on one).

### 3. Before showing Shawn a draft
Run and report, in a few lines at the top of your message:
- **Skim test:** do the headline, subtitle, headings and first sentences alone tell the story, with the main number?
- **Finding:** is it in the headline or subtitle, and no stronger than the data supports?
- **Acronyms and units:** every one explained on first use, three acronyms at most, an everyday comparison for unfamiliar units.
- **Reading level** of the story text: `node tools/fk.js story-text.txt` (grade 10 or lower, aim for 8–9).
- **SEO checklist** (`docs/seo-standards.md` §7).
- **Layout:** `node tools/check-layout.js <the page's folder>` reports no problems (the same check runs on every pull request; without the site repo, check the page by eye against the playbook's "Story layout").
- What you couldn't test.

### 4. Ship
- One PR in the data repo, one in this repo with the copied page, following `CLAUDE.md` (build tools in order: `build-hubs.js`, `search-index.js`, `structured-data.js`, `sitemap.js`).
- Lead each PR with what Shawn needs to know and do, in plain words.

## Changing a rule
Change the doc in `docs/` by PR, and note the date. This file only points to the other docs, so layout, SEO or wording changes made there reach every new story without touching this file. Nothing else needs updating: threads read this repo, not pasted copies. If a project doc somewhere repeats a rule, replace it with a pointer to this file.
