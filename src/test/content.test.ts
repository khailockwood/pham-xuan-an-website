/**
 * Every Bilingual in the hand-written copy has both languages. A missing `vi`
 * silently renders English (or nothing) for Vietnamese readers.
 */
import * as site from "@/content/site";
import * as bio from "@/content/bio";
import * as project from "@/content/project";
import * as interviews from "@/content/interviews";
import * as bibliography from "@/content/bibliography";
import * as exhibits from "@/content/exhibits";
import * as legal from "@/content/legal";

const modules = { site, bio, project, interviews, bibliography, exhibits, legal };

let checked = 0;

function collect(v: unknown, path: string, out: string[], seen = new Set<unknown>()) {
  if (!v || typeof v !== "object" || seen.has(v)) return;
  seen.add(v);
  const o = v as Record<string, unknown>;
  if ("en" in o && "vi" in o && typeof o.en === "string") {
    checked++;
    if (!o.en.trim()) out.push(`${path}.en`);
    if (typeof o.vi !== "string" || !o.vi.trim()) out.push(`${path}.vi`);
    return;
  }
  for (const [k, child] of Object.entries(o)) collect(child, `${path}.${k}`, out, seen);
}

describe("bilingual copy", () => {
  it("has non-empty en and vi everywhere", () => {
    const missing: string[] = [];
    for (const [name, mod] of Object.entries(modules)) {
      // Zotero records carry English-only summaries by design (viPending).
      const own = name === "bibliography" ? { ...mod, sources: [] } : mod;
      collect(own, name, missing);
    }
    expect(missing).toEqual([]);
    expect(checked).toBeGreaterThan(100);
  });
});
