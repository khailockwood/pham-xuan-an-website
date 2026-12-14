# The Pham Xuan An Project

A bilingual (English / Vietnamese) oral history archive about **Phạm Xuân Ẩn**
(1927–2006): Saigon correspondent for Reuters, the New York Herald Tribune and
Time, and at the same time an intelligence officer for North Vietnam under the
name **Hai Trung**. His press colleagues learned of it only after the war.

Produced by the **Dartmouth Digital History Initiative (DDHI)** with the
**Vietnam Studies Center at Fulbright University Vietnam**. Archival partner:
**Texas Tech University's Vietnam Center & Sam Johnson Vietnam Archive**.

> This is a public repository. Keep internal infrastructure, hostnames, account
> identifiers and individual staff names out of it.

## Where things live

| for | read |
|---|---|
| product intent, "every viewpoint, no verdict" | `PRODUCT.md` |
| design system: tokens, type, components | `DESIGN.md` |
| interview pipeline state and data caveats | `docs/OHMS_STATUS.md` |
| design, copy, page, OHMS and Zotero judgment | `.claude/rules/*.md` (load with matching files) |
| repeated procedures | skills `ui-change`, `ohms-rebake`, `bib-import` |
| everything with a yes/no answer | hooks in `.claude/settings.json`, checks in `scripts/check/`, tests in `src/test/` |

## How the site is built

A **fully static React SPA**: Vite, React, TypeScript, Tailwind, shadcn/ui. No
backend at runtime; it deploys as plain files. The SPA routing configs
(`vercel.json`, `netlify.toml`, `public/_redirects`) must stay, or deep links
404. Every page but the homepage is lazy-loaded.

Anything that looks dynamic is baked at build time and committed: the OHMS
viewer pages and index from `public/ohms/*.xml`, the bibliography from Zotero.
Generated files are regenerated, never edited.

```
src/content/     all copy, as { en, vi }      src/lib/      parsers and search, each tested
src/pages/       one file per route           src/test/     rule, token and content tests
src/components/  shared UI                    scripts/      ohms/, zotero/, check/
```

## Commands

```bash
npm install        # npm only, Node 20+
npm run dev        # http://localhost:8080
npm run typecheck && npm test && npm run lint && npm run build   # what "done" means
npm run ohms:build # re-bake OHMS pages (PHP 8 + git); ohms:index for the index only
npm run bib:import -- "/path/to/library.rdf"
npm run media:check # is every recording's media file still on its host? (network)
```

## Working rules

- **One branch and one PR per change.** Branch from `origin/main`, commit,
  push with `--set-upstream`, open the PR, merge it with a merge commit, then
  start the next change from the updated `main`. Summarize what a push contains
  before running it: every push and merge waits for the owner's approval.
- **Done** is checked for you: the Stop hook runs typecheck, tests, lint and
  build whenever the tree changed.
- When a check fails, fix the work, not the check. Only the owner loosens a
  rule or adds an exception.
- Decisions marked **(owner)** in the rule files are the repo owner's. Do not
  reverse them.
- **Every viewpoint, no verdict.** No account of Ẩn is ranked above another,
  in layout or in wording.
