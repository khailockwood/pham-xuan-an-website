---
paths:
  - "src/pages/**"
  - "src/components/**"
  - "src/content/**"
---

# Page specs

Each inner page takes its form from its content rather than sharing a
skeleton. **(owner)** marks the repo owner's decisions: do not reverse them.

## Homepage (owner)

About the interviews and the bibliography. Short text: no intro paragraphs
over the two records, no separate doorway band.

1. **Hero.** Footage fills the first screen, carrying only the name, "Hai
   Trung, 1927–2006", one line on who he was, a footage credit and the pause
   control. No buttons over it. Silent 26-second greyscale loop from McMorris
   part 2 (source 704×528) under a light pine-deep tint and an ink gradient.
   Re-cut with ffmpeg from the media URL in `interviews.ts`: muted, a few MB at
   most, with a poster. It starts from script, not `autoPlay`, so
   `prefers-reduced-motion` gets the poster. The pause button is required by
   WCAG 2.2.2.
2. **The two records**, directly below: Testimony and The written record as
   two recessed panels of **the same width**, so no account of Ẩn is ranked
   above another (`PRODUCT.md`, "Every viewpoint, no verdict"). Each opens on a
   solid pine button ("Listen to the interviews", "Read the bibliography").
   Entries are short: a voice's name and `voiceNotes[name].short`; a book's
   title, author, year and `short`.
3. **Citing a recording**, then a one-line credit for the three partners.

The double record and the exhibits are not on the homepage.

## Voices

`voices` and `voiceNotes` in `interviews.ts` group recordings: Ẩn's own by
interviewer, first, then everyone else by name, each group alphabetical by
surname. A voice has a `short` (homepage), a `subject` (Interviews page), a
`relation` (a sourced fact) and an optional `start`, the first passage where
Ẩn comes up.

## Interviews

Grouped by voice with each group's `relation`. Display titles read
"<speaker>, interviewed by <interviewer>, part n"; slugs are unchanged. Each
recording has a **passage list** (`PassageList.tsx`, owner, December 2026): its
index as a table of contents, timecode and archival title in recording order,
each linking to `segmentHref`. The first four show and a button opens the rest.
Every passage is set alike: no passage is marked as being about Ẩn (the
passage strip that did this was removed from this page). While a search is
active, a recording shows its matching passages instead. Unindexed recordings
say so in a sentence, and a voice with no indexed recording at all (Berman,
for now) is listed last on this page (owner). **Search covers what is said**: names, titles and each passage's
partial transcript, synopsis and keywords from `public/ohms-search.json`,
fetched on the first keystroke (`lib/passage-search.ts`). Matching ignores case
and diacritics; each hit links to its moment.

## Interview page

Metadata with the download link, the strip at the recording's own length, the
framed viewer ("Indexed audio" / "Indexed video", skeleton until the frame
loads) and the filled-in citation (`citationFor`). The transcript appears
inside the framed viewer, from the export's VTT; the page has no separate
transcript section.

## Biography (owner)

The h1 states a fact; no drop cap. A portrait from the McMorris footage, his
two names side by side, and the double record, which lives only here. Three
buttons ("What his colleagues saw", "Both sides", "What was also true") choose
a side; a side adds a sentence or two (`seenMore` / `alsoMore` in `bio.ts`)
under each entry, and "Both sides" keeps the short lines. Nothing hidden or
animated. Every added line rests on a source in the bibliography. Below,
indexed passages for each side (`sidePassages`).

## Bibliography

Built for hundreds of sources: search, decade, kind and language filters, then
the register grouped by decade ("Date not recorded" last). The publication
timeline chart was removed (owner, too small to read): do not bring it back.
`/bibliography/:slug` shows one source's full record.

## Exhibits

Not written yet. The page says "Coming soon" and nothing else, and old
`/exhibits/<slug>` links redirect to it. Don't bring back draft titles or text
(the old drafts are in git history): an exhibit goes up only once its facts
are checked against sources.

## Other pages

- **About the project:** the three partners as three equal tiles
  (`Partners.tsx`, owner), no description of each one's role.
- **Contact** opens the mail client (`mailto:`); no form backend.
- **Privacy and Terms** (`legal.ts`) are drafts stating only what the code
  does; they carry `TODO: institutional review`.
