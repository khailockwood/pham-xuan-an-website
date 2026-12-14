---
paths:
  - "scripts/ohms/**"
  - "public/ohms/**"
  - "src/lib/ohms*"
  - "src/components/Ohms*"
  - "src/components/PassageStrip.tsx"
  - "src/pages/Interview*"
  - "src/content/interviews.ts"
---

# The OHMS pipeline

Interviews are shown in the **real OHMS Viewer 4.0** (`uklibraries/ohms-viewer`,
branch `viewer_4.0`), **baked to static HTML**. PHP is needed only to bake:
`scripts/ohms/build-viewer.mjs` runs the viewer on each
`public/ohms/interview*.xml` and writes `public/ohms-viewer/<id>.html`.
**Re-run `npm run ohms:build` whenever an XML changes** (the `ohms-rebake`
skill has the routine). Live state: `docs/OHMS_STATUS.md`.

## Two shims replace the viewer's server

Injected into every baked page; the build copies them and `embed.css` into
`public/ohms-viewer/` as `ohms-*`. Keep the copies in step with `scripts/ohms/`.

- `search-shim.js` answers `viewer.php?action=index|search` in the browser from
  the rendered page, returning the same JSON.
- `segment-link-shim.js` resolves `#segment<seconds>` by clicking the viewer's
  own `a.indexJumpLink`. It seeks without starting playback and absorbs the one
  expected `NotAllowedError` from `play()` before the frame has had a click.
  If a re-bake changes that markup, `ohms-highlights.test.ts` fails: adapt the
  shim, don't silence the test.

## Deep links

`segmentHref(slug, seconds)` builds `/interviews/<slug>#segment<seconds>`;
`InterviewDetail` passes the hash to the frame. A passage link changes only
the hash; the framed page seeks on `hashchange` without reloading, so
`OhmsViewer` shows its skeleton only when the page itself changes (no `load`
event follows a hash-only change).

## The index outside the viewer

`build-index.mjs` bakes segments into `src/content/ohms-index.ts` and
`public/ohms-search.json`. Read the
index only through `lib/ohms-highlights.ts`, which filters administrative
segments ("Introduction", "Technical Difficulties", "Outro and Goodbyes").

## Display modes, per record in `interviews.ts`

`ohmsXml: "/ohms/<file>.xml"` (baked viewer, default) or `ohmsUrl: "https://…"`
(hosted viewer or Aviary embed; wins if both are set).

## XML gotchas

`<date>` keeps its value in an attribute; `<point><time>` is integer seconds
and need not start at 0; `<sync>` is `"<interval-minutes>:|line(word)|…"` with
1-based lines, and full sync needs an https direct media file in `<media_url>`.

## Blank iframe?

http media or an http viewer on an https site is blocked as mixed content;
unreachable media shows the index with nothing playing; a host adding
`X-Frame-Options` needs `Content-Security-Policy: frame-ancestors` naming the
site origin instead.
