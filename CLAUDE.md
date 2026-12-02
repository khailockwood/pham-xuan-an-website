# The Pham Xuan An Project

A bilingual (English / Vietnamese) digital-humanities **oral history archive** about
**Phạm Xuân Ẩn** (1927–2006) — the Saigon correspondent for Reuters, the New York
Herald Tribune, and Time who was, at the same time, an intelligence officer for
North Vietnam under the name **Hai Trung**. His colleagues in the press corps
learned of it only after the war.

Produced by the **Dartmouth Digital History Initiative (DDHI)** with the **Vietnam
Studies Center at Fulbright University Vietnam**; archival partner is **Texas Tech
University's Vietnam Center & Sam Johnson Vietnam Archive**.

> This is a public repository. Keep internal infrastructure, hostnames, account
> identifiers, and individual staff names out of it — those belong in private notes.

---

## Commands

```bash
npm install        # npm only — do not reintroduce bun or a second lockfile
npm run dev        # http://localhost:8080
npm run build      # static output in dist/
npm run preview    # serve the production build
npm run lint
npm test           # vitest, single run
npm run ohms:build # re-bake the OHMS viewer pages (needs PHP 8 + git)
npm run ohms:index # regenerate src/content/ohms-index.ts and public/ohms-search.json (no PHP)
npm run bib:import -- "/path/to/library.rdf"  # regenerate the bibliography from Zotero
```

Node 20+.

**Verification gates before calling work done:** `npm run build` and `npm test`.
`npm run lint` reports 0 errors and 2 `react-refresh` warnings; keep it at 0 errors.

---

## Architecture

A **fully static React SPA** — Vite + React + TypeScript + Tailwind + shadcn/ui.
No backend, no database, no server-side code at runtime. It deploys as plain files
to any static host; SPA routing configs (`vercel.json`, `netlify.toml`,
`public/_redirects`) are committed and must stay, or deep links 404.

---

## Content conventions

**Every user-facing string is bilingual.** The type is `Bilingual = { en, vi }`
(`src/contexts/LanguageContext.tsx`), rendered through `t()`:

```ts
t({ en: "Listen to the interviews", vi: "Nghe các cuộc phỏng vấn" })
```

Never hardcode English. If a Vietnamese translation is uncertain, still supply one
and mark it `// TODO: verify VI` — several already carry that marker.

Copy lives in `src/content/*`, not inside components: `site.ts` (nav, shared UI
strings), `bio.ts` (biography, life dates, the double record), `project.ts` (mission, citation),
`exhibits.ts`, `interviews.ts`, `bibliography.ts`. Edit copy there.

Vietnamese stacks diacritics (ẩ, ữ, ọ). **Only use fonts with a full Vietnamese
subset**, and check the VI toggle visually after any type change. This is why the
mono face is IBM Plex Mono rather than Cutive Mono — Cutive ships no `vietnamese`
subset and fell back mid-word, including inside "Phạm Xuân Ẩn" itself.

---

## Design system

Tokens live in `src/index.css` (HSL custom properties) and are mapped to Tailwind
utilities in `tailwind.config.ts`. `design-system/` holds standalone preview pages
and mirrors the same tokens.

**Palette**: a cool off-white ground and Dartmouth pine. No gold:

| token         | hex       | role                                        |
|---------------|-----------|---------------------------------------------|
| `paper`       | `#F7F9F8` | page ground (dominant), cool, faint pine cast |
| `paper-2`     | `#ECF0EE` | recessed bands, panels, skeletons           |
| `ink`         | `#151918` | primary text: 16.8:1 on paper               |
| `ink-soft`    | `#2E3834` | secondary prose: 11.5:1                     |
| `ink-muted`   | `#585F5D` | metadata, captions: 6.2:1 (5.7:1 on paper-2) |
| `pine`        | `#00693E` | institutional accent, links                 |
| `pine-deep`   | `#06371F` | masthead, footer, scrim over footage        |
| `pine-pale`   | `#BFE3CF` | secondary type on pine-deep only — 9.6:1 there |

