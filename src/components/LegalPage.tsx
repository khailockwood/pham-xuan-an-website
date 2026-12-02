import { Link } from "react-router-dom";
import { useLanguage, type Bilingual } from "@/contexts/LanguageContext";
import { usePageTitle } from "@/hooks/use-page-title";
import { draftNotice, type LegalSection } from "@/content/legal";

/** Privacy and Terms: a title, a one-line answer, then headed sections. The
 *  draft notice sits above the title so no reader takes it as settled. */
export const LegalPage = ({
  title,
  dek,
  sections,
}: {
  title: Bilingual;
  dek: Bilingual;
  sections: LegalSection[];
}) => {
  const { t } = useLanguage();
  usePageTitle(title);
  return (
    <article className="container py-section lg:py-section-lg">
      <p className="meta-label max-w-[38rem] border-l border-strong pl-4">{t(draftNotice)}</p>
      <h1 className="mt-8 font-display text-title">{t(title)}</h1>
      <p className="prose-measure mt-5 font-display text-lead text-ink-soft">{t(dek)}</p>
      <div className="mt-stack max-w-[60rem] border-t border-border">
        {sections.map((s) => (
          <section key={s.heading.en} className="grid gap-4 border-b border-border py-8 md:grid-cols-[16rem_1fr] md:gap-10">
            <h2 className="text-balance font-display text-sub">{t(s.heading)}</h2>
            <div className="prose-measure space-y-4 text-ink-soft">
              {s.body.map((p) => (
                <p key={p.en}>{t(p)}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
      <Link to="/contact" className="mt-9 inline-flex border-b border-gold pb-0.5 text-label text-pine hover:text-pine-deep">
        {t({ en: "Contact the project", vi: "Liên hệ với dự án" })}
      </Link>
    </article>
  );
};
