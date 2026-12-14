import { useLanguage } from "@/contexts/LanguageContext";
import { usePageTitle } from "@/hooks/use-page-title";
import { comingSoon, exhibitsTitle } from "@/content/exhibits";

const Exhibits = () => {
  const { t } = useLanguage();
  usePageTitle(exhibitsTitle);
  return (
    <div className="container py-section lg:py-section-lg">
      <h1 className="font-display text-title">{t(exhibitsTitle)}</h1>
      <p className="mt-5 font-display text-lead text-ink-soft">{t(comingSoon)}</p>
    </div>
  );
};

export default Exhibits;