The ground is **a cool off-white, never pure white and never cream, tan or beige**.
Pure `#FFFFFF` was retired as the ground in December 2026 (owner), the warm tones
in October 2026; neither comes back. Pine is `#00693E` at 6.4:1 on paper; the hairline is
`#D1D7D4`, the control rule `#7A8580`. The ground tokens keep the names
`paper` / `paper-2`; the baked OHMS viewer skin (`scripts/ohms/embed.css`)
repeats these hexes and must be kept in step. Green is spent on deliberate bands —
the masthead, the footer, and the scrim over the hero footage — not scattered
through the body. **Gold is retired** (owner, December 2026): no gold fills,
rules, text or halos anywhere. Primary actions on a light ground are solid pine
buttons; on dark grounds the accent is pine-pale.

**Contrast rules that are load-bearing — do not "simplify" these away:**
- `ink-muted` is a solid third rank precisely because alpha-fading `ink-soft` to
  `/45…/65` landed between 2.4:1 and 4.0:1 and failed AA.
- `border-border` is a 1.38:1 hairline for separating records in a register. A real
  control boundary (input, button, filter chip) needs `border-strong` (3.6:1 on paper,
  3.3:1 on paper-2) per
  WCAG 1.4.11.
- The focus ring is two layers on purpose: no single palette colour clears 3:1
  against both paper and pine-deep, so an ink outline carries light grounds, a
  pine-pale halo carries dark ones, and the outline inverts inside `.on-dark`.

**Type** — `Newsreader` (display serif), `IBM Plex Sans` (body/UI), `IBM Plex Mono`
(machine values only). Named ranks in `tailwind.config.ts`: `micro` `label` `body`
`lead` `sub` `head` `title` `masthead`. Names are roles, not sizes.

Utility classes in `index.css`:
- `.mono-label` — **machine-typed values only**: timecodes, record identifiers.
  It is not the metadata voice; tracked-out mono is the wrong register for anything
  a person reads as prose.
- `.meta-label` — the metadata voice: sentence-case sans at 14px.
- `.prose-measure` — running prose at about 70 characters (38rem; 40rem for the serif).

**Spacing ranks:** `gutter` (28px), `stack` (44px, heading → content),
`section` / `section-lg` (80 / 88px vertical section rhythm).

### House style — things that read as templated

The homepage was reworked to get away from generic-template chrome. Keep new work
clear of: tracked-out all-caps eyebrow labels above headings; facts joined into one
string with middle dots (`A · B · C`) instead of separate elements; `WORD — fragment`
constructions with a spaced em dash; monospace used for human-readable labels;
gradient washes as decoration; identical cards in a uniform grid; `hover:scale-*` on
everything; page-load animations; coloured accent stripes (no `border-l-2` in any
colour, no rule over the footer); shadows other than the scrolled masthead;
and em dashes in any user-facing string (rewrite the sentence; en dashes in ranges
like 1927–2006 stay). The hero footage is the one moving thing. Headings should state a fact, not an aphorism.

Lists of records are built as **registers** (a finding aid: hairline-ruled rows,
the whole row a link) rather than card grids. The one deliberate exception is the
homepage's two records: Testimony and The written record sit side by side as
two recessed panels of **the same width**, so neither pillar, and no account of
Ẩn, is ranked above another (PRODUCT.md, "Every viewpoint, no verdict"). No
photographs on the voices until there is one of every speaker; never someone
else's face, and never Ẩn's face on another voice's entry.

Inner pages each take one form from their content rather than sharing a
skeleton:
- **Interviews**: grouped by voice (same order as the homepage), each group
  with its `relation`, each recording a row with a **passage strip**
  (`components/PassageStrip.tsx`, data in `content/passages.ts`): the
  recording drawn to one shared time scale (`SHARED_SCALE`, the longest
  indexed recording rounded up to the hour), split into its OHMS passages,
  each a link to `segmentHref`. Filled pine: every non-administrative passage
  of Ẩn's own recordings, and in other voices the passages whose title names
  him (`/\bAn\b|Ẩn/`). Hover or focus names the passage and its timecode in
  the line below. Unindexed recordings (Berman 1a/1b) say so in a sentence.
  Display titles are "<speaker>, interviewed by <interviewer>, part n";
  slugs are unchanged. **Search covers what is said**: names and titles, plus
  each passage's partial transcript, synopsis and keywords from
  `public/ohms-search.json` (written by `ohms:index`, fetched on the first
  keystroke so it never weighs on the bundle; `src/lib/passage-search.ts`).
  Matching ignores case and diacritics, and each hit links to its moment.
