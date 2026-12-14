---
name: ui-change
description: Use for any visual or front-end change on this site (a page, a component, a style, a token, layout, copy placement). The routine from brief to verified change, so every UI edit is done the same way.
---

# UI change

The hooks already lint and rule-check each file you edit, and gate the turn on
typecheck, tests, lint and build. This skill covers what they can't.

1. **Read the brief against the specs.** The rule files load when you open
   files under `src/pages/` or `src/components/`. Read `DESIGN.md` for the
   component you're touching. If the request conflicts with an (owner) decision,
   say so before building.
2. **Apply the `frontend-design` skill** for the design itself.
3. **Find the existing pattern first.** Reuse a token, utility class or
   component before making a new one: registers for lists, `.meta-label` for
   metadata, the named size and spacing ranks.
4. **Copy goes in `src/content/`** as `{ en, vi }`, never in the component.
5. **Check it rendered, in both languages.** With the dev server running
   (`npm run dev`, port 8080), load the page and switch the language toggle to
   VI. Look for overflow, wrapping and clipped diacritics. Check widths around
   375px and 1280px. Keyboard-tab through any new control and confirm the
   focus ring shows on both light and dark grounds.
6. **If a check fails, fix the design.** Never loosen
   `scripts/check/design-rules.mjs` or a test to get a change through; only the
   owner adds an exception.
7. **Report** the changed files, unstaged.
