import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageTitle } from "@/hooks/use-page-title";
import { interviews, voices, voiceNotes, type Voice } from "@/content/interviews";
import { cite, citeLinkNote, citeNote, partners } from "@/content/project";
import { sources } from "@/content/bibliography";
import { segmentCountOf, segmentHref } from "@/lib/ohms-highlights";

/* The homepage leads readers into the two records. The footage and his name
   open it; directly under them, still on the first screen, two equal doorways
   go to the interviews and to the bibliography. Below, a short register of
   each record, then how to cite and who made the archive. The double record
   lives on the biography page. No voice or record is set above another. */

/* The footage: a silent 26-second loop cut from McMorris part 2, starting at
   16:26, with its first frame as the poster. Both live in public/media/. */
const HERO_VIDEO = "/media/hero-mcmorris.mp4";
const HERO_POSTER = "/media/hero-mcmorris.jpg";

/* Surname order, so no voice is placed ahead of another by medium or by whose
   recordings came first. */
const surname = (name: string) => name.split(" ").pop() ?? name;
const byName = [...voices].sort((a, b) => surname(a.name).localeCompare(surname(b.name)));

/** Where a voice opens: its first passage about Ẩn when one is indexed. */
const voiceHref = (v: Voice) => {
  const start = voiceNotes[v.name]?.start;
  return start ? segmentHref(start.slug, start.time) : `/interviews/${v.recordings[0].slug}`;
};

const ownWords = byName.filter((v) => v.withAn);
const knewHim = byName.filter((v) => !v.withAn);

const passageCount = interviews.reduce((n, iv) => n + segmentCountOf(iv), 0);

/** Most recent first is a ranking, so the homepage lists the first few by
 *  year of publication, oldest first, and counts the rest. */
const SHOWN_SOURCES = 5;
const sourcesByYear = [...sources].sort((x, y) => Number(x.year || 9999) - Number(y.year || 9999));