- **Interview page**: metadata with the download link, the strip at the
  recording's own length, the framed viewer (labelled "Indexed audio" or
  "Indexed video", with a skeleton until the frame loads), and the citation
  filled in (`citationFor`). No transcript section until an export has one.
  A passage link changes only the `#segment` hash: the framed page seeks on
  `hashchange` without reloading, so `OhmsViewer` shows its skeleton only when
  the page itself changes. Re-showing it on a hash change left it over a
  working player, because no `load` event follows a hash-only change.
- **Biography**: the h1 states a fact; no drop cap. A portrait from the
  McMorris footage, his two names side by side, and the double record, which
  lives only here. Three buttons read it as "What his colleagues saw", "Both
  sides" or "What was also true" (owner, December 2026): choosing a side adds
  a sentence or two (`seenMore` / `alsoMore` in `bio.ts`) under each of that
  side's entries, and "Both sides" keeps the short lines. Nothing is hidden or
  animated. Every added line rests on a source in the bibliography and names
  its author where it is one account. Under the spine, indexed passages from
  the recordings for each side (`sidePassages`), resolved against the index.
- **Bibliography**: built to hold hundreds of sources. A chart
  (`components/PublicationChart.tsx`) shows his life as a rule with the
  double-record years marked and each source as a square stacked over its
  year; then search, decade, kind and language filters, and the register
  grouped by decade ("Date not recorded" last).
