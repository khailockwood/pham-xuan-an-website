# The Pham Xuan An Project

A bilingual (English / Vietnamese) oral history archive about **Phạm Xuân Ẩn**
(1927–2006): Saigon correspondent for Reuters, the New York Herald Tribune and
Time, and at the same time an intelligence officer for North Vietnam under the
name **Hai Trung**. His press colleagues learned of it only after the war.

Produced by the **Dartmouth Digital History Initiative (DDHI)** with the
**Vietnam Studies Center at Fulbright University Vietnam**. The archival partner
is **Texas Tech University's Vietnam Center & Sam Johnson Vietnam Archive**.
Product intent lives in `PRODUCT.md`, visual identity in `DESIGN.md`, live OHMS
state in `docs/OHMS_STATUS.md`.

> This is a public repository. Keep internal infrastructure, hostnames, account
> identifiers and individual staff names out of it.

## Contents

1. Working rules
2. Commands
3. How the site is built
4. Writing copy
5. Design system
6. Pages
7. Interviews: the OHMS pipeline
8. Bibliography: the Zotero pipeline
9. Open data issues

---

## 1. Working rules

- **Git is the owner's job.** Do not run `git add`, `git commit`, `git reset` or
  create branches. Leave changes unstaged and report the file list.
- **Done means** `npm run build` and `npm test` pass, and `npm run lint` shows
  0 errors (2 `react-refresh` warnings are expected).
- Use the `frontend-design` skill for visual or UI work, and check the VI toggle
  visually after any type change.
- The design system lives in the repo only: `src/index.css`,
  `tailwind.config.ts` and `DESIGN.md`. There is no external design tool to
  sync (the claude.ai Design System project was retired December 2026).
- Decisions marked **(owner)** below were made by the repo owner. Do not
  reverse them.

## 2. Commands

```bash
npm install        # npm only: no bun, no second lockfile. Node 20+
npm run dev        # http://localhost:8080
npm run build      # static output in dist/
npm run preview    # serve the production build
npm run lint
npm test           # vitest, single run
npm run ohms:build # re-bake the OHMS viewer pages (needs PHP 8 + git); also runs ohms:index
npm run ohms:index # regenerate src/content/ohms-index.ts and public/ohms-search.json (no PHP)
npm run bib:import -- "/path/to/library.rdf"  # regenerate the bibliography from Zotero
```

## 3. How the site is built

A **fully static React SPA**: Vite, React, TypeScript, Tailwind, shadcn/ui. No
backend, database or server code at runtime; it deploys as plain files to any
static host. The SPA routing configs (`vercel.json`, `netlify.toml`,
`public/_redirects`) must stay, or deep links 404. Every page but the homepage
is lazy-loaded.

Content that looks dynamic is baked at build time and committed (sections 7
and 8). **Generated files, never hand-edit:** `src/content/ohms-index.ts`,
`src/content/sources.generated.ts`, `public/ohms-search.json`,
`public/ohms-viewer/`.

```
src/
  content/        all copy (section 4) plus passages.ts (strip data)
  contexts/       LanguageContext.tsx: Lang, Bilingual, t()
  components/     Layout, LanguageToggle, Partners, PassageStrip, LegalPage,
                  Emphasis, OhmsViewer (iframe), OhmsNativePlayer, ui/
  pages/          one file per route
  lib/            ohms.ts (XML parser), ohms-highlights.ts (reads the baked
                  index), passage-search.ts; each with a test
  test/fixtures/  upstream OHMS sample XML, test-only
  index.css       design tokens and utility classes
public/
  media/          hero loop and poster
  ohms/           OHMS XML exports: the source of truth for interviews
  ohms-viewer/    baked viewer pages (generated)
scripts/ohms/     build-viewer.mjs, build-index.mjs, search-shim.js,
                  segment-link-shim.js, embed.css
scripts/zotero/   import-bibliography.mjs
```

## 4. Writing copy

**Every user-facing string is bilingual**: `Bilingual = { en, vi }`, rendered
with `t()`. Never hardcode English. If a Vietnamese translation is uncertain,
supply one anyway and mark it `// TODO: verify VI`.

```ts
t({ en: "Listen to the interviews", vi: "Nghe các cuộc phỏng vấn" })
```

Copy lives in `src/content/`, not in components: `site.ts` (nav, shared UI),
`bio.ts` (biography and the double record), `project.ts` (mission, citation,
collection), `interviews.ts`, `bibliography.ts`, `exhibits.ts`, `legal.ts`.

