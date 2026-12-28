import { ReactNode, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { legalNav, nav, siteName, ui } from "@/content/site";
import { cite } from "@/content/project";
import { LanguageToggle } from "./LanguageToggle";
import { cn } from "@/lib/utils";

export const Layout = ({ children }: { children: ReactNode }) => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const menuButton = useRef<HTMLButtonElement>(null);

  /* A new page opens at its top. A browser keeps the old scroll position across
     client-side navigation, so a link clicked low on one page used to land low
     on the next. A hash that names an element on the page (#testimony) scrolls
     to it instead; a segment hash (#segment590) is for the framed viewer, so
     a new interview page still opens at the top and InterviewDetail then
     brings the viewer into view. */
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new page only; see below
  }, [location.pathname]);

  /* A hash change on the same page (a passage link on an interview) leaves the
     scroll to the page itself: InterviewDetail brings the viewer into view.
     Only a hash naming an element here (#testimony) scrolls from this level. */
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    target?.scrollIntoView();
  }, [location.hash]);

  /* Escape closes the menu and hands focus back to the button that opened it. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Solid pine-green masthead on every page; it sits directly on the video hero
  // on the homepage and reads as a formal bar over the white ground elsewhere.
  // A shadow appears once scrolled to separate it from the content below.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* The homepage and About page carry their own citation section, so the
     footer does not repeat it there. */
  const pageCites = location.pathname === "/" || location.pathname === "/about-project";

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-background text-foreground">
      <header
        className={cn(
          "on-dark sticky top-0 z-40 bg-pine-deep text-paper transition-shadow duration-300",
          scrolled ? "shadow-[0_1px_0_hsl(var(--pine-deep)),0_6px_20px_-12px_rgba(0,0,0,0.5)]" : ""
        )}
      >
        <div className="container flex h-16 items-center justify-between gap-5 md:h-[68px]">
          <Link to="/" className="min-w-0 font-display text-lg leading-tight tracking-[0.01em] text-paper">
            {t(siteName)}
          </Link>

          <nav className="hidden items-center gap-7 xl:flex">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  cn(
                    "text-label transition-colors",
                    isActive ? "text-paper underline decoration-pine-pale underline-offset-[6px]" : "text-paper/70 hover:text-paper"
                  )
                }
              >
                {t(n.label)}
              </NavLink>
            ))}
            <LanguageToggle onDark />
          </nav>

          <div className="flex shrink-0 items-center gap-3 xl:hidden">
            <LanguageToggle onDark />
            <button
              ref={menuButton}
              type="button"
              className="-mr-2 p-2 text-paper"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label={t({ en: "Menu", vi: "Danh mục" })}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="xl:hidden border-t border-paper/15 bg-pine-deep">
            <nav className="container py-4 flex flex-col gap-3 text-sm">
              {nav.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "py-1.5 transition-colors",
                      isActive ? "text-paper underline decoration-pine-pale underline-offset-[6px]" : "text-paper/75 hover:text-paper"
                    )
                  }
                >
                  {t(n.label)}
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1" key={location.pathname}>
        {children}
      </main>

      {/* The pine-deep band closes the page; no coloured rule above it. */}
      <footer className="on-dark bg-pine-deep text-paper/[0.82]">
        <div className="container py-14">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <div className="mb-2.5 font-display text-lead text-paper">{t(siteName)}</div>
              <p className="max-w-[26em] text-sm leading-relaxed text-paper/70">
                {t(ui.footerRights)}
              </p>
            </div>
            <div>
              <div className="text-label mb-3.5 font-medium text-pine-pale">
                {t({ en: "Explore", vi: "Khám phá" })}
              </div>
              {nav.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  className="mb-2 block text-sm text-paper/[0.78] hover:text-paper"
                >
                  {t(n.label)}
                </Link>
              ))}
            </div>
            {!pageCites && (
              <div>
                <div className="text-label mb-3.5 font-medium text-pine-pale">
                  {t({ en: "Cite this archive", vi: "Trích dẫn kho lưu trữ" })}
                </div>
                <p className="text-label leading-relaxed text-paper/70">{t(cite)}</p>
              </div>
            )}
          </div>
          <div className="mt-11 flex flex-col gap-2 border-t border-paper/[0.18] pt-5 text-label text-paper/70 sm:flex-row sm:justify-between">
            <span>
              © {new Date().getFullYear()} {t(ui.footerCopyright)}
            </span>
            <span className="flex flex-wrap gap-x-6 gap-y-2">
              {legalNav.map((n) => (
                <Link key={n.to} to={n.to} className="text-paper/[0.78] transition-colors hover:text-paper">
                  {t(n.label)}
                </Link>
              ))}
              <span>{t({ en: "Published in English and Vietnamese", vi: "Xuất bản bằng tiếng Anh và tiếng Việt" })}</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};