const Index = () => {
  const { t } = useLanguage();
  usePageTitle();

  /* The loop starts from script rather than `autoPlay` so that a visitor who
     asks for reduced motion gets the poster and a play button, not a video that
     starts and is then stopped. */
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      videoRef.current?.play().catch(() => {});
    }
  }, []);
  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <>
      {/* ---------- The first screen: the footage and his name ----------
          The footage fills the first screen (owner, December 2026); the two
          record panels and their buttons are the first thing a scroll
          reaches. No buttons over the footage itself. Greyscale
          under a light pine-deep tint and a neutral ink gradient, so the green
          is a trace and the ink carries the contrast. */}
      <section className="on-dark relative isolate flex min-h-[max(30rem,calc(100svh-64px))] items-end overflow-hidden bg-pine-deep text-paper md:min-h-[max(32rem,calc(100svh-68px))]">
        <video
          ref={videoRef}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_22%] grayscale"
          src={HERO_VIDEO}
          poster={HERO_POSTER}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-pine-deep/35" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/85 from-5% via-ink/40 via-50% to-ink/0" />

        <div className="container flex flex-wrap items-end justify-between gap-x-10 gap-y-8 pb-10 pt-32 lg:pb-12">
          <div>
            <h1 className="font-display text-title font-normal leading-[1.02] lg:text-masthead lg:font-normal">Phạm Xuân Ẩn</h1>
            <p className="mt-3 font-display text-sub font-normal tabular-nums text-pine-pale">Hai Trung, 1927–2006</p>
            <p className="mt-5 max-w-[30em] text-pretty font-display text-lead text-paper/90">
              {t({
                en: "Correspondent for Reuters, the New York Herald Tribune and Time, and an intelligence officer for Hanoi.",
                // TODO: verify VI
                vi: "Phóng viên của Reuters, New York Herald Tribune và Time, đồng thời là sĩ quan tình báo cho Hà Nội.",
              })}
            </p>
          </div>

          {/* The footage's object label, kept to one line, with the pause
              control a looping video needs (WCAG 2.2.2). */}
          <div className="flex items-center gap-4 text-label text-paper/80">
            <span className="text-balance">{t({ en: "Filmed by Sean McMorris, around 2005", vi: "Do Sean McMorris quay, khoảng năm 2005" })}</span>
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={playing ? t({ en: "Pause the footage", vi: "Tạm dừng đoạn phim" }) : t({ en: "Play the footage", vi: "Phát đoạn phim" })}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-paper/70 text-paper transition-colors hover:bg-paper/15"
            >
              {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- The two records, side by side ----------
          The doorways. Equal panels directly under the footage, each opening
          on its heading and a pine button to its full page, the first thing
          a scroll reaches. Then the same row grammar: who or what, then a few
          words. The full descriptions live on the Interviews and Bibliography
          pages. */}
      <section aria-label={t({ en: "The archive", vi: "Kho lưu trữ" })} className="container pb-section pt-8 lg:pb-section-lg lg:pt-10">
        <div className="grid gap-6 md:grid-cols-2">
          <div id="testimony" className="flex scroll-mt-20 flex-col bg-paper-2 px-8 py-9">
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
              <div>
                <h2 className="font-display text-head font-normal">{t({ en: "Testimony", vi: "Lời kể" })}</h2>
                <p className="mt-1 text-label text-ink-muted">
                  {t({
                    en: `${interviews.length} recordings, ${passageCount} indexed passages`,
                    vi: `${interviews.length} bản ghi, ${passageCount} đoạn được lập chỉ mục`,
                  })}
                </p>
              </div>
              <Link
                to="/interviews"
                className="inline-flex rounded-sm bg-pine px-6 py-3 text-body font-medium text-paper transition-colors hover:bg-pine-deep"
              >
                {t({ en: "Listen to the interviews", vi: "Nghe các cuộc phỏng vấn" })}
              </Link>
            </div>
            <ul className="mt-6">
              {[...ownWords, ...knewHim].map((v) => (
                <li key={v.name}>
                  <Link to={voiceHref(v)} className="group block border-t border-ink/[0.14] py-3.5">
                    <span className="block font-display text-lead leading-snug transition-colors group-hover:text-pine">
                      {v.withAn ? t({ en: `Ẩn, with ${v.name}`, vi: `Ông Ẩn, với ${v.name}` }) : v.name}
                    </span>
                    <span className="mt-0.5 block text-label text-ink-muted">{t(voiceNotes[v.name].short)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div id="written-record" className="flex scroll-mt-20 flex-col bg-paper-2 px-8 py-9">
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
              <div>
                <h2 className="font-display text-head font-normal">{t({ en: "The written record", vi: "Tư liệu viết" })}</h2>
                <p className="mt-1 text-label text-ink-muted">
                  {t({
                    en: `${sources.length} ${sources.length === 1 ? "source" : "sources"} so far, more being compiled`,
                    // TODO: verify VI
                    vi: `Hiện có ${sources.length} nguồn, các nguồn khác đang được biên soạn`,
                  })}
                </p>
              </div>
              <Link
                to="/bibliography"
                className="inline-flex rounded-sm bg-pine px-6 py-3 text-body font-medium text-paper transition-colors hover:bg-pine-deep"
              >
                {t({ en: "Read the bibliography", vi: "Đọc thư mục" })}
              </Link>
            </div>
            <ul className="mt-6">
              {sourcesByYear.slice(0, SHOWN_SOURCES).map((s) => (
                <li key={s.slug}>
                  <Link to={`/bibliography/${s.slug}`} className="group block border-t border-ink/[0.14] py-3.5">
                    <cite lang={s.lang} className="block font-display text-lead leading-snug transition-colors group-hover:text-pine">
                      {s.title}
                    </cite>
                    <span className="mt-0.5 block text-label text-ink-muted">
                      {[s.author || s.container, s.year].filter(Boolean).join(", ")}. {t(s.short)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {sources.length > SHOWN_SOURCES && (
              <p className="border-t border-ink/[0.14] pt-3.5 text-label text-ink-muted">
                {t({
                  en: `And ${sources.length - SHOWN_SOURCES} more in the bibliography`,
                  // TODO: verify VI
                  vi: `Và ${sources.length - SHOWN_SOURCES} nguồn khác trong thư mục`,
                })}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ---------- Citing a recording ---------- */}
      <section aria-labelledby="g-cite" className="container grid gap-8 py-section lg:grid-cols-[5fr_7fr] lg:gap-12 lg:py-section-lg">
        <h2 id="g-cite" className="font-display text-head font-normal">
          {t({ en: "Citing a recording", vi: "Trích dẫn một bản ghi" })}
        </h2>
        <div className="prose-measure space-y-5 text-ink-soft">
          <p>{t(citeNote)}</p>
          <p className="border-l border-strong pl-5 font-display text-lead text-ink">{t(cite)}</p>
          <p>{t(citeLinkNote)}</p>
        </div>
      </section>

      {/* ---------- Credit line: who organised the exhibition ---------- */}
      <section aria-labelledby="g-org" className="border-t border-border">
        <div className="container py-12 lg:py-14">
          <h2 id="g-org" className="meta-label mb-6 font-medium">
            {t({ en: "This archive is organised by", vi: "Kho lưu trữ được thực hiện bởi" })}
          </h2>
          <ul className="grid gap-8 sm:grid-cols-3 sm:gap-10">
            {partners.map((p) => (
              <li key={p.go}>
                <a href={p.href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4">
                  <img src={p.logo} alt="" loading="lazy" className="h-10 w-auto max-w-[5.5rem] shrink-0 object-contain object-left" />
                  <span className="min-w-0">
                    <span className="block font-display text-body leading-snug transition-colors group-hover:text-pine">{t(p.name)}</span>
                    <span className="block text-label text-ink-muted">{t(p.sub)}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
};

export default Index;
