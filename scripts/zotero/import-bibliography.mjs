/**
 * import-bibliography.mjs: turn the project's Zotero library into site content.
 *
 *   npm run bib:import -- "/path/to/Pham Xuan An Project.rdf"
 *
 * Input is a Zotero RDF export of the group library ("Export Library…",
 * format Zotero RDF, with notes). The export itself is NOT committed: its notes
 * include internal research memos. Output is `src/content/sources.generated.ts`,
 * which is generated and committed, like `ohms-index.ts`.
 *
 * What is published from each record, and only this:
 *   - the catalogue fields (type, title, authors, date, container, publisher,
 *     place, pages, URL), and the language from the collection it sits in;
 *   - from the project's note, the sections headed "Full Citation", "Summary"
 *     and "Context" (template headings or inline "Summary:" / "Context:");
 *   - the note's key people, institutions and places, for search only.
 * Notes headed "Notes (Not Published)" and "Sources cited by author" are never
 * read past their heading. A record with no Summary falls back to its Zotero
 * abstract, flagged so the page can label it as the catalogue's, not the
 * project's. A record with no Full Citation gets one built from its fields.
 *
 * Regex over the export, like scripts/ohms/build-index.mjs: Zotero writes a
 * flat, machine-generated RDF/XML whose top-level elements sit at four spaces
 * of indent, and a dependency would buy nothing.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const OUT = path.join(ROOT, "src", "content", "sources.generated.ts");

const log = (m) => process.stdout.write(`[bib:import] ${m}\n`);
const die = (m) => {
  process.stderr.write(`[bib:import] ${m}\n`);
  process.exit(1);
};

/* ---------- XML helpers ---------- */
const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
const tidy = (s) => decode(s).replace(/ /g, " ").replace(/[ \t]+/g, " ").trim();
const first = (block, tag) => {
  const m = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`).exec(block);
  return m ? tidy(m[1].replace(/<[^>]+>/g, "")) : "";
};
const all = (block, re) => [...block.matchAll(re)];

/** Zotero note HTML to plain text with paragraph breaks. */
const noteText = (html) =>
  decode(decode(html))
    .replace(/<\/(p|div|h\d|li)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/ /g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/* ---------- the note template ---------- */
const HEADS = [
  ["citation", /^full citation\b.*$/i],
  ["summary", /^summary\b[^:]*:?\s*/i],
  ["context", /^context\b[^:]*:?\s*/i],
  ["keywords", /^keywords\/tags\b.*$/i],
  // Internal memos, however the heading is typed: "Notes (Not Published)",
  // "Notes *Not Published*", "Not for publication", "Sources cited by author".
  ["private", /^(.*\bnot (?:published|for publication)\b.*|sources cited by author\b.*)$/i],
];
const PROMPTS = [
  /^brief summary of the major topics and arguments of the source\s*$/i,
  /^contextual information that will help a researcher understand the source.*$/i,
  /^major people, places, events, organizations, or topics discussed in the source\s*$/i,
  /^format type \(.*\)\s*$/i,
  /^original language\s*$/i,
];

/** Split one note into its template sections. Text after a private heading
 *  is dropped. A heading may carry its text inline ("Context: This is…"). */
function sections(note) {
  const out = {};
  let cur = null;
  for (const raw of note.split("\n")) {
    const line = raw.trim();
    const head = HEADS.find(([, re]) => re.test(line));
    if (head) {
      cur = head[0];
      const rest = line.replace(head[1], "").trim();
      out[cur] = out[cur] ?? [];
      if (rest && cur !== "citation" && cur !== "keywords" && cur !== "private") out[cur].push(rest);
      continue;
    }
    if (!cur || cur === "private") continue;
    if (PROMPTS.some((re) => re.test(line))) continue;
    out[cur].push(raw);
  }
  const join = (k) => (out[k] ? out[k].join("\n").replace(/\n{3,}/g, "\n\n").trim() : "");
  return { citation: join("citation"), summary: join("summary"), context: join("context"), keywords: join("keywords") };
}

/** Key people, institutions and places from the keywords section, for search. */
const searchTerms = (kw) =>
  kw
    .split("\n")
    .filter((l) => /^key (people|institutions|places|events|organizations)/i.test(l.trim()) === false)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

/* ---------- catalogue fields ---------- */
const KINDS = {
  book: { en: "Book", vi: "Sách" },
  bookSection: { en: "Book chapter", vi: "Chương sách" },
  journalArticle: { en: "Journal article", vi: "Bài tạp chí khoa học" },
  magazineArticle: { en: "Magazine article", vi: "Bài tạp chí" },
  newspaperArticle: { en: "Newspaper article", vi: "Bài báo" },
  webpage: { en: "Web page", vi: "Trang web" },
  blogPost: { en: "Blog post", vi: "Bài blog" },
  letter: { en: "Letter", vi: "Thư" },
  hearing: { en: "Congressional hearing", vi: "Phiên điều trần Quốc hội" },
  report: { en: "Report", vi: "Báo cáo" },
  thesis: { en: "Thesis", vi: "Luận văn" },
  film: { en: "Film", vi: "Phim" },
  interview: { en: "Interview", vi: "Phỏng vấn" },
};

const yearOf = (...texts) => {
  for (const t of texts) {
    const compact = /^(1[89]\d\d|20\d\d)\d{4}$/.exec((t || "").trim()); // "20060928"
    if (compact) return compact[1];
    const m = /\b(1[89]\d\d|20\d\d)\b/.exec(t || "");
    if (m) return m[1];
  }
  return "";
};

/** A display date from Zotero's free-form date field, as written. */
const dateOf = (d) => {
  if (!d) return "";
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(d) || /^(\d{4})(\d{2})(\d{2})$/.exec(d);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  return d.replace(/T.*$/, "");
};

/** Titles arrive with stray quotation marks from web scraping, and Vietnamese
 *  titles carry an English translation in square brackets. */
function splitTitle(raw) {
  let t = raw.replace(/\s+/g, " ").trim();
  let translation = "";
  const br = /^(.*?)\s*\[([^\]]+)\]\s*$/.exec(t);
  if (br) {
    t = br[1];
    translation = br[2].trim();
  }
  // drop quote marks that do not open or close a quoted phrase
  t = t.replace(/^["“”']+|["“”']+$/g, "");
  const opens = (t.match(/[“"]/g) || []).length;
  const closes = (t.match(/[”"]/g) || []).length;
  if (t.includes("“") && !t.includes("”")) t = t.replace(/“/g, "");
  if (t.includes("”") && !t.includes("“")) t = t.replace(/”/g, "");
  if (!t.includes("“") && (t.match(/"/g) || []).length % 2 === 1) t = t.replace(/"/g, "");
  void opens;
  void closes;
  return { title: t.trim(), translation };
}

const ascii = (s) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/* ---------- main ---------- */
async function main() {
  const file = process.argv[2];
  if (!file) die('usage: npm run bib:import -- "/path/to/library.rdf"');
  const rdf = await fs.readFile(file, "utf8");

  // top-level elements: four spaces of indent, opened and closed at that indent
  const tops = all(rdf, /\n {4}<((?:bib|z):[A-Za-z]+) rdf:about="([^"]+)">([\s\S]*?)\n {4}<\/\1>/g).map((m) => ({
    tag: m[1],
    about: m[2],
    body: m[3],
  }));
  const byAbout = new Map(tops.map((e) => [e.about, e]));

  const memos = new Map(
    tops.filter((e) => e.tag === "bib:Memo").map((e) => [e.about, noteText(/<rdf:value>([\s\S]*?)<\/rdf:value>/.exec(e.body)?.[1] ?? "")])
  );

  const collections = new Map();
  for (const c of tops.filter((e) => e.tag === "z:Collection")) {
    const name = first(c.body, "dc:title");
    for (const [, ref] of all(c.body, /<dcterms:hasPart rdf:resource="([^"]+)"\/>/g))
      collections.set(ref, [...(collections.get(ref) ?? []), name]);
  }

  const items = tops.filter((e) => {
    const type = first(e.body, "z:itemType");
    return type && type !== "attachment" && type !== "note";
  });

  const used = new Set();
  const out = [];
  let fromAbstract = 0;
  let built = 0;

  for (const e of items) {
    const b = e.body;
    const type = first(b, "z:itemType");

    // authors, in order; a website listed as an author is not one
    const people = [];
    for (const role of ["bib:authors", "bib:editors", "z:interviewers", "z:contributors"]) {
      const seq = new RegExp(`<${role}>([\\s\\S]*?)</${role}>`).exec(b)?.[1] ?? "";
      for (const [, p] of all(seq, /<foaf:Person>([\s\S]*?)<\/foaf:Person>/g)) {
        const family = first(p, "foaf:surname");
        const given = first(p, "foaf:givenName");
        // a website or a CMS account listed as an author is not one
        if (/\.(vn|com|org|net)$/i.test(family) || /^admin$/i.test(family)) continue;
        // "Surname, Given" typed into the single-field name
        const comma = !given && /^([^,]+),\s*(.+)$/.exec(family);
        people.push(comma ? { family: comma[1].trim(), given: comma[2].trim() } : { family, given });
      }
    }

    // container (journal, newspaper, website), inline or by reference
    let container = "";
    const part = /<dcterms:isPartOf(?: rdf:resource="([^"]+)")?\s*\/?>([\s\S]*?)(?:<\/dcterms:isPartOf>|$)/.exec(b);
    if (part) {
      container = first(part[2] ?? "", "dc:title");
      if (!container && part[1] && byAbout.has(part[1])) container = first(byAbout.get(part[1]).body, "dc:title");
    }
    const publisherBlock = /<dc:publisher>([\s\S]*?)<\/dc:publisher>/.exec(b)?.[1] ?? "";
    const publisher = first(publisherBlock, "foaf:name");
    const place = first(publisherBlock, "vcard:locality");
    const pages = first(b, "bib:pages");
    const url =
      /<dcterms:URI>\s*<rdf:value>([^<]+)<\/rdf:value>/.exec(b)?.[1]?.trim() ||
      (e.about.startsWith("http") ? e.about : "");
    const abstract = tidy(/<dcterms:abstract>([\s\S]*?)<\/dcterms:abstract>/.exec(b)?.[1] ?? "");
    const rawDate = first(b, "dc:date");

    // the project's notes
    const noteRefs = all(b, /<dcterms:isReferencedBy rdf:resource="([^"]+)"\/>/g).map((m) => m[1]);
    const sec = { citation: "", summary: "", context: "", keywords: "" };
    for (const ref of noteRefs) {
      const s = sections(memos.get(ref) ?? "");
      for (const k of Object.keys(sec)) if (s[k] && !sec[k]) sec[k] = s[k];
    }

    // the item's own title, not the journal's or website's inside isPartOf
    const own = b
      .replace(/<dcterms:isPartOf[\s\S]*?<\/dcterms:isPartOf>/g, "")
      .replace(/<dc:publisher>[\s\S]*?<\/dc:publisher>/g, "");
    const { title, translation } = splitTitle(first(own, "dc:title"));
    // a record whose "publication" field repeats its own title has none
    if (container && title.toLowerCase().startsWith(container.toLowerCase().slice(0, 20))) container = "";
    const cols = collections.get(e.about) ?? [];
    const lang = cols.some((c) => /vietnamese/i.test(c)) ? "vi" : "en";

    // author: catalogue names, else the name the citation opens with
    const name = (p) => (p.given ? (lang === "vi" ? `${p.family} ${p.given}` : `${p.given} ${p.family}`) : p.family);
    let author = people.map(name).join(people.length > 2 ? ", " : " and ");
    if (!author && sec.citation) author = /^([^."“]{3,60}?)\.\s+["“*]/.exec(sec.citation)?.[1]?.trim() ?? "";

    const year = yearOf(rawDate, sec.citation);

    // a citation built from the record when the note has none
    let citation = sec.citation.split("\n")[0].trim();
    let citationBuilt = false;
    if (!citation) {
      citationBuilt = true;
      built++;
      const who = people.length
        ? [people[0].given ? `${people[0].family}, ${people[0].given}` : people[0].family, ...people.slice(1).map(name)].join(
            people.length > 2 ? ", " : " and "
          ) + ". "
        : "";
      const tr = translation ? ` [${translation}]` : "";
      if (type === "book") {
        const pub = [place, publisher].filter(Boolean).join(": ");
        citation = `${who}*${title}*${tr}. ${[pub, year].filter(Boolean).join(", ")}.`;
      } else {
        const where = container ? ` *${container}*` : "";
        const when = rawDate ? `, ${dateOf(rawDate)}` : "";
        citation = `${who}"${title}."${tr}${where}${when}${pages ? `, ${pages}` : ""}.${url ? ` ${url}` : ""}`;
      }
      citation = citation.replace(/\.\./g, ".").replace(/\s+/g, " ").trim();
    }

    let summary = sec.summary;
    let summaryFrom = summary ? "project" : "none";
    if (!summary && abstract) {
      summary = abstract;
      summaryFrom = "abstract";
      fromAbstract++;
    }

    // slug: the lead author's family name, else the first word of the author
    // the citation gives, else the publication; then the title
    const lead = people[0]?.family || author.split(" ")[0] || container.replace(/^Báo\s+/i, "") || "source";
    let slug = ascii(`${lead.split(" ")[0]} ${title}`).split("-").slice(0, 8).join("-");
    while (used.has(slug)) slug += "-2";
    used.add(slug);

    out.push({
      slug,
      zotero: e.about,
      type,
      title,
      translation,
      author,
      year,
      date: dateOf(rawDate),
      container,
      publisher,
      place,
      pages,
      url,
      lang,
      citation,
      citationBuilt,
      summary,
      summaryFrom,
      context: sec.context,
      keywords: searchTerms(sec.keywords),
    });
  }

  out.sort((a, b) => (a.year || "9999").localeCompare(b.year || "9999") || a.title.localeCompare(b.title));

  const ts = (v) => JSON.stringify(v);
  const body = out
    .map(
      (s) => `  {
    slug: ${ts(s.slug)},
    zotero: ${ts(s.zotero)},
    kind: ${ts(KINDS[s.type] ?? { en: s.type, vi: s.type })},
    title: ${ts(s.title)},${s.translation ? `\n    translation: ${ts(s.translation)},` : ""}
    author: ${ts(s.author)},
    year: ${ts(s.year)},
    date: ${ts(s.date)},${s.container ? `\n    container: ${ts(s.container)},` : ""}${s.publisher ? `\n    publisher: ${ts(s.publisher)},` : ""}${s.place ? `\n    place: ${ts(s.place)},` : ""}${s.pages ? `\n    pages: ${ts(s.pages)},` : ""}${s.url ? `\n    url: ${ts(s.url)},` : ""}
    lang: ${ts(s.lang)},
    citation: ${ts(s.citation)},
    citationBuilt: ${s.citationBuilt},
    summary: ${ts(s.summary)},
    summaryFrom: ${ts(s.summaryFrom)},
    context: ${ts(s.context)},
    keywords: ${ts(s.keywords)},
  },`
    )
    .join("\n");

  const file_ = `/* GENERATED by scripts/zotero/import-bibliography.mjs from the project's
 * Zotero library. Do not edit by hand: change the record in Zotero, export the
 * library again (Zotero RDF, with notes) and run
 *   npm run bib:import -- "/path/to/library.rdf"
 *
 * Summary, context and citation are the project's own notes; where a record
 * has no summary yet, \`summaryFrom\` is "abstract" (the catalogue's abstract)
 * or "none". Summaries and context are written in English; Vietnamese
 * translations live in bibliography.ts, keyed by slug. */

import type { Bilingual } from "@/contexts/LanguageContext";

export type ZoteroSource = {
  slug: string;
  /** The Zotero record this came from. */
  zotero: string;
  kind: Bilingual;
  title: string;
  /** English translation of a Vietnamese title, as given in the record. */
  translation?: string;
  author: string;
  /** Four-digit year, or "" when the record has none. */
  year: string;
  /** The date as recorded, ISO where the record allows. */
  date: string;
  container?: string;
  publisher?: string;
  place?: string;
  pages?: string;
  url?: string;
  lang: "en" | "vi";
  citation: string;
  /** True when the record had no Full Citation and this one was built from its fields. */
  citationBuilt: boolean;
  summary: string;
  summaryFrom: "project" | "abstract" | "none";
  context: string;
  /** Key people, institutions and places, for search only. */
  keywords: string;
};

export const zoteroSources: ZoteroSource[] = [
${body}
];
`;
  await fs.writeFile(OUT, file_, "utf8");
  log(
    `wrote ${path.relative(ROOT, OUT)}: ${out.length} sources, ${out.filter((s) => s.summaryFrom === "project").length} with the project's summary, ${fromAbstract} with the catalogue abstract, ${out.filter((s) => s.summaryFrom === "none").length} with none; ${built} citations built from the record`
  );
}

main().catch((e) => die(e?.stack || String(e)));
