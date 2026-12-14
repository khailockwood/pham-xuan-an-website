# The Pham Xuan An Project

A bilingual (English / Vietnamese) digital humanities archive of oral history
interviews with and about Pham Xuan An, produced by the Dartmouth Digital
History Initiative (DDHI) in collaboration with the Vietnam Studies Center at
Fulbright University Vietnam.

This is the website's source code: a static single-page app built with Vite,
React, TypeScript, and Tailwind CSS. It deploys as plain static files to any
static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages). Oral history
interviews are presented through the OHMS viewer, embedded per interview via
iframe.

## Prerequisites

- Node.js 20 or newer (https://nodejs.org)
- npm (ships with Node)

## Run it locally

```bash
npm install        # install dependencies (first time only)
npm run dev        # start the dev server
```

Then open the URL it prints (default http://localhost:8080). The page
hot-reloads as you edit.

## Other commands

```bash
npm run build      # production build into dist/
npm run preview    # serve the production build locally to check it
npm run typecheck  # TypeScript, no emit
npm run lint       # run eslint
npm test           # run the test suite once
npm run ohms:build # re-bake the OHMS viewer pages (needs PHP 8 + git)
npm run bib:import -- "/path/to/library.rdf"   # regenerate the bibliography from Zotero
```

The tests include the site's design and copy rules (`scripts/check/`), so a
change that breaks the design system fails `npm test`.

## Deploying

The site is static, so deployment is "build, then serve the dist/ folder."
Config for the two easiest hosts is already included.

### Vercel
1. Push this repo to GitHub.
2. In Vercel, "Add New Project" and import the repo.
3. Framework preset: Vite. Build command `npm run build`, output dir `dist`.
   (`vercel.json` already handles client-side routing.)
4. Deploy. Every push to the main branch redeploys automatically.

`vercel.json` carries the catch-all rewrite, so deep links like
`/interviews/:slug` resolve to the app instead of 404ing, plus cache headers for
the baked OHMS viewer assets.

### Netlify and similar hosts
`netlify.toml` sets the build, and `public/_redirects` carries the same
catch-all rewrite.

## Project structure

```
src/
  content/         All site copy as { en, vi }, separated from components.
                   ohms-index.ts and sources.generated.ts are generated.
  contexts/        LanguageContext.tsx: the bilingual engine; t() picks a language.
  components/      Layout, language toggle, passage strip, OHMS viewer frame.
  pages/           One file per route.
  lib/             OHMS index helpers and passage search, each with a test.
  test/            Design, copy, palette and repository tests.
  assets/          Logos and images.
public/
  ohms/            OHMS XML exports: the source of truth for interviews.
  ohms-viewer/     Baked viewer pages (generated).
scripts/
  ohms/            Bakes the viewer and the index.
  zotero/          Imports the bibliography.
  check/           The design and copy rules as a checker.
```

## Editing content

Almost all text lives in `src/content/*`. Each piece of copy is an object with
English and Vietnamese:

```ts
summary: {
  en: "Pham Xuan An discusses his life and career.",
  vi: "Phạm Xuân Ẩn thảo luận về cuộc đời và sự nghiệp của ông.",
}
```

Add both languages for every field. The language toggle in the header switches
the whole site between them.

## Interviews and the OHMS viewer

Each interview is rendered with the OHMS (Oral History Metadata Synchronizer)
viewer. The viewer is a PHP application, but it only needs PHP once — to turn an
OHMS XML export into an HTML page — so `npm run ohms:build` renders each export
ahead of time into `public/ohms-viewer/`, and the site ships those as plain static
files. Nothing needs a server at runtime.

Interview records live in `src/content/interviews.ts`. To add one, put its OHMS
XML in `public/ohms/`, set `ohmsXml` on the record, and re-run `npm run ohms:build`.
See `docs/OHMS_STATUS.md` for the details.

