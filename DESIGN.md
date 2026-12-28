---
name: The Pham Xuan An Project
description: A bilingual oral history archive, set like a university reading room.
colors:
  paper: "#F7F9F8"
  paper-2: "#ECF0EE"
  ink: "#151918"
  ink-soft: "#2E3834"
  ink-muted: "#585F5D"
  pine: "#00693E"
  pine-deep: "#06371F"
  pine-pale: "#BFE3CF"
  hairline: "#D1D7D4"
  rule-strong: "#7A8580"
  destructive: "#AD1F1F"
typography:
  masthead:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "5.125rem"
    fontWeight: 500
    lineHeight: 0.98
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "3rem"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.015em"
  head:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.14
    letterSpacing: "-0.01em"
  sub:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "1.6875rem"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-0.005em"
  lead:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
  micro:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.06em"
rounded:
  none: "0px"
  full: "9999px"
spacing:
  gutter: "28px"
  stack: "44px"
  section: "80px"
  section-lg: "88px"
  container-pad: "32px"
  container-max: "1400px"
components:
  button-pine:
    backgroundColor: "{colors.pine}"
    textColor: "{colors.paper}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "12px 24px"
  button-pine-hover:
    backgroundColor: "{colors.pine-deep}"
  chip-filter:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
  chip-filter-selected:
    backgroundColor: "{colors.pine}"
    textColor: "{colors.paper}"
  input-search:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "40px"
  register-row:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "24px 0"
  record-switch-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  masthead:
    backgroundColor: "{colors.pine-deep}"
    textColor: "{colors.paper}"
    height: "68px"
  language-toggle-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.micro}"
    rounded: "{rounded.none}"
    padding: "6px 10px"
---

# Design System: The Pham Xuan An Project

## Overview

**Creative North Star: "The Reading Room"**

The site is a university special-collections reading room: a quiet, cool off-white ground, institutional green bands, and records you request, study and cite. Nothing performs. The photographs and the one piece of moving footage carry the colour and the feeling, and everything around them is set as carefully and plainly as a catalogue entry. Density is that of a well-made scholarly page: generous section rhythm, prose held to a readable measure, and metadata that is exact without being loud.

Hierarchy comes from typography and placement rather than ornament. A serif (Newsreader) carries names, headings and deks; a humanist sans (IBM Plex Sans) carries prose and every interface label; a mono face appears only where a machine-typed value would. Green is spent in deliberate bands (the masthead, the footer, the scrim over footage), and solid pine marks the one action that matters on a light ground. There is no gold.

The earlier "archival paper" language (cream, tan and beige grounds, plus the duotone-portrait and redaction "dossier" devices) is **retired**. Those devices dramatised secrecy; the reading room presents sources. They should not come back.

The room is formal but not inert. What makes it intriguing is the material itself: a face in footage, the many voices laid side by side, a name with two identities. It is never colour, ornament or novelty. Restraint is what keeps it from reading as a template, and no voice is styled to look more authoritative than another.

