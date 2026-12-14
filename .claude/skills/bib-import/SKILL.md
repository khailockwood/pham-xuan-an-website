---
name: bib-import
description: Use when the bibliography needs refreshing from Zotero, or when the user hands over a Zotero RDF export.
---

# Import the bibliography from Zotero

1. The owner exports the group library from Zotero desktop as **Zotero RDF with
   notes**. Keep the file outside the repo (`*.rdf` is git-ignored anyway). Its
   notes hold internal research memos.
2. Run `npm run bib:import -- "/path/to/library.rdf"`. It writes
   `src/content/sources.generated.ts`.
3. Run `npm test`. `bibliography-publication.test.ts` fails if any unpublished
   note section got through. If it does, fix the importer's heading filter in
   `scripts/zotero/import-bibliography.mjs`, never the generated file.
4. Read the diff of `sources.generated.ts` once by eye. The test catches
   headings, but not a memo pasted under a published heading.
5. If a hand-curated source (Berman, Bass) now has a Zotero twin, confirm the
   curated record still replaces it.
6. Report how many sources were added, changed and removed.
