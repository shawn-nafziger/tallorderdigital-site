# Tall Order Digital — Plain-Language Standard

Adopted November 30, 2026. Owner: Shawn Nafziger.

**Master copy: `docs/plain-language-standard.md` in the `tallorderdigital-site` repo.** Every repo that builds pages for tallorderdigital.com points here from its `CLAUDE.md`, and the Claude Projects keep a reference copy. If a copy disagrees with this file, this file wins. Change it by PR.

**Read this before writing or changing any words a reader will see:** a story, a showpiece, a dashboard, a data page, a chart, a share card or the weekly email. It applies to every thread and every repo that publishes to tallorderdigital.com, whoever does the writing, person or Claude.

**Where it ranks:** this standard decides how the words read. `seo-standards.md` decides what goes on the page and where. `design-system-and-dataviz-playbook.md` decides how it looks. If they conflict on wording, this standard wins. An SEO title can still match what people search for, as long as it's written in plain words.

**Why it exists:** on Nov 28–29, 2026 Shawn read through the site and found stories written for people who already work in the field. "Heat or growth? What set this summer's power records" uses the names ERCOT, PJM, MISO, CAISO, ISO-NE and NYISO without ever saying what or where they are. It gives gigawatts with nothing to compare them to. It says "population-weighted high" about ten times, and its first paragraph explains the method. Shawn: *"Normal PEOPLE should not need to spend 10 minutes on a page trying to understand WTH it means."*

---

## 1. Who we write for

A curious adult with a high-school education, reading on a phone, who found the page through a search or a friend's text. They're smart, but they don't know this subject. They'll give the page about 30 seconds before deciding to stay.

They **do** know everyday things: degrees Fahrenheit, percent, inches of rain, points and rebounds, "the power went out", their electric bill.
They **don't** know industry names, acronyms, statistics terms, or the labels we invented during the analysis.

If a word would need explaining to a smart 16-year-old, explain it or replace it.

## 2. The two tests every page must pass

**The skim test.** Read only the headline, the subtitle (dek), every section heading, and the first sentence under each heading. Someone who reads only those should be able to retell the story in two sentences, with the main number. If they can't, rewrite those lines before anything else.

**The read-aloud test.** Read each paragraph out loud as if you were explaining it to a neighbor. Any sentence you'd have to stop and rephrase for them gets rewritten the way you'd actually say it.

**Who runs the tests (Dec 2, 2026).** Not the writer. Whoever wrote the text has seen the charts and knows what every line means, so a sentence that only makes sense after seeing the chart reads fine to them. Before a preview goes to Shawn, a separate reviewer that has seen only the text (no charts, no screenshots, no earlier drafts) runs both tests. Get the text with `python3 tools/cold-read-text.py <page folder or built HTML file>`, which takes out the charts and controls, and give the reviewer only that. Its findings go in the pull request's "Cold read" section (`.github/pull_request_template.md`); a PR that changes words a reader sees without that section isn't ready. It reports each sentence it had to read twice or couldn't follow, and each one gets rewritten. The reading-level score doesn't replace this: a short sentence of short words scores as easy even when it makes no sense ("Every night of 2027 as a moon, with moonrise and moonset for your town" scored grade 5).

## 3. The rules

### Lead with what the data says (decided Nov 30, 2026)
This is the rule the rest of the standard serves. Shawn decided it as the direction for the next year of content.
- **The headline or the subtitle states what the data says, in plain words.** Not just the first sentence, because many people only ever see the headline and subtitle: in search results, on a share card, in a text or in the weekly email.
- **The first sentence says it again with the main number,** so it still makes sense when quoted on its own.
- **Simple, never overstated.** Keep the finding as strong as the data supports and no stronger. If the data shows *how much* but not *why*, the plain version says that too: "Texas now needs a fifth more electricity on a hot day than in 2019. The data can't say what's using it." Credibility is the product.
- **Answer "so what", not just "what".** The first few lines also say why the finding matters to the reader.
- **Exception: pages where the reader's own answer is the point** (Will you see the northern lights tonight? How often are flights late at your airport?). A question headline works there when the page answers it right away for the reader's place. The subtitle still gives the overall finding with a number.

### Plain language and search
The two rarely conflict: people search in plain words ("why did Texas break its power record"), not in our terms ("ERCOT weather-normalized peak demand"). When they do pull apart:
- **Each element has a job.** The `<title>` carries the phrase people search for, the `<h1>` and subtitle carry the finding, and section headings are the questions people ask. All of them are plain words (`seo-standards.md` §3).
- **If the search term is jargon, explain it rather than drop it.** People do search "ERCOT", so use it once, explained ("ERCOT, the Texas power grid"), in the title or description and on first mention. Then use the plain name.
- **Never make a sentence harder to read to fit a keyword in.** A page that readers leave quickly loses rankings anyway. When the two really conflict, clarity wins, and the keyword moves to the `<title>`, the meta description or a heading.
- Write the search phrases from keyword checks (`seo-plan.md`) into the headings as questions. That is where SEO and plain language help each other most.