House style for words:
- **No em dashes** in user-facing strings; rewrite the sentence. En dashes in
  ranges (1927–2006) stay.
- **Headings state a fact**, not an aphorism.
- **Don't over-explain** (owner). No instructions on how to use the page and no
  captions explaining what a visible element means. Keep a note only when it
  carries a fact the reader needs: provenance, a privacy statement, a gap.
- No phrasing about reading one record "against" another.
- Facts as separate elements, never joined with middle dots (`A · B · C`).
- **Dates print from the ISO string** (`recordedOn` in `interviews.ts`), never
  through `new Date(iso)`, which shifts a day for readers west of UTC.
- Statements about real people (relations, the double record) rest on a source
  and name the author where it is one person's account.

## 5. Design system

Tokens are HSL custom properties in `src/index.css`, mapped to Tailwind in
`tailwind.config.ts`. The baked OHMS skin (`scripts/ohms/embed.css`) repeats
the hexes and must be kept in step.

| token       | hex       | role                                          |
|-------------|-----------|-----------------------------------------------|
| `paper`     | `#F7F9F8` | page ground: cool off-white, faint pine cast  |
| `paper-2`   | `#ECF0EE` | recessed bands, panels, skeletons             |
| `ink`       | `#151918` | primary text, 16.8:1 on paper                 |
| `ink-soft`  | `#2E3834` | secondary prose, 11.5:1                       |
| `ink-muted` | `#585F5D` | metadata, captions, 6.2:1 (5.7:1 on paper-2)  |
| `pine`      | `#00693E` | accent, links, primary buttons, 6.4:1         |
| `pine-deep` | `#06371F` | masthead, footer, scrim over footage          |
| `pine-pale` | `#BFE3CF` | type on pine-deep only, 9.6:1 there           |

Hairline `#D1D7D4`, control rule `#7A8580`.

**Colour rules (owner).** The ground is never pure white (retired December
2026) and never cream, tan or beige (retired October 2026). **No gold
anywhere** (retired December 2026). Green is spent on deliberate bands: the
masthead, the footer and the hero scrim. Primary actions are solid pine
buttons on light grounds; on dark grounds the accent is pine-pale.

**Contrast rules that are load-bearing; do not simplify them away:**
- `ink-muted` is its own colour because fading `ink-soft` with alpha landed at
  2.4–4.0:1 and failed AA.
- `border-border` (1.38:1) only separates records. A control boundary (input,
  button, chip) needs `border-strong` (3.6:1 on paper, 3.3:1 on paper-2), per
  WCAG 1.4.11.
- The focus ring has two layers because no single colour clears 3:1 on both
  paper and pine-deep: an ink outline for light grounds, a pine-pale halo for
  dark ones, inverted inside `.on-dark`.