- **About the project**: the three partners as three equal tiles
  (`Partners.tsx`, owner's choice), with no description of each one's role.
- **Privacy** and **Terms of use** (`content/legal.ts`) are drafts that state
  only what the code does; they carry `TODO: institutional review`.

Dates are printed from the ISO string (`recordedOn` in `interviews.ts`), never
through `new Date(iso)`, which shifts a day for readers west of UTC.

### Homepage

In order: the video hero, the two records side by side (Testimony / The
written record), "Citing a recording", and a one-line credit for the three
partners. The homepage is about the interviews and the bibliography (owner,
December 2026): the double record lives on the biography page only. Exhibits
are not on the homepage while they are unpublished. Keep the text below the
video short: no intro paragraphs over the two records.

- **The two records are the doorways** (owner, December 2026). The footage fills
  the whole first screen; directly below it, the first thing a scroll reaches,
  both panels open on a solid pine button to their full page ("Listen to the
  interviews", "Read the bibliography"). No buttons over the footage itself,
  and no separate doorway band.
- **The first screen over the footage is little else** (owner, 2026-11-17): the
  name, "Hai Trung, 1927–2006", one line on who he was, a one-line credit for
  the footage, and the pause control.
- **Hero footage** is a silent 26-second loop cut from McMorris part 2 (the only
  filmed interviews; the source is 704×528, so it is shown greyscale under a
  light pine-deep tint and a neutral ink gradient rather than at full colour —
  the green is a trace, not a wash). Re-cut with ffmpeg from the media
  URL in `interviews.ts`; keep it muted, a few MB at most, with a poster frame.
- The loop is started from script, not `autoPlay`, so `prefers-reduced-motion`
  gets the poster. The pause button is required (WCAG 2.2.2) — do not remove it.
- **Homepage entries are short** (owner, December 2026): the voice's name, then
  a few words (`voiceNotes[name].short`); a book's title, then author, year and
  `short`. The longer `subject` line belongs on the Interviews page. `voices` groups
  recordings: Ẩn's own by interviewer, everyone else by name; Ẩn's own come
  first, each group alphabetical by surname. `voiceNotes` also holds each
  voice's `relation` and an optional `start` (the first indexed passage in
  which Ẩn comes up), so an entry opens on him rather than on the narrator's
  childhood. Relations are facts about real people, drawn from the
  OHMS indexes where they say it; keep them sourced.

---

## OHMS — how interviews are displayed

Interviews are published through the **real OHMS Viewer 4.0**
(`uklibraries/ohms-viewer`, branch `viewer_4.0`), **baked to static HTML at build
time**. This is the non-obvious part of the repo:

The OHMS Viewer is a PHP app, but it only needs PHP **once** — to turn an XML export
into an HTML page. Everything after that is client-side jQuery. So
`scripts/ohms/build-viewer.mjs` runs the real viewer locally against each
`public/ohms/interview*.xml` and writes rendered pages to
`public/ohms-viewer/<id>.html` with a copy of the viewer's CSS/JS. **The committed
output is plain static files — no PHP at runtime, no viewer to host anywhere.**

`InterviewDetail` iframes the baked page via `OhmsViewer` (path derived from the
record's `ohmsXml`). Re-run `npm run ohms:build` whenever the XML changes.

**The index outside the viewer.** Pages that list recordings want the indexed
segments without fetching and parsing XML at render time, so
`scripts/ohms/build-index.mjs` bakes them into `src/content/ohms-index.ts` —
generated and committed, like the viewer pages, and regenerated by
`npm run ohms:index` (which `ohms:build` also runs). Read it through
`src/lib/ohms-highlights.ts`, never directly: that module filters the
administrative segments ("Introduction", "Technical Difficulties", "Outro and
Goodbyes") that are honest index entries and wrong as a description of an
interview. Segment titles are English-only — `title_alt` is empty in every
current export — so render them `lang="en"` and keep the surrounding labels
bilingual rather than machine-translating archival index terms.

**Segment deep links.** `segmentHref(slug, seconds)` builds
`/interviews/<slug>#segment<seconds>`; `InterviewDetail` passes the hash through
to the framed page, and `scripts/ohms/segment-link-shim.js` (injected into every
baked page alongside the search shim) reads it and clicks the viewer's own
`a.indexJumpLink` to seek. The viewer advertises those `#segment<sec>` links
itself, under "Direct segment link", but upstream they are resolved by
viewer.php — which a baked page no longer has. The shim seeks without starting
playback, and absorbs the one expected `NotAllowedError` from the viewer's own
`play()` call when the frame has had no click yet. `ohms-highlights.test.ts` asserts the markup it drives still exists in
the committed pages, so a re-bake that changes the viewer's index markup fails
the test rather than breaking the links silently.

The viewer's one runtime server call is its keyword-search AJAX
(`viewer.php?action=index|search`). `scripts/ohms/search-shim.js` reproduces those
two endpoints in the browser from the already-rendered DOM, returning the identical
JSON shape, and is injected into every baked page automatically.

**Two ways to display an interview**, one line each in `interviews.ts`:
1. `ohmsXml: "/ohms/<file>.xml"` — the baked static viewer above. Default.
2. `ohmsUrl: "https://…"` — a hosted viewer or Aviary embed. Wins if both are set.

A third path, `OhmsNativePlayer` (`src/components/OhmsNativePlayer.tsx` +
`src/lib/ohms.ts`), parses OHMS XML in the browser with `DOMParser` and renders the
synchronized experience in the site's own design. It is kept as a fallback and is
covered by unit tests in `src/lib/ohms.test.ts`.

### OHMS XML schema gotchas (documented in `src/lib/ohms.ts`)
- `<date>` carries its value in an **attribute**, not as text.
- `<point><time>` is **integer seconds**, and the first segment is not necessarily 0.
- `<sync>` is `"<interval-minutes>:|line(word)|…"` with **1-based** line numbers. An
  empty `<sync>` means the transcript shows but won't follow the audio.
- Full sync needs `<media_url>` to be an https direct media file.

### Known data caveats (in the exports, not the site)
- **Berman 1a/1b media is missing** (checked December 2026): both
  `1237au4106a.wav` and `1237au4106b.wav` return 404 from the media server, so
  those two pages show a player that cannot load. Restore the files (or point
  `audio` and the export's `<media_url>` at their new location) and re-bake.
- **Index-only.** No `<transcript>` and no `<sync>` in any current export, so the
  player shows a browsable, searchable index rather than a transcript that follows
  the audio. Re-export if transcripts are added; the player picks them up.
- `interview42211` (Morrow part 4) is dated `2026-12-30`, a future date, out of
  sequence with parts 1–3 (Oct–Dec 2025). Probably should be `2025-12-30`. The
  site prints the export's date as is; fix it in the export.
- `duration` is `00:00:00` in interview36980, 36981, 36982 and 42707. Those four
  durations in `interviews.ts` were read from the media files' own headers instead
  (MP3 frame/Xing headers, MP4 `mvhd`) — a method verified against the Morrow
  records, where it reproduces the OHMS values exactly. Swanson is the one
  disagreement: OHMS says `01:52:46`, the media runs `01:58:41`; OHMS's value is
  kept pending a check of which cut is current.
- McMorris parts 1–2 carry `2005?`, rendered as "2005 (date uncertain)".
- Summaries are auto-derived from indexed segment titles and the Vietnamese copy is
  machine-drafted. **Both need curation before launch.**
- Both exhibits are unpublished (`published: false` in `exhibits.ts`). The
  Exhibits page lists their working titles marked "In preparation", and an
  exhibit page shows only its title and status, never the draft body, whose facts
  are unchecked. They are not on the homepage. Keep that honest until each one
  is verified and its `published` flag is flipped.

### Blank-iframe failure modes
- **http media or http viewer** on an https site → blocked as mixed content.
- **Media unreachable or expired** → index shows, nothing plays.
- If a host ever injects `X-Frame-Options`, framing needs
  `Content-Security-Policy: frame-ancestors` naming the site origin instead.

Live OHMS state and history: `docs/OHMS_STATUS.md`.

---

## The bibliography: Zotero to the site

Sources are catalogued in the project's Zotero group library (it is private,
so the Zotero web API answers 403 without a key). To publish changes, export
the library from Zotero desktop as **Zotero RDF with notes**, then run
`npm run bib:import -- "/path/to/library.rdf"`. That writes
`src/content/sources.generated.ts`, which is committed. **The export itself is
never committed**: its notes hold internal research memos.

From each record the importer publishes the catalogue fields, and from the
project's note only the sections headed Full Citation, Summary and Context.
Keywords (people, institutions, places) feed search only. Any heading saying
"not published" or "not for publication", and "Sources cited by author", is
dropped with everything under it. Check `sources.generated.ts` for none of
that text after every import.

Where a record has no Summary, the entry shows the catalogue abstract and
labels it as the catalogue's (`summaryFrom: "abstract"`), or says nothing is
written yet (`"none"`). Where it has no Full Citation, one is built from its
fields and marked as built. Summaries are written in English; until a
Vietnamese version exists (`viPending`), Vietnamese readers get the English,
marked as such. The two books written up first (Berman, Bass) are kept by hand
in `bibliography.ts`, with their Vietnamese, and replace their Zotero records.

---

## Repo map

```
src/
  content/        bilingual copy: site.ts, bio.ts, project.ts, exhibits.ts, interviews.ts,
                  bibliography.ts, passages.ts (strip data), legal.ts (privacy, terms)
                  ohms-index.ts and sources.generated.ts are GENERATED, do not hand-edit
  contexts/       LanguageContext.tsx — Lang, Bilingual, t()
  components/     Layout, LanguageToggle, Partners, PassageStrip, PublicationChart, LegalPage,
                  OhmsViewer (iframe), OhmsNativePlayer, ui/ (input, textarea, button)
  pages/          Index, AboutPxa, AboutProject, Interviews, InterviewDetail,
                  Exhibits, ExhibitDetail, Bibliography, BibliographyEntry, Contact,
                  Privacy, Terms, NotFound (every page but Index is lazy-loaded)
  lib/ohms.ts     OHMS XML parser (+ ohms.test.ts)
  lib/ohms-highlights.ts  reading the baked index (+ ohms-highlights.test.ts)
  lib/passage-search.ts   searching what is said in each passage (+ test)
  test/fixtures/ohms/     upstream OHMS sample XML, test-only, not deployed
  index.css       design tokens + utility classes
  assets/         partner logos
public/
  media/          hero loop + poster, cut from the McMorris interview video
  ohms/           OHMS XML exports (source of truth for interviews)
  ohms-search.json  passage text for search, GENERATED by ohms:index
  ohms-viewer/    baked static viewer pages — generated, committed
scripts/ohms/     build-viewer.mjs, build-index.mjs, search-shim.js,
                  segment-link-shim.js, embed.css (the shim and the skin are
                  copied into public/ohms-viewer/; keep the copies in step)
scripts/zotero/   import-bibliography.mjs (Zotero RDF to sources.generated.ts)
design-system/    standalone component/token preview pages
docs/OHMS_STATUS.md
```

---

## Working agreements

- **Git is the repo owner's job.** Do not run `git add`, `git commit`, `git reset`,
  or create branches. Leave work as unstaged changes and report the file list.
- For visual or UI work, use the `frontend-design` skill.
- `design-system/` is synced with a claude.ai Design System project. Sync one
  component at a time rather than replacing wholesale.
