/**
 * The palette's load-bearing numbers (DESIGN.md, "Colors"):
 * the contrast ratios the rules rely on, and the baked OHMS skin
 * (scripts/ohms/embed.css) repeating the same hexes as src/index.css.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(__dirname, "../..");
const css = readFileSync(join(ROOT, "src/index.css"), "utf8");
const embed = readFileSync(join(ROOT, "scripts/ohms/embed.css"), "utf8");

type RGB = [number, number, number];

function hsl(name: string): RGB {
  const m = css.match(new RegExp(`--${name}:\\s*([\\d.]+)\\s+([\\d.]+)%\\s+([\\d.]+)%`));
  if (!m) throw new Error(`--${name} not found in index.css`);
  const [h, s, l] = [Number(m[1]), Number(m[2]) / 100, Number(m[3]) / 100];
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
}

function hex(v: string): RGB {
  return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)) as RGB;
}

function luminance([r, g, b]: RGB) {
  const c = (x: number) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
}

function contrast(a: RGB, b: RGB) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const paper = "paper";
const paper2 = "paper-2";
const pineDeep = "pine-deep";

describe("palette contrast", () => {
  it.each([
    ["ink", paper, 4.5],
    ["ink-soft", paper, 4.5],
    ["ink-muted", paper, 4.5],
    ["ink-muted", paper2, 4.5],
    ["pine", paper, 4.5],
    ["pine", paper2, 4.5],
    ["pine-pale", pineDeep, 4.5],
    // WCAG 1.4.11: a control boundary needs 3:1.
    ["rule-strong", paper, 3],
    ["rule-strong", paper2, 3],
  ] as const)("%s on %s clears %s:1", (token, ground, min) => {
    expect(contrast(hsl(token), hsl(ground))).toBeGreaterThanOrEqual(min);
  });

  it("keeps the hairline below control strength (it only separates records)", () => {
    expect(contrast(hsl("border"), hsl(paper))).toBeLessThan(3);
  });
});

describe("baked OHMS skin", () => {
  const names = ["paper", "paper-2", "ink", "ink-soft", "ink-muted", "pine", "pine-deep", "pine-pale"];
  it.each(names)("embed.css --pxa-%s matches index.css", (name) => {
    const m = embed.match(new RegExp(`--pxa-${name}:\\s*(#[0-9a-fA-F]{6})`));
    expect(m, `--pxa-${name} missing from embed.css`).toBeTruthy();
    const a = hex(m![1]);
    const b = hsl(name);
    // index.css stores rounded HSL (pine is 157 100% 21% for #00693E), so a
    // few units per channel is rounding; more than that is drift.
    a.forEach((ch, i) => expect(Math.abs(ch - b[i])).toBeLessThanOrEqual(4));
  });
});