### Headlines
- Say what we found, in words people use: **"Texas now needs a fifth more electricity on a hot day than it did in 2019"**, not "Heat or growth? What set this summer's power records".
- A question headline is fine when the answer comes in the first sentence and the question is one a normal person would ask.
- No acronyms, no jargon, no puns that hide the subject. "Role Call" can be the big title on the page only if the dek says plainly what the story is about.
- About 12 words at most.

### Subtitle (dek)
- One or two sentences: what we found and why it matters to the reader. Leave the method out ("we matched 11 summers of hourly data") unless that's the hook.
- **Full sentences, about the finding, never about the chart** (Dec 2, 2026). The reader hasn't seen the chart yet, so a subtitle that describes it ("Every night of 2027 as a moon, with moonrise and moonset for your town") means nothing to them. Say what the chart shows instead ("The moon rises about 50 minutes later each night. But around September's Harvest Moon, it rises only about 20 minutes later…"). How to read the chart goes in a line after the opening, next to the chart.
- The same goes for the meta description and share text: full sentences, finding first.

### The opening (first two or three sentences)
- The finding, with its main number, in everyday terms.
- **Why should I care?** One sentence that connects it to the reader's life: their bill, their safety, their team, their town, their weekend. Every story needs one, and it goes near the top.
- No method, data sources or sample sizes here. They go in the method note and the "Sources" line under the byline.

### Section headings
- Write each one as a question a reader would actually ask ("Does the heat explain it?"), or as a plain statement of the answer.
- The first sentence under each heading answers it directly, in words someone could repeat without the chart.

### Paragraphs and sentences
- One idea per sentence. Aim for about 20 words or fewer per sentence on average, and break up anything over 30.
- Most paragraphs should be 2–4 sentences long.
- Use the active voice and everyday verbs: "uses", "needs", "went up", not "exhibited", "was observed to increase".
- Put the subject and the number in the same sentence, so the sentence still makes sense if someone quotes it on its own (this rule is also in `seo-standards.md`).

### Names, acronyms and places
- **Spell out the full name the first time and say where it is:** "ERCOT, which runs the power grid for most of Texas", "PJM, the grid that serves 13 states from New Jersey to Illinois". After that, a short name people can follow ("the Texas grid") beats the acronym.
- If the page uses more than three acronyms, cut some. Use the place instead ("New York's grid", "the Midwest grid").
- Chart labels can use short names only if the page has already explained them, or if a key sits right next to the chart.

