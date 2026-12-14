/**
 * The baked viewer pages (public/ohms-viewer/) ship as plain files, and the
 * bake prunes viewer assets nothing loads. Check the result from the outside:
 * every local file a page or its stylesheets link to exists.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const DIR = join(__dirname, "../../public/ohms-viewer");
const pages = readdirSync(DIR).filter((f) => f.endsWith(".html"));
const local = (ref: string) => ref && !/^(?:[a-z]+:|\/\/|#)/i.test(ref);
const clean = (ref: string) => ref.split(/[?#]/)[0];

describe("baked OHMS viewer", () => {
  it("has a page per export", () => {
    const xml = readdirSync(join(DIR, "../ohms")).filter((f) => /^interview\d+\.xml$/.test(f));
    expect(pages.sort()).toEqual(xml.map((f) => f.replace(/\.xml$/, ".html")).sort());
  });

  it.each(pages)("%s links only to files that exist", (page) => {
    const html = readFileSync(join(DIR, page), "utf8");
    const missing = new Set<string>();
    const css: string[] = [];
    for (const [, ref] of html.matchAll(/\s(?:src|href)="([^"]*)"/g)) {
      if (!local(ref)) continue;
      const file = normalize(join(DIR, clean(ref)));
      if (!existsSync(file)) missing.add(clean(ref));
      else if (file.endsWith(".css")) css.push(file);
    }
    for (const sheet of css) {
      for (const [, ref] of readFileSync(sheet, "utf8").matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
        if (!local(ref) || ref.startsWith("/")) continue; // root-absolute /img/ui-*.png were already absent upstream
        const file = normalize(join(dirname(sheet), clean(ref)));
        if (!existsSync(file)) missing.add(`${sheet.slice(DIR.length + 1)} → ${clean(ref)}`);
      }
    }
    expect([...missing]).toEqual([]);
  });
});
