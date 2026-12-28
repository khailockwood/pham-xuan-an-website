import { useEffect, useRef } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Download } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { notFoundTitle, usePageTitle } from "@/hooks/use-page-title";
import {
  AN,
  citationFor,
  durationSeconds,
  interviews,
  lengthInWords,
  recordedOn,
  voiceNotes,
  mediaMissingLine,
  noTranscriptLine,
} from "@/content/interviews";
import { citeLinkNote } from "@/content/project";
import { noIndexLine, passagesOf, timecode } from "@/content/passages";
import { hasTranscript, parseSegmentHash } from "@/lib/ohms-highlights";
import { ui } from "@/content/site";
import OhmsViewer from "@/components/OhmsViewer";
import { PassageStrip } from "@/components/PassageStrip";
import NotFound from "./NotFound";

const InterviewDetail = () => {
  const { slug } = useParams();
  const { hash } = useLocation();
  const { t, lang } = useLanguage();
  const viewerRef = useRef<HTMLDivElement>(null);

  /* Arriving on a `#segment<seconds>` link (from a passage strip, a topic on
     the homepage, or the viewer's own "Direct segment link") means the reader
     asked for one moment in the recording. Put the viewer on screen; the seek
     itself happens inside the frame (scripts/ohms/segment-link-shim.js). */
  const segment = parseSegmentHash(hash);
  useEffect(() => {
    if (segment === undefined) return;
    viewerRef.current?.scrollIntoView({ block: "start" });
  }, [segment, slug]);

  const iv = interviews.find((i) => i.slug === slug);
  usePageTitle(iv ? iv.title : notFoundTitle);
  if (!iv) return <NotFound />;

  const voice = iv.interviewee === AN ? iv.interviewer : iv.interviewee;
  const relation = voiceNotes[voice]?.relation;
  const length = durationSeconds(iv.duration);
  const isVideo = /\.mp4$/i.test(iv.audio);
  const indexed = passagesOf(iv).length > 0;

  /* The baked OHMS Viewer page for this export: /ohms/<id>.xml becomes
     /ohms-viewer/<id>.html. An explicit `ohmsUrl` (e.g. an Aviary embed) wins.
     A segment hash rides along to the baked page only; a third-party viewer
     has its own deep-link syntax and no shim of ours. */
  const bakedViewer = iv.ohmsXml
    ? iv.ohmsXml.replace("/ohms/", "/ohms-viewer/").replace(/\.xml$/, ".html")
    : undefined;
  const viewerUrl =
    iv.ohmsUrl ?? (bakedViewer && segment !== undefined ? `${bakedViewer}#segment${segment}` : bakedViewer);

  return (
    <article className="container py-section lg:py-section-lg">
      <div className="max-w-4xl">
        <Link
          to="/interviews"
          className="mb-8 inline-flex items-center gap-2 text-label text-ink-muted transition-colors hover:text-pine"
        >
          <ArrowLeft size={13} aria-hidden /> {t({ en: "All interviews", vi: "Tất cả phỏng vấn" })}
        </Link>

        <h1 className="text-balance font-display text-head md:text-title">{t(iv.title)}</h1>
        {relation && <p className="prose-measure mt-4 font-display text-lead text-ink-soft">{t(relation)}</p>}

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-border py-6 md:grid-cols-4">
          <div>
            <dt className="meta-label">{t(ui.interviewee)}</dt>
            <dd className="mt-1 font-display text-lead leading-tight">{iv.interviewee}</dd>
          </div>
          <div>
            <dt className="meta-label">{t(ui.interviewer)}</dt>
            <dd className="mt-1 font-display text-lead leading-tight">{iv.interviewer}</dd>
          </div>
          <div>
            <dt className="meta-label">{t(ui.date)}</dt>
            <dd className="mt-1 font-display text-lead leading-tight">{t(recordedOn(iv))}</dd>
          </div>
          <div>
            <dt className="meta-label">{t(ui.duration)}</dt>
            <dd className="mt-1 font-display text-lead leading-tight tabular-nums">{t(lengthInWords(length))}</dd>
            {!iv.mediaMissing && (
              <dd className="mt-1.5">
                <a
                href={iv.audio}
                download
                className="inline-flex items-center gap-1.5 text-label text-pine transition-colors hover:text-pine-deep"
              >
                  <Download size={13} aria-hidden /> {t(ui.download)}
                </a>
              </dd>
            )}
          </div>
        </dl>
      </div>

      {/* The recording at a glance: its passages, to its own length, each a
          link that seeks the viewer below. */}
      <section aria-labelledby="passages" className="mt-stack">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 id="passages" className="font-display text-sub">
            {t({ en: "Passages in this recording", vi: "Các đoạn trong bản ghi này" })}
          </h2>
          {indexed && (
            <p className="meta-label">
              {t({
                en: "Filled passages concern Ẩn.",
                // TODO: verify VI
                vi: "Các đoạn tô màu liên quan đến ông Ẩn.",
              })}
            </p>
          )}
        </div>
        {indexed ? (
          <>
            <PassageStrip iv={iv} size="page" />
            <div aria-hidden className="mt-1 flex justify-between">
              <span className="mono-label text-ink-muted">{timecode(0)}</span>
              <span className="mono-label text-ink-muted">{timecode(length)}</span>
            </div>
          </>
        ) : (
          <p className="prose-measure text-ink-soft">{t(noIndexLine)}</p>
        )}
      </section>

      {/* The audio is gone from its host, but the viewer still carries the
          export's transcript and index, so it stays, with this said above it. */}
      {iv.mediaMissing && <p className="prose-measure mt-stack text-ink-soft">{t(mediaMissingLine)}</p>}

      {/* Transcripts count as published wherever the export carries one; where
          it does not, the reader is told before reaching the viewer. */}
      {!hasTranscript(iv) && <p className="prose-measure mt-stack text-ink-soft">{t(noTranscriptLine)}</p>}

      {viewerUrl ? (
        /* The OHMS Viewer lays out media + index side by side only above about
           992px; inside a reading column it falls to its stacked mobile form.
           So the frame breaks out to near full viewport width (capped), and
           `overflow-x-clip` on the Layout root keeps 100vw from adding a
           horizontal scrollbar. */
        <div ref={viewerRef} className="ml-[calc(50%-50vw)] mt-stack w-screen max-w-[100vw] scroll-mt-20">
          <div className="mx-auto w-full max-w-[1760px] px-3 sm:px-4 lg:px-6">
            <OhmsViewer
              url={viewerUrl}
              title={t(iv.title)}
              media={isVideo ? "video" : "audio"}
              heightClass="h-[clamp(680px,88vh,1160px)]"
            />
          </div>
        </div>
      ) : (
        <div ref={viewerRef} className="mt-stack">
          <OhmsViewer title={t(iv.title)} media={isVideo ? "video" : "audio"} />
        </div>
      )}

      {/* The citation, filled in for this recording. */}
      <section aria-labelledby="cite" className="mt-section grid gap-6 lg:grid-cols-[5fr_7fr] lg:gap-12">
        <h2 id="cite" className="font-display text-head">
          {t({ en: "Cite this recording", vi: "Trích dẫn bản ghi này" })}
        </h2>
        <div className="prose-measure space-y-5 text-ink-soft">
          <p className="select-all border-l border-strong pl-5 font-display text-lead text-ink">{citationFor(iv, lang)}</p>
          <p>{t(citeLinkNote)}</p>
        </div>
      </section>
    </article>
  );
};

export default InterviewDetail;
