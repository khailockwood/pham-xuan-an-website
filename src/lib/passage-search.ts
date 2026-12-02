/* Search over what is said in each indexed passage.
 *
 * The OHMS exports carry no full transcripts yet, but every indexed passage has
 * a partial transcript, a synopsis and keywords. `npm run ohms:index` writes
 * those to `public/ohms-search.json`, which is fetched the first time a reader
 * searches, so the text never weighs on the JS bundle.
 *
 * Matching ignores case and diacritics, so "ngo dinh diem" finds "Ngô Đình
 * Diệm". Normalising one character at a time keeps the folded text the same
 * length as the original, which lets a match found in the folded text be
 * highlighted at the same offsets in the original. */

export type PassageText = {
  /** start, integer seconds */
  t: number;
  /** index title */
  h: string;
  /** partial transcript */
  p: string;
  /** synopsis */
  s: string;
  /** keywords */
  k: string;
};

export type SearchIndex = Record<string, PassageText[]>;

let pending: Promise<SearchIndex> | null = null;

/** Fetch the passage text once per page load. */
export const loadSearchIndex = (): Promise<SearchIndex> => {
  if (!pending) {
    pending = fetch("/ohms-search.json")
      .then((r) => {
        if (!r.ok) throw new Error(`ohms-search.json: ${r.status}`);
        return r.json() as Promise<SearchIndex>;
      })
      .catch((e) => {
        pending = null; // let a later search try again
        throw e;
      });
  }
  return pending;
};

/** Case- and diacritic-folded copy of `s`, the same length as `s`. */
export const fold = (s: string) =>
  Array.from(s, (c) => {
    const lower = c.toLowerCase();
    if (lower === "đ") return "d";
    const base = lower.normalize("NFD").replace(/\p{M}/gu, "");
    return base.length === 1 ? base : lower.length === 1 ? lower : "?";
  }).join("");

/** The query as folded words. */
export const queryWords = (q: string) => fold(q).split(/\s+/).filter(Boolean);

export type Snippet = { before: string; match: string; after: string; field: "p" | "s" | "k" | "h" };
export type PassageHit = { time: number; title: string; snippet?: Snippet };

const FIELDS = ["p", "s", "k", "h"] as const;
const CONTEXT = 90;

/** A short excerpt around the first occurrence of `word` in `text`. */
const snippetOf = (text: string, word: string, field: Snippet["field"]): Snippet | undefined => {
  const at = fold(text).indexOf(word);
  if (at < 0) return undefined;
  let start = Math.max(0, at - CONTEXT);
  let end = Math.min(text.length, at + word.length + CONTEXT);
  // start and end on word boundaries
  if (start > 0) start = text.indexOf(" ", start) + 1 || start;
  if (end < text.length) end = text.lastIndexOf(" ", end) > at + word.length ? text.lastIndexOf(" ", end) : end;
  return {
    before: (start > 0 ? "… " : "") + text.slice(start, at),
    match: text.slice(at, at + word.length),
    after: text.slice(at + word.length, end) + (end < text.length ? " …" : ""),
    field,
  };
};

/** Passages in which every query word appears somewhere. */
export const matchPassages = (passages: PassageText[], words: string[]): PassageHit[] => {
  if (words.length === 0) return [];
  return passages
    .filter((p) => {
      const all = fold(`${p.h} ${p.p} ${p.s} ${p.k}`);
      return words.every((w) => all.includes(w));
    })
    .map((p) => {
      // show the first word in the first field it occurs in, transcript first
      let snippet: Snippet | undefined;
      for (const f of FIELDS) {
        snippet = snippetOf(p[f], words[0], f);
        if (snippet) break;
      }
      return { time: p.t, title: p.h, snippet };
    });
};
