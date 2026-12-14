---
paths:
  - "src/content/**"
  - "src/pages/**"
  - "src/components/**"
---

# Copy judgment

The mechanical rules (both languages present, no English hardcoded in JSX, no
em dashes, no middle-dot joins, no `new Date(iso)`) are checked on every edit.
These are the calls a checker can't make.

- Copy lives in `src/content/`, by page: `site.ts` (nav, shared UI), `bio.ts`,
  `project.ts`, `interviews.ts`, `bibliography.ts`, `exhibits.ts`, `legal.ts`.
- When a Vietnamese translation is uncertain, supply one anyway and mark it
  `// TODO: verify VI`. Don't leave it empty.
- **Headings state a fact**, not an aphorism.
- **Don't over-explain (owner).** No instructions on how to use the page, no
  captions explaining a visible element. Keep a note only when it carries a
  fact the reader needs: provenance, a privacy statement, a gap.
- Don't write about reading one record "against" another.
- Statements about real people (relations, the double record) rest on a source
  and name the author when they are one person's account.
- OHMS segment titles are English archival terms. Render them `lang="en"` and
  never machine-translate them; the labels around them stay bilingual.
