import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { notFoundTitle, usePageTitle } from "@/hooks/use-page-title";
import { sources } from "@/content/bibliography";
import { Emphasis } from "@/components/Emphasis";
import NotFound from "./NotFound";

/* One source: the record, the project's summary of it, the context it was
   written in, and how to cite it. Summary and context are the project's
   reading, and the page says so. Where they are not written yet, the page
   says that too, and an abstract from the catalogue is labelled as such. */
const BibliographyEntry = () => {
  const { slug } = useParams();
  const { t, lang } = useLanguage();
  const source = sources.find((s) => s.slug === slug);
  usePageTitle(source ? source.title : notFoundTitle);
  if (!source) return <NotFound />;

  const published = [
    source.container,
    [source.place, source.publisher].filter(Boolean).join(": "),
    source.date && source.date !== source.year ? source.date : source.year,
  ]
    .filter(Boolean)
    .join(", ");

  const record: { label: string; value: string }[] = [
    source.author ? { label: t({ en: "Author", vi: "Tác giả" }), value: source.author } : null,
    published ? { label: t({ en: "Published", vi: "Xuất bản" }), value: published } : null,
    source.pages ? { label: t({ en: "Pages", vi: "Trang" }), value: source.pages } : null,
    { label: t({ en: "Kind", vi: "Loại" }), value: t(source.kind) },
    {
      label: t({ en: "Language", vi: "Ngôn ngữ" }),
      value: source.lang === "en" ? t({ en: "English", vi: "Tiếng Anh" }) : t({ en: "Vietnamese", vi: "Tiếng Việt" }),
    },
  ].filter((r): r is { label: string; value: string } => r !== null);

  /* Summary and context are written in English first; until a Vietnamese
     version exists, Vietnamese readers get the English, marked as such. */
  const englishOnly = source.viPending && lang === "vi";
  const bodyLang = englishOnly ? "en" : undefined;

  const summaryTitle =
    source.summaryFrom === "abstract"
      ? { en: "Abstract", vi: "Tóm lược" }
      : { en: "Summary", vi: "Tóm tắt" };

  const notYet = {
    en: "The project has not written this yet.",
    // TODO: verify VI
    vi: "Dự án chưa viết phần này.",
  };

  const sections = [
    { id: "summary", title: summaryTitle, body: source.summaryFrom === "none" ? "" : t(source.summary) },
    { id: "context", title: { en: "Context", vi: "Bối cảnh" }, body: t(source.context) },
  ];

  return (
    <article className="container py-section lg:py-section-lg">
      <Link to="/bibliography" className="inline-flex items-center gap-2 text-label text-pine hover:text-pine-deep">
        <ArrowLeft size={14} aria-hidden /> {t({ en: "The bibliography", vi: "Thư mục" })}
      </Link>

      <header className="mt-8 max-w-[44rem]">
        <h1 lang={source.lang} className="text-balance font-display text-title font-normal italic">
          {source.title}
        </h1>
        {source.subtitle && (
          <p lang={source.lang} className="mt-3 text-pretty font-display text-lead italic text-ink-soft">
            {source.subtitle}
          </p>
        )}
        {source.translation && (
          <p lang="en" className="mt-3 text-pretty font-display text-lead text-ink-soft">
            {source.translation}
          </p>
        )}
        <p className="mt-5 font-display text-lead">
          {[source.author || source.container, source.year].filter(Boolean).join(", ")}
        </p>
      </header>

      <div className="mt-stack grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_17rem]">
        <div className="prose-measure space-y-10">
          {englishOnly && (
            <p className="meta-label border-l border-strong pl-4">
              {t({
                en: "",
                // TODO: verify VI
                vi: "Phần tóm tắt và bối cảnh của nguồn này hiện mới có bằng tiếng Anh. Bản tiếng Việt đang được chuẩn bị.",
              })}
            </p>
          )}
          {sections.map((s) => (
            <section key={s.id} aria-labelledby={`bib-${s.id}`}>
              <h2 id={`bib-${s.id}`} className="font-display text-sub">
                {t(s.title)}
              </h2>
              {s.body ? (
                <div lang={bodyLang} className="mt-3 space-y-4 text-ink-soft">
                  {s.body.split(/\n\s*\n/).map((p, i) => (
                    <p key={i}>
                      <Emphasis text={p} />
                    </p>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-ink-muted">{t(notYet)}</p>
              )}
              {s.id === "summary" && source.summaryFrom === "abstract" && (
                <p className="meta-label mt-3">
                  {t({
                    en: "This is the abstract from the catalogue record. The project's own summary is not written yet.",
                    // TODO: verify VI
                    vi: "Đây là phần tóm lược trong hồ sơ danh mục. Bản tóm tắt của dự án chưa được viết.",
                  })}
                </p>
              )}
            </section>
          ))}
          {(source.summaryFrom === "project" || source.context.en) && (
            <p className="meta-label border-t border-border pt-4">
              {t({
                en: "The project's researchers wrote the summary and context. They are not part of the source.",
                // TODO: verify VI
                vi: "Phần tóm tắt và bối cảnh do các nhà nghiên cứu của dự án viết, không thuộc về nguồn này.",
              })}
            </p>
          )}
        </div>

        {/* The record, then the citation: what a reader copies. */}
        <aside className="space-y-8">
          <dl className="border-t border-ink">
            {record.map((r) => (
              <div key={r.label} className="border-b border-border py-3">
                <dt className="meta-label">{r.label}</dt>
                <dd className="mt-0.5 text-body">{r.value}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h2 className="font-display text-lead">{t({ en: "Cite this source", vi: "Trích dẫn nguồn này" })}</h2>
            <p className="mt-3 break-words border-l border-strong pl-4 text-body text-ink">
              <Emphasis text={source.citation} />
            </p>
            {source.citationBuilt && (
              <p className="meta-label mt-2">
                {t({
                  en: "Built from the catalogue record. Check it against the source before use.",
                  // TODO: verify VI
                  vi: "Được tạo từ hồ sơ danh mục. Hãy đối chiếu với nguồn trước khi sử dụng.",
                })}
              </p>
            )}
            {source.url && (
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex border-b border-pine pb-0.5 text-body text-pine hover:text-pine-deep"
              >
                {t({ en: "Find this source", vi: "Tìm nguồn này" })}
                <span className="sr-only"> {t({ en: "(opens in a new tab)", vi: "(mở trong thẻ mới)" })}</span>
              </a>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
};

export default BibliographyEntry;