**Type.** `Newsreader` (display serif), `IBM Plex Sans` (body and UI), `IBM
Plex Mono` (machine values only). Use only fonts with a full `vietnamese`
subset: Cutive Mono was dropped because it fell back mid-word inside "Phạm
Xuân Ẩn". Size ranks are roles: `micro label body lead sub head title
masthead`. Spacing ranks: `gutter` 28px, `stack` 44px (heading to content),
`section` / `section-lg` 80 / 88px.

Utility classes: `.mono-label` for timecodes and record IDs only, never for
labels a person reads; `.meta-label` is the metadata voice (sentence-case sans,
14px); `.prose-measure` sets running prose at about 70 characters (38rem sans, 40rem
serif).

**Avoid anything that reads as a template:** tracked-out all-caps eyebrows,
`WORD — fragment` constructions, gradient washes, identical cards in a uniform
grid, `hover:scale-*`, page-load animation, coloured accent stripes (no
`border-l-2` in any colour, no rule over the footer), and shadows other than
the scrolled masthead. The hero footage is the one moving thing.

**Lists of records are registers** (a finding aid: hairline-ruled rows, the
whole row a link), not card grids. No photographs on the voices until there is
one of every speaker; never someone else's face, and never Ẩn's face on
another voice's entry.

## 6. Pages

Each inner page takes its form from its content rather than sharing a
skeleton.

**Homepage (owner).** It is about the interviews and the bibliography. Keep
the text short: no intro paragraphs over the two records, no separate
doorway band.
1. **Hero.** The footage fills the first screen, carrying only the name, "Hai
   Trung, 1927–2006", one line on who he was, a footage credit and the pause
   control. No buttons over it. The footage is a silent 26-second greyscale
   loop from McMorris part 2 (source 704×528) under a light pine-deep tint and
   an ink gradient. Re-cut it with ffmpeg from the media URL in
   `interviews.ts`: muted, a few MB at most, with a poster. It starts from
   script, not `autoPlay`, so `prefers-reduced-motion` gets the poster. The
   pause button is required by WCAG 2.2.2.
2. **The two records**, directly below: Testimony and The written record as
   two recessed panels of **the same width**, so no account of Ẩn is ranked
   above another (`PRODUCT.md`, "Every viewpoint, no verdict"). Each opens on a solid pine button ("Listen to the
   interviews", "Read the bibliography"). Entries are short: a voice's name and
   `voiceNotes[name].short`; a book's title, author, year and `short`.
3. **Citing a recording**, then a one-line credit for the three partners.

The double record and the exhibits are not on the homepage.

**Voices** (`voices` and `voiceNotes` in `interviews.ts`) group recordings: Ẩn's
own by interviewer, first, then everyone else by name, each group alphabetical
by surname. A voice has a `short` (homepage), a `subject` (Interviews page), a
`relation` (a sourced fact, from the OHMS index where it says so) and an
optional `start`, the first passage where Ẩn comes up, so an entry opens on
him rather than on the narrator's childhood.

**Interviews.** Grouped by voice with each group's `relation`. Display titles
read "<speaker>, interviewed by <interviewer>, part n"; slugs are unchanged.
Each recording has a **passage strip** (`PassageStrip.tsx`): the recording on
one shared time scale (`SHARED_SCALE`, the longest indexed recording rounded up
to the hour), split into its passages, each linking to `segmentHref`. Filled
pine marks every non-administrative passage of Ẩn's own recordings, and in
other voices the passages whose title names him (`/\bAn\b|Ẩn/`). Hover or
focus names the passage and timecode in the line below. Unindexed recordings
(Berman 1a/1b) say so in a sentence. **Search covers what
is said**: names and titles plus each passage's partial transcript, synopsis
and keywords from `public/ohms-search.json`, fetched on the first keystroke so
it stays out of the bundle (`lib/passage-search.ts`). Matching ignores case and
diacritics; each hit links to its moment.

**Interview page.** Metadata with the download link, the strip at the
recording's own length, the framed viewer ("Indexed audio" or "Indexed
video", with a skeleton until the frame loads) and the filled-in citation
(`citationFor`). No transcript section until an export has one.

**Biography (owner).** The h1 states a fact; no drop cap. A portrait from the
McMorris footage, his two names side by side, and the double record, which
lives only here. Three buttons ("What his colleagues saw", "Both sides", "What
was also true") choose a side; a side adds a sentence or two (`seenMore` /
`alsoMore` in `bio.ts`) under each of its entries, and "Both sides" keeps the
short lines. Nothing is hidden or animated. Every added line rests on a source
in the bibliography. Below, indexed passages for each
side (`sidePassages`), resolved against the index.

**Bibliography.** Built to hold hundreds of sources: search, decade, kind and
language filters, then the register grouped by decade ("Date not recorded"
last). The publication timeline chart was removed (owner, too small to read);
do not bring it back.

**Exhibits.** Both are unpublished (`published: false`). The Exhibits page
lists their working titles as "In preparation", and an exhibit page shows only
title and status, never the draft body, whose facts are unchecked. Flip the
flag only once an exhibit is verified.

**About the project.** The three partners as three equal tiles (`Partners.tsx`,
owner), with no description of each one's role.

**Bibliography entry** (`/bibliography/:slug`): one source's full record.

**Contact** opens the reader's mail client (`mailto:`); there is no form
backend.

**Privacy and Terms** (`legal.ts`) are drafts that state only what the code
does; they carry `TODO: institutional review`.

## 7. Interviews: the OHMS pipeline

Interviews are shown in the **real OHMS Viewer 4.0** (`uklibraries/ohms-viewer`,
branch `viewer_4.0`), **baked to static HTML**. The viewer is a PHP app, but it
only needs PHP once, to turn an XML export into a page; everything after is
client-side jQuery. `scripts/ohms/build-viewer.mjs` runs it locally on each
`public/ohms/interview*.xml` and writes `public/ohms-viewer/<id>.html` with the
viewer's CSS and JS. **Re-run `npm run ohms:build` whenever an XML changes.**

**Two shims replace the viewer's server**, injected into every baked page. The
build copies them and `embed.css` into `public/ohms-viewer/` (as `ohms-*`); keep the copies
in step with `scripts/ohms/`.

- `search-shim.js` answers the viewer's keyword search
  (`viewer.php?action=index|search`) in the browser from the rendered page,
  returning the same JSON.
- `segment-link-shim.js` resolves `#segment<seconds>` links, which upstream
  `viewer.php` would handle, by clicking the viewer's own `a.indexJumpLink`. It
  seeks without starting playback and absorbs the one expected
  `NotAllowedError` from the viewer's `play()` before the frame has had a
  click. `ohms-highlights.test.ts` checks that markup still exists, so a
  re-bake that changes it fails the test instead of silently breaking links.

