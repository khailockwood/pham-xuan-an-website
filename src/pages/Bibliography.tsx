import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageTitle } from "@/hooks/use-page-title";
import {
  afterDeath,
  bibliographyDek,
  bibliographyTitle,
  sources,
  type Source,
} from "@/content/bibliography";
import { Input } from "@/components/ui/input";
import { fold, queryWords } from "@/lib/passage-search";
import { cn } from "@/lib/utils";

/* The bibliography, built to grow from two sources to hundreds: filters by
   decade, kind and language,
   a search over everything the project wrote about each source, and the
   register itself grouped by decade, oldest first. */

/** The decade a source appeared in, or null when the record has no date. */
const decadeOf = (s: Source) => (s.year ? Math.floor(Number(s.year) / 10) * 10 : null);
const byYear = [...sources].sort(
  (a, b) => Number(a.year || 9999) - Number(b.year || 9999) || a.title.localeCompare(b.title)
);
const decades = [...new Set(byYear.map(decadeOf))];
const kinds = [...new Map(sources.map((s) => [s.kind.en, s.kind])).values()];
const langs = [...new Set(sources.map((s) => s.lang))];

const haystack = new Map(
  sources.map((s) => [
    s.slug,
    fold(
      [s.title, s.subtitle, s.translation, s.author, s.year, s.container, s.publisher, s.summary.en, s.summary.vi, s.context.en, s.context.vi, s.keywords].join(" ")
    ),
  ])
);

/** A filter chip: square, control-rule edge, filled when on. */
const Chip = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    aria-pressed={on}
    onClick={onClick}
    className={cn(
      "border px-3 py-2 text-label transition-colors",
      on ? "border-pine bg-pine text-paper" : "border-strong text-ink-soft hover:border-pine hover:text-pine"
    )}
  >
    {children}
  </button>
);