### Numbers and units
- Every unit a reader might not know gets an everyday comparison the first time it appears: "17 more gigawatts, enough for about 4 million more Texas homes on a hot afternoon". Take the comparison from a cited source (that one uses ERCOT's figure of about 250 homes per megawatt at peak) and name the source in the method note. This goes for gigawatts, acre-feet, Kp index, PER and the like.
- Round the numbers in the story text: "about a fifth more", "23%", "91 GW". Exact figures go in tables and tooltips.
- Use one way of saying a change per story. Don't mix "+23%", "a fifth more" and "1.23×" for the same thing.
- Write temperatures as "100 degrees" in sentences. "100°F" is fine in charts and tables.

### Glossary pop-ups are a backup
Stats, explained (`explained/`) and the glossary pop-ups that link to it stay. But a pop-up doesn't excuse a hard sentence: the sentence has to make sense to someone who never taps it. Write "could still be luck", and let the pop-up on "luck" explain how we measure it.

### Words from our analysis stay in the method note
Labels we invent while doing the analysis stay out of the story text and chart titles. Say what they mean instead.

| Don't write | Write |
|---|---|
| population-weighted high | the temperature where most people live (explain once, then just "the day's high") |
| modeled peak / same-temperature demand | how much power it takes on an equally hot day |
| highest hour of demand | the busiest hour / the most power used at one time |
| 95th-percentile summer high | one of the hottest days of a typical summer |
| statistically significant / the CI crosses zero | too big to be chance / too small to tell from no change |
| correlation | goes up and down together |
| anomaly | difference from normal |
| per capita | per person |
| usage rate, net rating, true shooting % (NBA) | say what it measures in a phrase the first time: "usage rate, the share of a team's plays a player finishes" |
| median | the typical (middle) value (use "median" only if you explain it) |
| +5.7 pp | 5.7 points higher (and "from 36% to 41%" when the change is the point) |
| 1.4 times the normal chance wobble | a verdict in words: "could still be luck", "too big to be luck" (the multiple goes in the method note) |
| expected eFG% / expected | what an average player would make on the same shots (explain once) |
| on/off, per 100 possessions | with him on the floor vs. off it; "points per 100 trips down the floor" the first time |
| records chance would give, due places, the line moves, the tide | whatever it means in plain words, every time it appears (these are our own shorthand) |
| team codes (MIN, PHI) in text | team names; codes only in charts that have a key |
| YoY, vs., n= | from last year, compared with, out of |

### Charts
- **The title says what the chart shows, in plain words.** "Texas now uses a lot more power on hot days than it did in 2019", not "ERCOT daily peak vs population-weighted Tmax".
- The axis labels are the plain names: "Day's high temperature (°F)", "Most power used that day (gigawatts)".
- One line under the chart says what to notice: "Orange dots (2026) sit well above blue dots (2019) at every temperature."
- "How to read this chart" links stay. A chart that needs one to make sense should be simplified.

### What's allowed to stay technical
- The **"How this was measured"** note, the sources list and the table views can use exact terms. Readers who open them want the detail.
- The rule is that **nobody needs those sections to understand the story.** If the story only makes sense after reading the method note, move that idea up, in plain words.

### Consistency
- The headline, the dek, the key facts, the tables and the share card must agree. If the dek says "three grids set records", a table heading can't say "four beat their highest". If two counts are both true, explain the difference in one sentence.

### What the story doesn't answer
- If the obvious question is "why?" and the data can't answer it, say so early and in plain words, and list the likely reasons people point to. Don't leave it for the last section.

## 4. Reading level

Measure the headline, dek, headings, story paragraphs and chart titles together (skip the method note, tables, sources and footer) with a standard readability check (Flesch-Kincaid grade, for example the `textstat` Python package or hemingwayapp.com).

- **Target: grade 8–9.** Grade 10 is the most a story should reach. Anything higher gets rewritten before publishing.
- The score is a smoke alarm, not the goal. A page can score grade 8 and still be full of acronyms, so the two tests in §2 decide. The power-demand story scored grade 8.2 before its rewrite, even with six grid acronyms nobody outside the industry knows. Formulas only count word and sentence length.
- So also count **unexplained acronyms and analysis terms** in the story text. The target is zero unexplained, and no more than three acronyms in total.
- `tools/fk.js` computes the grade, the average sentence length and the number of sentences over 30 words: `node tools/fk.js story-text.txt` (the text file holds the story text only, without the method note, tables or footer).

## 5. Before-and-after example

From `weather/power-demand-heat-records/` (Nov 24, 2026):

**Before**
> **Heat or growth? What set this summer's power records**
> On equally hot summer weekdays, Texas's grid needed 23% more power in 2026 than in 2019, and the Southwest Power Pool needed 10% more. That growth is what pushed both grids to new records this summer: our comparison of hourly EIA demand with NOAA temperatures covers about 930 summer weekdays per grid, 2016 to 2026.

**After**
> **Texas now needs a fifth more electricity on a hot day than it did in 2019**
> On a 100-degree summer day, Texas now uses about 23% more electricity than it did on an equally hot day in 2019. That growth, more than the heat, is why the Texas power grid set a record this summer. The record day was only about 1 degree hotter than the old record day.

The full rewrite, with every heading, chart title and label, is in `docs/plain-language-example-power-demand.md`. The live page shows the result: `weather/power-demand-heat-records/` (republished Nov 30, 2026).

## 6. Checklist before publishing

- [ ] The finding is in the headline or subtitle, in plain words, and no stronger than the data supports.
- [ ] Skim test: headline + dek + headings + first sentences tell the story, with the main number.
- [ ] The opening has the finding and a "why should I care" line, and no method.
- [ ] Every acronym is spelled out and placed on first use, and there are no more than three on the page.
- [ ] Every unfamiliar unit has an everyday comparison.
- [ ] No terms from our analysis in the story text or chart titles (see the table in §3).
- [ ] Chart titles and axis labels are plain words, with a "what to notice" line.
- [ ] Headline, dek, key facts, tables and share card agree with each other.
- [ ] Reading level grade 10 or lower (target 8–9) for the story text.
- [ ] The subtitle, the opening and the meta description are full sentences about the finding, not descriptions of the chart.
- [ ] Skim and read-aloud tests run by a reviewer that saw only the text (§2), and every sentence it flagged rewritten. Report its findings with the other checks.

## 7. Existing pages

Every page published before Nov 30, 2026 gets checked against this standard. The audit and the order of fixes are in `docs/plain-language-audit-2026-11-30.md`. Each page is fixed in the template or generator that builds it (see `CLAUDE.md` for which repo), never in the copy here. Fixing a page means rewriting its words only. Its address, data and charts stay the same, so links and search rankings carry over.
