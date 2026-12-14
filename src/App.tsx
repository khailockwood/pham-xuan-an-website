import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { Layout } from "@/components/Layout";
import { ui } from "@/content/site";
import Index from "./pages/Index";

/* The homepage ships in the entry chunk; every other page is split into its
   own chunk and fetched on first visit. */
const AboutPxa = lazy(() => import("./pages/AboutPxa"));
const AboutProject = lazy(() => import("./pages/AboutProject"));
const Exhibits = lazy(() => import("./pages/Exhibits"));
const Interviews = lazy(() => import("./pages/Interviews"));
const InterviewDetail = lazy(() => import("./pages/InterviewDetail"));
const Bibliography = lazy(() => import("./pages/Bibliography"));
const BibliographyEntry = lazy(() => import("./pages/BibliographyEntry"));
const Contact = lazy(() => import("./pages/Contact"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const NotFound = lazy(() => import("./pages/NotFound"));

/* Shown while a page chunk loads, usually for a few frames. It holds the
   page's height and rough shape (a title bar and three rules) so the footer
   doesn't jump up and back, and says what is happening to screen readers. */
const PageFallback = () => {
  const { t } = useLanguage();
  return (
    <div className="container py-16 md:py-24" role="status" aria-live="polite">
      <span className="sr-only">{t(ui.loading)}</span>
      <div aria-hidden className="min-h-[60vh]">
        <div className="skeleton-block h-12 w-2/3 max-w-xl" />
        <div className="mt-stack space-y-0 border-t border-border">
          {[0, 1, 2].map((i) => (
            <div key={i} className="border-b border-border py-7">
              <div className="skeleton-block h-6 w-1/2 max-w-md" />
              <div className="skeleton-block mt-3 h-4 w-3/4 max-w-2xl" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const App = () => (
  <LanguageProvider>
    <BrowserRouter>
      <Layout>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about-pxa" element={<AboutPxa />} />
            <Route path="/about-project" element={<AboutProject />} />
            <Route path="/exhibits" element={<Exhibits />} />
            {/* Old links to individual exhibits land on the Exhibits page. */}
            <Route path="/exhibits/:slug" element={<Navigate to="/exhibits" replace />} />
            <Route path="/interviews" element={<Interviews />} />
            <Route path="/interviews/:slug" element={<InterviewDetail />} />
            <Route path="/bibliography" element={<Bibliography />} />
            <Route path="/bibliography/:slug" element={<BibliographyEntry />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Layout>
    </BrowserRouter>
  </LanguageProvider>
);

export default App;
