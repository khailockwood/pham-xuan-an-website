---
paths:
  - "src/components/**"
  - "src/pages/**"
  - "src/index.css"
  - "tailwind.config.ts"
  - "scripts/ohms/embed.css"
  - "DESIGN.md"
---

# Design judgment

`DESIGN.md` is the design system: tokens, type scale, components. The banned
patterns (gold, white ground, stripes, shadows, gradients, scale, animation,
tracked caps) and the contrast floors are enforced by
`scripts/check/design-rules.mjs` and `src/test/tokens.test.ts`; they are not
repeated here. A failing check is the rule speaking: fix the design, do not
loosen the checker. Only the owner widens an exception.

(owner) marks the repo owner's decisions: do not reverse them.

## What the site should feel like

An archive's finding aid, not a product page. Quiet paper, ink, and green spent
only where it means something: the masthead, the footer, the hero scrim, and
solid pine on the primary action (pine-pale on dark grounds).

- The ground leans cool green, never warm: no cream, tan or beige (owner).
- **Lists of records are registers**: hairline-ruled rows with the whole row as
  the link. Do not use cards in a uniform grid.
- Don't build headings as `WORD — fragment`, and don't put a rule over the
  footer.
- Give each inner page a form that fits its content. Don't share one skeleton.
- Use a control's border weight for controls and a hairline only between
  records.
- No photographs on the voices until there is one of every speaker. Never use
  someone else's face, and never Ẩn's face on another voice's entry.

## Type

Use `.mono-label` only for machine values (timecodes, record IDs), never for
labels a person reads. Labels use `.meta-label`. Running prose sits in
`.prose-measure`. Pick size and spacing from the named ranks, not arbitrary
values. A new font needs a full `vietnamese` subset, or it falls back mid-word
in "Phạm Xuân Ẩn".

## Vietnamese is half the design

Vietnamese strings run longer and stack diacritics. After any visual change,
look at the page in VI as well as EN. The `ui-change` skill has the routine.
