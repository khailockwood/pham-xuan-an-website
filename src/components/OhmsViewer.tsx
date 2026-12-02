import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * OhmsViewer: frames an OHMS (Oral History Metadata Synchronizer) Viewer page.
 * Usually that is the static page baked from the interview's XML by
 * scripts/ohms/build-viewer.mjs; an explicit hosted viewer URL also works.
 *
 * The label says what the frame holds today: the recording and its index. No
 * current export carries a transcript or sync, so nothing here promises one.
 *
 * Framing gotchas for a hosted viewer: it must be https (an http frame is
 * blocked as mixed content), and the host must not send
 * `X-Frame-Options: SAMEORIGIN`; `Content-Security-Policy: frame-ancestors`
 * naming this site is the right header.
 *
 * Until the framed page fires `load`, a quiet skeleton holds the space: the
 * baked pages carry the viewer's jQuery stack and take a moment on a slow line.
 */
type OhmsViewerProps = {
  /** Viewer URL. Omit until it exists. */
  url?: string;
  /** Interview title, used for the iframe's accessible name. */
  title: string;
  /** Video recordings (McMorris) say so in the label. */
  media?: "audio" | "video";
  /** Optional height override (Tailwind class). */
  heightClass?: string;
};

const OhmsViewer = ({ url, title, media = "audio", heightClass = "h-[clamp(560px,78vh,880px)]" }: OhmsViewerProps) => {
  const { t } = useLanguage();
  const [loaded, setLoaded] = useState(false);
  /* Only a new document is a new load. A passage link changes just the
     `#segment` hash: the browser moves the framed page to it without reloading
     (segment-link-shim.js seeks on `hashchange`), so no `load` event follows.
     Resetting on every URL change left the skeleton over a working player. */
  const page = url?.split("#")[0];
  useEffect(() => setLoaded(false), [page]);

  const label =
    media === "video"
      ? t({ en: "Indexed video", vi: "Video có chỉ mục" })
      : t({ en: "Indexed audio", vi: "Âm thanh có chỉ mục" });

  if (!url) {
    return (
      <figure className="border border-border bg-paper-2">
        <figcaption className="border-b border-border px-5 py-3 meta-label">{label}</figcaption>
        <p className="px-6 py-16 text-center text-body text-ink-soft">
          {t({
            en: "There is no viewer for this recording yet. The audio can be downloaded above.",
            vi: "Bản ghi này chưa có trình xem. Bạn có thể tải âm thanh ở phía trên.",
          })}
        </p>
      </figure>
    );
  }

  return (
    <figure className="border border-border bg-paper-2">
      <figcaption className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
        <span className="text-label font-medium text-ink">{label}</span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-label text-ink-muted transition-colors hover:text-pine"
        >
          {t({ en: "Open in a new tab", vi: "Mở trong tab mới" })}
          <ExternalLink size={12} aria-hidden />
        </a>
      </figcaption>
      <div className="relative p-3 sm:p-4">
        {!loaded && (
          <div
            role="status"
            className={`absolute inset-3 flex flex-col gap-6 border border-border bg-paper p-6 sm:inset-4 md:flex-row`}
          >
            <span className="sr-only">{t({ en: "Loading the recording", vi: "Đang tải bản ghi" })}</span>
            <div aria-hidden className="space-y-4 md:w-[45%]">
              <div className="skeleton-block aspect-video w-full" />
              <div className="skeleton-block h-4 w-2/3" />
              <div className="skeleton-block h-4 w-1/2" />
            </div>
            <div aria-hidden className="flex-1 space-y-0 border-t border-border">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="border-b border-border py-4">
                  <div className="skeleton-block h-4" style={{ width: `${70 - i * 8}%` }} />
                </div>
              ))}
            </div>
          </div>
        )}
        <iframe
          src={url}
          title={t({ en: "Indexed recording: ", vi: "Bản ghi có chỉ mục: " }) + title}
          className={`w-full ${heightClass} border border-border bg-paper`}
          onLoad={() => setLoaded(true)}
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </figure>
  );
};

export default OhmsViewer;