**Key Characteristics:**
- A cool off-white ground (#F7F9F8) with a faint pine cast: never pure white, never warm.
- Green as bands, not sprinkles; solid pine for the main action; no gold anywhere.
- Registers (hairline-ruled rows, whole row a link) instead of card grids.
- Flat surfaces, square corners, colour-change interactions, no page-load motion.
- Every string bilingual; every face carries a full Vietnamese subset.

## Colors

A cool, near-monochrome ground of green-tinged off-whites and greys, framed by Dartmouth pine.

### Primary
- **Dartmouth Pine** (pine): links, the solid primary button, the selected filter chip, and the hover colour for row titles. The institutional voice in the body.
- **Reading-Room Green** (pine-deep): the masthead, the footer, and the scrim over the hero footage. The colour of the room's walls; used as bands, never as a tint behind body text.
- **Pale Green** (pine-pale): secondary type on a pine-deep band only, such as "Hai Trung, 1927–2006" in the hero, the footer's section labels, the active nav underline and the focus-ring halo on dark grounds. 9.6:1 on pine-deep; never on a light ground.

### Retired
- **Gold** (#B0852B, #C9A23F) was retired by the owner in December 2026. No gold fills, rules, text or halos anywhere, including the baked viewer skin.

### Neutral
- **Reading-Room Paper** (paper, #F7F9F8): the page ground, dominant everywhere. Cool and faintly green; pure #FFFFFF was retired in December 2026.
- **Recessed Grey** (paper-2, #ECF0EE): recessed bands and panels (the homepage's two records), loading skeletons, and the hover fill of an Exhibits row. 1.09:1 against paper, enough to read as a recess. A cool grey, never tan.
- **Ink** (ink): primary text and headings, 16.8:1 on paper.
- **Soft Ink** (ink-soft): secondary prose and deks, 11.5:1.
- **Muted Ink** (ink-muted): metadata, captions, back-links, the "In collaboration with" label. 6.2:1 on paper, 5.7:1 on paper-2.
- **Hairline** (hairline): the 1.38:1 rule between records in a register, and the neutral passages of a passage strip. Separation only.
- **Control Rule** (rule-strong): the 3.6:1 edge of real controls (inputs, filter chips), 3.3:1 on paper-2, per WCAG 1.4.11.

### Named Rules
**The Bands, Not Sprinkles Rule.** Pine-deep appears as whole bands (masthead, footer, footage scrim). It is not scattered through the body as backgrounds on small elements.

**The No Gold Rule.** Gold is retired. The main action on a light ground is a solid pine button; a link worth following is pine over a pine rule; on dark grounds the accent is pine-pale.

**The Third Rank Rule.** Muted text uses the solid ink-muted token, never ink-soft faded with alpha. Alpha-faded text landed between 2.4:1 and 4.0:1 and failed AA.

**The No Warm Ground Rule.** No cream, tan or beige anywhere. Retired in October 2026.

## Typography

**Display Font:** Newsreader (with Georgia, serif)
**Body Font:** IBM Plex Sans (with system-ui, sans-serif)
**Mono Font:** IBM Plex Mono (with ui-monospace), for machine values only

**Character:** A literary, slightly condensed news serif against a precise humanist sans from the same institutional register as a library catalogue. All three faces ship a full `vietnamese` subset, so stacked diacritics (ẩ, ữ, ọ) never fall back mid-word.

### Hierarchy
Rank names are roles, not sizes. Body ranks step by about 1.2 from a 17px base; display ranks step by 1.333 above it.

- **Masthead** (500, 82px, 0.98): the hero name at large widths, once per site. The one place the page raises its voice.
- **Title** (500, 48px, 1.05): page h1s and the hero name below `lg`.
- **Head** (500, 36px, 1.14): section h2s.
- **Sub** (500, 27px, 1.25): h3s and register-row titles.
- **Lead** (serif 400, 20px, 1.55): deks, standfirsts, interviewee names in a row, life dates.
- **Body** (sans 400, 17px, 1.65): running prose, held to about 70 characters (38rem; 40rem and 1.7 leading when set in the serif).
- **Label** (sans 400 or 500, 14px, 1.45): the metadata voice, nav, buttons and footer copy. Sentence case.
- **Micro** (mono 400, 13px, 0.06em tracking): timecodes, record identifiers and the EN/VI toggle. 13px is the floor.

### Named Rules
**The Machine Values Rule.** Mono is only for values a machine typed: timecodes, record IDs, language codes. Anything a person reads as prose (dates, durations, names, roles) is set in the sans metadata voice.

**The Stated Fact Rule.** Headings state a fact, not an aphorism. No tracked-out all-caps eyebrow labels above them.

**The Vietnamese Subset Rule.** A face without a full `vietnamese` subset is not eligible, however well it suits. After any type change, check the VI toggle visually.

## Layout

A centred container (max 1400px, 32px side padding) holds every section. Vertical rhythm comes from two section ranks: 80px, rising to 88px at `lg`. A heading block sits 44px (`stack`) above the content it introduces, and framed blocks pad their interiors by 28px (`gutter`). Everything smaller keeps Tailwind's 4px step.

Records are laid out as **registers**: a single column of full-width rows separated by hairlines, each row a multi-column grid at `md`, stacking to one column on phones. No thumbnails: there is not yet a photograph of every speaker. The Interviews register groups rows by voice and gives each recording its passage list (timecode and title, the first four shown) in place of a picture. The homepage's two records are the one deliberate exception: Testimony and The written record sit side by side as two recessed panels of the same width (stacked on phones), so neither pillar is placed above the other.

The masthead is sticky at 64px, rising to 68px at `md`. Primary navigation shows inline from `xl` (1280px) and collapses to a menu below it; the language toggle is always visible. The homepage hero is full-bleed and fills the first screen below the masthead (at least 30rem), with its type anchored to the bottom and nothing else on it but the footage credit and pause control.

## Elevation & Depth

The system is flat. Depth comes from tonal bands (paper against recessed grey against pine-deep) and hairline rules, not shadows. The single shadow in use appears on the sticky masthead once the page has scrolled, separating it from the content passing beneath. The one gradient is functional: a scrim over footage and photographs, so paper-white type over them keeps its contrast. On the hero footage it is a light pine-deep tint (35%) under a neutral ink gradient. The green is a trace, and the ink does the legibility work.

### Shadow Vocabulary
- **Masthead lift** (`box-shadow: 0 1px 0 hsl(var(--pine-deep)), 0 6px 20px -12px rgba(0,0,0,0.5)`): only on the scrolled masthead.

### Named Rules
**The Flat Room Rule.** Surfaces never lift. Interaction is shown by colour (a title turns pine, a short list row fills with recessed grey), never by shadow, translation or scale.

## Shapes

Document-like corners: everything is square (0px), from buttons, inputs and the language toggle to filter chips, passage strips, panels and register rows. (`--radius` is 2px, but the `rounded-sm` and `rounded-md` steps subtract 4px and 2px from it, so they render as 0px.) The only round form is the circular pause control over the hero footage, a media control and deliberately distinct. Borders are 1px: the hairline for separation, the control rule for an interactive edge. There is no rule above the footer. Photographs sit in a 4:3 frame with a hairline border, partly desaturated in registers and fully greyscale under a scrim.

## Components

Quiet and exact: sharp edges, hairline rules, colour shifts in place of motion, nothing raised.

### Buttons
- **Shape:** square corners (0px).
- **Solid (pine):** pine fill with paper text in the 17px sans at medium weight, 12px × 24px, darkening to pine-deep on hover. The primary action on a light ground, as on the homepage's two record panels.
- **Text link with rule:** pine text over a 1px pine bottom rule. The standard "go somewhere" link in the body. On dark grounds it becomes paper text over a 40%-paper rule that strengthens on hover.
- **Focus:** the global two-layer ring: a 2px ink outline offset 2px plus a 5px pine-pale halo. Inside `.on-dark` the outline inverts to paper. Do not replace it with a single colour.

### Chips
- **Style:** square-cornered, 1px control-rule border, paper fill, soft-ink label text, 8px × 12px padding.
- **State:** hover turns border and text pine. Selected fills pine with paper text. Used for the bibliography's decade, kind and language filters.

### Inputs / Fields
- **Style:** paper fill, 1px control-rule border, square corners, 40px tall, a muted-ink search glyph inset left.
- **Focus:** the global two-layer focus ring.

### Navigation
- **Masthead:** a solid pine-deep band. The site name sits left in the serif; nav links in the label rank are 70% paper, full paper on hover, and full paper with a pine-pale underline when active. A shadow appears only after scroll. Below `xl` it becomes a menu button and a full-width pine-deep drawer.
- **Language toggle:** a bordered pair of mono micro buttons (EN / VI). The active language is filled (paper with pine-deep text on dark grounds, ink with paper text on light) and announced with `aria-pressed`.
- **Footer:** a pine-deep band with no rule above it. Three columns (name, explore, cite this archive), section labels in pine-pale, the citation format printed in full, and links to Privacy and Terms of use in the bottom row.

### Register Row (signature)
The archive's finding-aid pattern. A full-width row ruled by hairlines, padded 24px top and bottom with no side inset, the whole row a single link. The register opens on a control-rule line. On hover the serif title turns pine; nothing fills or moves. (The short Exhibits list, inset 16–20px, also fills with recessed grey.) Metadata on the right is set in the sans metadata voice with tabular numerals, as label/value pairs rather than a middle-dot string.

### The Two Records (signature)
The homepage section under the hero. Testimony and The written record are two recessed-grey panels of the same width, each opening on a serif heading with one muted count line beside a solid pine button to its full page ("Listen to the interviews", "Read the bibliography"), then a list of entries ruled by faint hairlines. A testimony entry leads with the speaker's name in the lead serif, with one short line on the voice below in the metadata voice; a book entry leads with its title in italics, with author, year and a short line below. When there are more sources than fit, a final muted line counts the rest. On hover only the line turns pine; nothing fills, lifts or scales. No photographs until there is one of every speaker. The rule this serves: **no voice, and neither pillar, is styled to look more authoritative than another.**

### Passage Strip (signature)
One recording as a bar of its OHMS passages: a 1px control-rule baseline the length of the recording, the passages as square blocks separated by 2px of ground. Passages concerning Ẩn are pine, the rest hairline grey; hover or focus darkens a passage (pine-deep, or muted ink) and names it with its mono timecode in the line below, which otherwise states the count. Each passage is a link into the recording at that point. It appears only on an interview page, spanning the recording's own length; the Interviews page lists passages as text instead. A recording with no index gets a sentence, not an empty bar.

### Record Switch (signature)
The biography's choice of side: one bordered group of three label-rank buttons ("What his colleagues saw", "Both sides", "What was also true") divided by control-rule lines, square-cornered. The chosen side fills with ink and paper text; the others are soft ink, turning pine on hover. State is announced with `aria-pressed`. Choosing a side adds lines; it never hides or animates anything.

### Loading
Quiet skeletons in paper-2 blocks with no shimmer: the page fallback while a route's chunk loads, and the OHMS frame until it fires `load`. A `role="status"` line names what is loading for screen readers.

### Hero Footage
A silent, greyscale 26-second loop under a pine-deep scrim, started from script so `prefers-reduced-motion` gets the poster frame instead, with a circular pause control (WCAG 2.2.2). It is the only moving thing on the site.

## Do's and Don'ts

### Do:
- **Do** keep the ground a cool off-white (#F7F9F8) and recessed bands a cool grey (#ECF0EE).
- **Do** use the hairline for separating records and the control rule (3.6:1) for any interactive edge.
- **Do** build lists of records as registers, with the whole row as one link.
- **Do** pair metadata as label/value elements in the sans 14px metadata voice.
- **Do** show interaction as a colour change: a recessed-grey fill or a pine title.
- **Do** set every user-facing string bilingually and check the VI rendering after any type change.
- **Do** keep the hero footage muted, greyscale under a scrim, with its pause control and reduced-motion poster.

### Don't:
- **Don't** reintroduce cream, tan, beige or "archival paper" tones, or the duotone-portrait and redaction dossier devices.
- **Don't** use gold anywhere, or the hairline (1.38:1) as a control boundary.
- **Don't** fade ink with alpha to make muted text; use ink-muted.
- **Don't** put tracked-out all-caps eyebrows above headings, or use mono for human-readable labels.
- **Don't** join facts into one middle-dot string (`A · B · C`) or write `WORD — fragment` headings.
- **Don't** use identical cards in a uniform grid, `hover:scale-*`, shadows on hover, decorative gradients, coloured accent stripes, pure white, em dashes in copy, or page-load animations.
- **Don't** replace the two-layer focus ring with a single colour.
