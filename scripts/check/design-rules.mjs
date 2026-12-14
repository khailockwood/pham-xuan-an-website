#!/usr/bin/env node
/**
 * The house design and copy rules that have a yes/no answer (the judgment
 * calls live in .claude/rules/).
 * Used by src/test/design-rules.test.ts over the whole tree, and by the
 * PostToolUse hook on each file Claude edits:
 *
 *   node scripts/check/design-rules.mjs <file> [<file> …]
 *
 * Exits 1 and prints one line per violation. Comments are stripped before
 * matching, so a comment may name a retired pattern to explain why it is gone.
 */
import { readFileSync } from "node:fs";
import { relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

/** Generated or vendored: never checked (and never hand-edited). */
export const SKIP = [
  /^src\/content\/ohms-index\.ts$/,
  /^src\/content\/sources\.generated\.ts$/,
  /^src\/components\/ui\//,
  /\.test\.tsx?$/,
  /^src\/test\//,
];

const UI = /^src\/(pages|components)\/.+\.tsx$/;
const CODE = /^(?:src\/.+\.(?:tsx?|css)|scripts\/ohms\/embed\.css)$/;
const COPY = /^src\/(content|pages|components)\/.+\.tsx?$/;

/**
 * Each rule: which files, what to match, and the reason (printed on failure).
 * `allow` lists files where an owner-sanctioned exception lives.
 */
export const RULES = [
  {
    id: "accent-stripe",
    files: CODE,
    re: /\bborder-[lr]-(?:[2-9]|\[)/,
    why: "No coloured accent stripes (border-l-2 and up). Hairline separators only.",
  },
  {
    id: "hover-scale",
    files: CODE,
    re: /\bhover:scale-/,
    why: "No hover:scale-*; it reads as a template.",
  },
  {
    id: "pure-white-ground",
    files: CODE,
    re: /\bbg-white\b|background(?:-color)?:\s*#fff(?:fff)?\b/i,
    why: "The ground is never pure white (retired December 2026). Use bg-paper.",
  },
  {
    id: "gold",
    files: CODE,
    // #B0852B and #C9A23F are the site's own retired golds (DESIGN.md, "Retired").
    re: /\bgold\b|#(?:b0852b|c9a23f|d4af37|c9a227|b8860b|daa520|ffd700)\b/i,
    why: "No gold anywhere (retired December 2026).",
  },
  {
    id: "shadow",
    files: CODE,
    re: /\bshadow-(?!none\b)/,
    allow: [/^src\/components\/Layout\.tsx$/],
    why: "No shadows except the scrolled masthead (Layout.tsx).",
  },
  {
    id: "gradient",
    files: CODE,
    re: /\bbg-gradient-|linear-gradient\(/,
    allow: [/^src\/pages\/Index\.tsx$/],
    why: "No gradient washes. The hero scrim on the homepage is the one exception.",
  },
  {
    id: "animation",
    files: UI,
    re: /\banimate-(?!none\b)/,
    why: "No page-load or decorative animation. The hero footage is the one moving thing.",
  },
  {
    id: "tracked-caps",
    files: CODE,
    re: /\btracking-(?:wider|widest)\b/,
    why: "No tracked-out all-caps eyebrows.",
  },
  {
    id: "em-dash",
    files: COPY,
    re: /—/,
    why: "No em dashes in user-facing strings; rewrite the sentence (en dashes in ranges are fine).",
  },
  {
    id: "middle-dot",
    files: COPY,
    re: /\s·\s/,
    why: "Facts are separate elements, never joined with middle dots.",
  },
  {
    id: "date-parse",
    files: /^src\/.+\.tsx?$/,
    re: /\bnew Date\(\s*[^)\s]/,
    why: "Print dates from the ISO string; new Date(iso) shifts a day west of UTC.",
  },
  {
    id: "hardcoded-text",
    files: UI,
    re: />\s*[A-Za-z][A-Za-z ,.'’]{2,}\s*</,
    why: "Never hardcode English in JSX. Put the string in src/content/ as { en, vi } and render it with t().",
  },
];

/** Remove comments, keeping line numbers (URLs like https:// survive). */
export function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/(^|[\s;{}(),])\/\/.*$/gm, "$1");
}

/** @returns {{ file: string, line: number, id: string, why: string, text: string }[]} */
export function checkSource(file, src) {
  const rel = file.split(sep).join("/");
  if (SKIP.some((re) => re.test(rel))) return [];
  const lines = stripComments(src).split("\n");
  const raw = src.split("\n");
  const out = [];
  for (const rule of RULES) {
    if (!rule.files.test(rel)) continue;
    if (rule.allow?.some((re) => re.test(rel))) continue;
    lines.forEach((l, i) => {
      if (rule.re.test(l)) {
        out.push({ file: rel, line: i + 1, id: rule.id, why: rule.why, text: raw[i].trim() });
      }
    });
  }
  return out;
}

const isCli = import.meta.url.startsWith("file:") && process.argv[1] === fileURLToPath(import.meta.url);

if (isCli) {
  const ROOT = fileURLToPath(new URL("../..", import.meta.url));
  const hits = process.argv.slice(2).flatMap((f) => {
    const rel = relative(ROOT, f);
    if (rel.startsWith("..")) return [];
    try {
      return checkSource(rel, readFileSync(f, "utf8"));
    } catch {
      return [];
    }
  });
  for (const h of hits) console.error(`${h.file}:${h.line} [${h.id}] ${h.why}\n    ${h.text}`);
  process.exit(hits.length ? 1 : 0);
}