**Deep links.** `segmentHref(slug, seconds)` builds
`/interviews/<slug>#segment<seconds>`, and `InterviewDetail` passes the hash to
the frame. A passage link changes only the hash; the framed page seeks on
`hashchange` without reloading, so `OhmsViewer` shows its skeleton only when
the page itself changes (no `load` event follows a hash-only change, so
re-showing it would leave it over a working player).

**The index outside the viewer.** `build-index.mjs` bakes the segments into
`src/content/ohms-index.ts` so listing pages never parse XML at runtime. Read
it only through `lib/ohms-highlights.ts`, which filters administrative segments
("Introduction", "Technical Difficulties", "Outro and Goodbyes"). Segment
titles are English-only (`title_alt` is empty in every export): render them
`lang="en"` and keep the labels around them bilingual, never machine-translate
archival index terms.

**Ways to display an interview**, set per record in `interviews.ts`:
`ohmsXml: "/ohms/<file>.xml"` (the baked viewer, default) or
`ohmsUrl: "https://…"` (a hosted viewer or Aviary embed; wins if both are set).
`OhmsNativePlayer` with `lib/ohms.ts` parses XML in the browser and renders in
the site's own design; it is kept, tested, as a fallback.

**OHMS XML gotchas** (also commented in `lib/ohms.ts`): `<date>` keeps its
value in an attribute; `<point><time>` is integer seconds and need not start
at 0; `<sync>` is `"<interval-minutes>:|line(word)|…"` with 1-based lines, and
full sync needs an https direct media file in `<media_url>`.

**Blank iframe?** http media or an http viewer on an https site is blocked as
mixed content; unreachable media shows the index with nothing playing; a host
adding `X-Frame-Options` needs `Content-Security-Policy: frame-ancestors`
naming the site origin instead.

## 8. Bibliography: the Zotero pipeline

Sources live in the project's private Zotero group library (the web API
returns 403 without a key). To publish: export from Zotero desktop as **Zotero
RDF with notes**, then run `npm run bib:import -- "/path/to/library.rdf"`,
which writes `src/content/sources.generated.ts`. **Never commit the export**:
its notes hold internal research memos.

The importer publishes catalogue fields and, from the project's note, only the
sections headed Full Citation, Summary and Context. Keywords feed search only.
Any heading saying "not published" or "not for publication", and "Sources
cited by author", is dropped with everything under it. **After every import,
check `sources.generated.ts` for none of that text.**

A record with no Summary shows the catalogue abstract labelled as such
(`summaryFrom: "abstract"`) or says nothing is written yet (`"none"`). A record
with no Full Citation gets one built from its fields and marked as built.
Summaries are English; until a Vietnamese version exists (`viPending`),
Vietnamese readers get the English, marked as such. Berman and Bass are kept by
hand in `bibliography.ts`, with their Vietnamese, and replace their Zotero
records.

## 9. Open data issues

These are in the exports or the media, not the code.

- **Berman 1a/1b media is missing**: `1237au4106a.wav` and `1237au4106b.wav`
  return 404 (checked December 2026). Restore the files, or point `audio` and
  the export's `<media_url>` at the new location, and re-bake.
- **Index only.** No export has a `<transcript>` or `<sync>`, so the viewer
  shows a searchable index, not a following transcript. Re-export when
  transcripts exist; the viewer picks them up.
- **Durations.** `duration` is `00:00:00` in interview36980, 36981, 36982 and
  42707; their values in `interviews.ts` were read from the media headers (MP3
  Xing, MP4 `mvhd`), a method that reproduces the Morrow OHMS values exactly.
  Swanson disagrees: OHMS says `01:52:46`, the media runs `01:58:41`. The OHMS
  value is kept until someone checks which cut is current.
- McMorris parts 1–2 are dated `2005?`, shown as "2005 (date uncertain)".
- **Before launch:** interview summaries were drafted from segment titles and
  their Vietnamese is machine-drafted. Both need curation.
