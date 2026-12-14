/**
 * Repository invariants with a yes/no answer: one package manager, SPA routing
 * on every host, no Zotero export in the tree.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(__dirname, "../..");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");

describe("package manager", () => {
  it("is npm only: one lockfile", () => {
    expect(existsSync(join(ROOT, "package-lock.json"))).toBe(true);
    for (const other of ["bun.lockb", "bun.lock", "yarn.lock", "pnpm-lock.yaml"]) {
      expect(existsSync(join(ROOT, other)), other).toBe(false);
    }
  });
});

describe("SPA routing", () => {
  // Without these, deep links such as /interviews/<slug> 404 on the host.
  it("rewrites every path to index.html on Vercel", () => {
    const rewrites = JSON.parse(read("vercel.json")).rewrites ?? [];
    expect(rewrites).toContainEqual({ source: "/(.*)", destination: "/index.html" });
  });

  it("rewrites every path to index.html on Netlify and similar hosts", () => {
    expect(read("public/_redirects")).toMatch(/^\/\*\s+\/index\.html\s+200\b/m);
  });
});

describe("Zotero exports", () => {
  // The export's notes hold internal research memos.
  it("are not in the tree", () => {
    const found: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        if (name === "node_modules" || name === ".git" || name === "dist") continue;
        const p = join(dir, name);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.rdf$/i.test(name)) found.push(p);
      }
    };
    walk(ROOT);
    expect(found).toEqual([]);
  });
});