const Bibliography = () => {
  const { t } = useLanguage();
  usePageTitle({ en: "Bibliography", vi: "Thư mục" });
  /* Search and filters live in the URL (?q=&decade=&kind=&lang=), so a
     filtered list can be shared and survives a refresh. An undated decade is
     `decade=undated`; a value that names nothing is ignored. */
  const [params, setParams] = useSearchParams();
  const setParam = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true }
    );
  const q = params.get("q") ?? "";
  const decadeParam = params.get("decade");
  const decade: number | null | "all" =
    decadeParam === "undated" && decades.includes(null)
      ? null
      : decadeParam && decades.includes(Number(decadeParam))
        ? Number(decadeParam)
        : "all";
  const kind = kinds.some((k) => k.en === params.get("kind")) ? params.get("kind") : null;
  const lang = langs.find((l) => l === params.get("lang")) ?? null;
  const setQ = (value: string) => setParam("q", value || null);
  const setDecade = (d: number | null | "all") => setParam("decade", d === "all" ? null : d === null ? "undated" : String(d));
  const setKind = (k: string | null) => setParam("kind", k);
  const setLang = (l: string | null) => setParam("lang", l);

  const shown = useMemo(() => {
    const words = queryWords(q);
    return byYear.filter(
      (s) =>
        (decade === "all" || decadeOf(s) === decade) &&
        (kind === null || s.kind.en === kind) &&
        (lang === null || s.lang === lang) &&
        words.every((w) => haystack.get(s.slug)!.includes(w))
    );
  }, [decade, kind, lang, q]);

  const groups = decades
    .map((d) => ({ decade: d, list: shown.filter((s) => decadeOf(s) === d) }))
    .filter((g) => g.list.length > 0);

  const langName = (l: string) => (l === "vi" ? t({ en: "Vietnamese", vi: "Tiếng Việt" }) : t({ en: "English", vi: "Tiếng Anh" }));
  const filtered = decade !== "all" || kind !== null || lang !== null || q !== "";

  return (
    <div className="container py-section lg:py-section-lg">
      <h1 className="font-display text-title">{t(bibliographyTitle)}</h1>
      <p className="prose-measure mt-5 font-display text-lead text-ink-soft">{t(bibliographyDek)}</p>


      {/* ---------- Filters ---------- */}
      <div className="mt-10 grid gap-x-10 gap-y-6 border-y border-border py-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <label htmlFor="bib-search" className="meta-label mb-2 block">
            {t({ en: "Search the bibliography", vi: "Tìm trong thư mục" })}
          </label>
          <div className="relative">
            <Search size={16} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <Input
              id="bib-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t({ en: "A title, an author, a subject", vi: "Một nhan đề, một tác giả, một chủ đề" })}
              className="border-strong bg-background pl-9"
            />
          </div>
          <p role="status" className="meta-label mt-2">
            {filtered
              ? t({
                  en: shown.length === 1 ? "1 source" : `${shown.length} sources`,
                  vi: `${shown.length} nguồn`,
                })
              : ""}
          </p>
        </div>

        <div className="space-y-4">
          {decades.length > 1 && (
            <fieldset>
              <legend className="meta-label mb-2">{t({ en: "Decade", vi: "Thập niên" })}</legend>
              <div className="flex flex-wrap gap-2">
                {decades.map((d) => (
                  <Chip key={d ?? "undated"} on={decade === d} onClick={() => setDecade(decade === d ? "all" : d)}>
                    {d === null ? t({ en: "Undated", vi: "Chưa rõ năm" }) : t({ en: `${d}s`, vi: `Thập niên ${d}` })}
                  </Chip>
                ))}
              </div>
            </fieldset>
          )}
          {(kinds.length > 1 || langs.length > 1) && (
            <div className="flex flex-wrap gap-x-8 gap-y-4">
              {kinds.length > 1 && (
                <fieldset>
                  <legend className="meta-label mb-2">{t({ en: "Kind", vi: "Loại" })}</legend>
                  <div className="flex flex-wrap gap-2">
                    {kinds.map((k) => (
                      <Chip key={k.en} on={kind === k.en} onClick={() => setKind(kind === k.en ? null : k.en)}>
                        {t(k)}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
              )}
              {langs.length > 1 && (
                <fieldset>
                  <legend className="meta-label mb-2">{t({ en: "Language", vi: "Ngôn ngữ" })}</legend>
                  <div className="flex flex-wrap gap-2">
                    {langs.map((l) => (
                      <Chip key={l} on={lang === l} onClick={() => setLang(lang === l ? null : l)}>
                        {langName(l)}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ---------- The register, by decade ---------- */}
      {groups.length === 0 ? (
        <p className="prose-measure mt-10 text-ink-soft">
          {t({
            en: "No source matches.",
            vi: "Không có nguồn nào phù hợp.",
          })}
        </p>
      ) : (
        groups.map((g) => (
          <section key={g.decade ?? "undated"} aria-labelledby={`dec-${g.decade ?? "undated"}`} className="mt-10">
            <h2 id={`dec-${g.decade ?? "undated"}`} className="font-display text-sub tabular-nums">
              {g.decade === null
                ? t({ en: "Date not recorded", vi: "Chưa ghi năm" })
                : t({ en: `${g.decade}s`, vi: `Thập niên ${g.decade}` })}
            </h2>
            <ul className="mt-3 border-t border-strong">
              {g.list.map((s) => (
                <li key={s.slug}>
                  <Link
                    to={`/bibliography/${s.slug}`}
                    className="group grid gap-x-8 gap-y-2 border-b border-border py-6 md:grid-cols-[minmax(0,1fr)_14rem]"
                  >
                    <span>
                      <cite lang={s.lang} className="block text-balance font-display text-sub font-normal leading-snug transition-colors group-hover:text-pine">
                        {s.title}
                      </cite>
                      {s.translation && (
                        <span lang="en" className="mt-1 block text-pretty text-label text-ink-soft">
                          {s.translation}
                        </span>
                      )}
                      <span className="mt-1 block text-body">{s.author || s.container}</span>
                      <span className="mt-1 block max-w-[40rem] text-pretty text-label text-ink-muted">{t(s.short)}</span>
                    </span>
                    <dl className="meta-label flex flex-wrap gap-x-4 md:flex-col md:items-end md:text-right">
                      <div>
                        <dt className="sr-only">{t({ en: "Year", vi: "Năm" })}</dt>
                        <dd className="tabular-nums">{s.year || t({ en: "Undated", vi: "Chưa rõ năm" })}</dd>
                      </div>
                      {s.year && (
                        <div>
                          <dt className="sr-only">{t({ en: "Published", vi: "Xuất bản" })}</dt>
                          <dd>{t(afterDeath(Number(s.year)))}</dd>
                        </div>
                      )}
                      <div>
                        <dt className="sr-only">{t({ en: "Kind", vi: "Loại" })}</dt>
                        <dd>{t(s.kind)}</dd>
                      </div>
                      <div>
                        <dt className="sr-only">{t({ en: "Language", vi: "Ngôn ngữ" })}</dt>
                        <dd>{langName(s.lang)}</dd>
                      </div>
                    </dl>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <Link to="/interviews" className="mt-10 inline-flex border-b border-pine pb-0.5 text-body text-pine hover:text-pine-deep">
        {t({ en: "Go to the interviews", vi: "Đến phần phỏng vấn" })}
      </Link>
    </div>
  );
};

export default Bibliography;
