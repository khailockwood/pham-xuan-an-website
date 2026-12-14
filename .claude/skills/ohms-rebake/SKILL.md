---
name: ohms-rebake
description: Use when an OHMS XML export in public/ohms/ is added or changed, when media URLs move, or when the baked viewer pages or the OHMS shims need regenerating.
---

# Re-bake the OHMS viewer

1. Put the export in `public/ohms/` as `interview<id>.xml`. If it's a new
   recording, add its record to `src/content/interviews.ts` with
   `ohmsXml: "/ohms/interview<id>.xml"`.
2. If the export's `<duration>` is `00:00:00`, read the length from the media
   header and note the method in `docs/OHMS_STATUS.md`.
3. Run `npm run ohms:build`. It needs PHP 8 and git, and it regenerates
   `public/ohms-viewer/`, `src/content/ohms-index.ts` and
   `public/ohms-search.json`. If only the index changed (no PHP available),
   run `npm run ohms:index`.
4. If `ohms-highlights.test.ts` fails, the upstream viewer's markup changed.
   Adapt `scripts/ohms/segment-link-shim.js` (and its copy in
   `public/ohms-viewer/`) to the new markup; don't relax the test.
5. Run `npm run media:check`. If a file is missing, set `mediaMissing: true`
   on its record; if a flagged file is back, clear the flag.
6. Open the interview page. Confirm the frame loads, a passage link seeks
   without reloading, and keyword search returns hits.
7. Update `docs/OHMS_STATUS.md` with what changed: transcripts, sync, media.
