/**
 * The Zotero import must publish only Full Citation, Summary and Context.
 * Internal memos sit under these headings in the export; none may reach the
 * generated file (.claude/rules/bibliography.md).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

const generated = readFileSync(join(__dirname, "../content/sources.generated.ts"), "utf8");

describe("sources.generated.ts", () => {
  it.each([/not (?:for )?publi(?:shed|cation)/i, /sources cited by author/i, /internal (?:memo|note)/i])(
    "contains no unpublished section (%s)",
    (re) => {
      expect(generated.match(re)?.[0] ?? null).toBeNull();
    },
  );
});
