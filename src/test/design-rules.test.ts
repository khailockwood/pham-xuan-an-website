/**
 * The house design and copy rules (scripts/check/design-rules.mjs) over every
 * source file. The same checker runs on each file Claude edits, via the
 * PostToolUse hook in .claude/settings.json.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { checkSource, RULES, stripComments } from "../../scripts/check/design-rules.mjs";

const ROOT = join(__dirname, "../..");

function walk(dir: string): string[] {
  // Dot-directories are skipped: hooks.test.ts writes a throwaway probe into one.
  return readdirSync(dir).filter((name) => !name.startsWith(".")).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|css)$/.test(name) ? [p] : [];
  });
}

describe("design and copy rules", () => {
  it("hold across src/", () => {
    const files = [...walk(join(ROOT, "src")), join(ROOT, "scripts/ohms/embed.css")];
    const hits = files.flatMap((f) => {
      const rel = relative(ROOT, f);
      return checkSource(rel, readFileSync(f, "utf8"));
    });
    expect(hits.map((h) => `${h.file}:${h.line} [${h.id}] ${h.text}`)).toEqual([]);
  });

  it("catch what they are meant to catch", () => {
    const bad: Record<string, [string, string]> = {
      "accent-stripe": ["src/pages/X.tsx", `<div className="border-l-2 border-pine" />`],
      "hover-scale": ["src/pages/X.tsx", `<a className="hover:scale-105" />`],
      "pure-white-ground": ["src/pages/X.tsx", `<div className="bg-white" />`],
      gold: ["scripts/ohms/embed.css", `.x { color: #B0852B; }`],
      shadow: ["src/pages/X.tsx", `<div className="shadow-md" />`],
      gradient: ["src/pages/X.tsx", `<div className="bg-gradient-to-b" />`],
      animation: ["src/pages/X.tsx", `<div className="animate-fade-in" />`],
      "tracked-caps": ["src/pages/X.tsx", `<p className="uppercase tracking-widest" />`],
      "em-dash": ["src/content/x.ts", `const a = { en: "One — two", vi: "" };`],
      "middle-dot": ["src/pages/X.tsx", `{a} · {b}`],
      "date-parse": ["src/pages/X.tsx", `new Date(iv.date)`],
      "hardcoded-text": ["src/pages/X.tsx", `<h2>Listen to the interviews</h2>`],
    };
    expect(Object.keys(bad).sort()).toEqual(RULES.map((r) => r.id).sort());
    for (const [id, [file, src]] of Object.entries(bad)) {
      expect(checkSource(file, src).map((h) => h.id), id).toContain(id);
    }
  });

  it("let comments, owner exceptions and machine values through", () => {
    expect(checkSource("src/index.css", "/* gold was retired */")).toEqual([]);
    expect(checkSource("src/components/Layout.tsx", `"shadow-[0_1px_0]"`)).toEqual([]);
    expect(checkSource("src/pages/Index.tsx", `"bg-gradient-to-t"`)).toEqual([]);
    expect(checkSource("src/pages/X.tsx", `© {new Date().getFullYear()}`)).toEqual([]);
    expect(checkSource("src/pages/X.tsx", `<a href="https://x.org">{t(x)}</a>`)).toEqual([]);
    expect(checkSource("src/content/ohms-index.ts", "—")).toEqual([]);
    expect(stripComments("a // b\nc")).toBe("a \nc");
  });
});
