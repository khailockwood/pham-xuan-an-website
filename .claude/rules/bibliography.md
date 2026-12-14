---
paths:
  - "scripts/zotero/**"
  - "src/content/bibliography.ts"
  - "src/pages/Bibliography*"
---

# The Zotero pipeline

Sources come from the project's private Zotero group library through
`npm run bib:import` (the `bib-import` skill has the routine). A test fails if
an unpublished note section reaches the output, and `*.rdf` exports are
git-ignored.

When changing the importer, keep to this policy:

- Publish catalogue fields and, from the project's note, only the Full
  Citation, Summary and Context sections. Keywords feed search only. Drop
  anything under a heading marked not for publication, and "Sources cited by
  author".
- With no Summary, show the catalogue abstract labelled as such
  (`summaryFrom: "abstract"`), or say nothing is written yet (`"none"`). With no
  Full Citation, build one from the fields and mark it as built.
- Summaries are English. Until a Vietnamese one exists (`viPending`), Vietnamese
  readers get the English, marked as such. Never machine-translate them here.
- Berman and Bass are curated by hand in `bibliography.ts`, with Vietnamese, and
  replace their Zotero records.
