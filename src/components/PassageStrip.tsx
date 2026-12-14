import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { durationSeconds, mediaMissingLine, type Interview } from "@/content/interviews";
import {
  noIndexLine,
  passageSummary,
  passagesOf,
  stripLabel,
  timecode,
  type Passage,
} from "@/content/passages";
import { segmentHref } from "@/lib/ohms-highlights";
import { cn } from "@/lib/utils";

/**
 * One recording as a bar of its indexed passages. Each passage is a link into
 * the recording at that point; hovering or focusing one names it, with its
 * timecode, in the line under the bar. Passages about Ẩn are filled pine.
 *
 * `scale` is the number of seconds the full width stands for. The Interviews
 * page passes one shared scale so lengths compare; an interview page passes
 * the recording's own length so its passages are wide enough to aim at.

 */
export const PassageStrip = ({
  iv,
  scale,
  size = "row",
  className,
}: {
  iv: Interview;
  scale?: number;
  size?: "row" | "page";
  className?: string;
}) => {
  const { t } = useLanguage();
  const [active, setActive] = useState<Passage | null>(null);
  const passages = passagesOf(iv);
  const length = durationSeconds(iv.duration);
  const full = scale ?? length;

  if (passages.length === 0 || full === 0) {
    return (
      <div className={className}>
        <p className="meta-label">{t(noIndexLine)}</p>
        {iv.mediaMissing && <p className="meta-label mt-1">{t(mediaMissingLine)}</p>}
      </div>
    );
  }

  const pct = (s: number) => `${Math.min(100, (s / full) * 100)}%`;
  const aboutAn = passages.filter((p) => p.aboutAn).length;

  return (
    <div className={className}>
      <div
        role="group"
        aria-label={t(stripLabel(t(iv.title), passages.length))}
        className={cn("relative", size === "page" ? "h-10" : "h-7")}
        onMouseLeave={() => setActive(null)}
      >
        {/* the recording's length, as a rule the passages sit on */}
        <span aria-hidden className="absolute left-0 top-1/2 h-px bg-strong" style={{ width: pct(length) }} />
        {passages.map((p) => (
          <Link
            key={p.start}
            to={segmentHref(iv.slug, p.start)}
            aria-label={`${p.title}, ${timecode(p.start)}`}
            lang="en"
            onMouseEnter={() => setActive(p)}
            onFocus={() => setActive(p)}
            onBlur={() => setActive(null)}
            className="group/seg absolute inset-y-0"
            style={{ left: pct(p.start), width: pct(p.end - p.start) }}
          >
            <span
              aria-hidden
              className={cn(
                "absolute inset-y-0 left-0 right-[2px] min-w-px transition-colors",
                p.aboutAn
                  ? "bg-pine group-hover/seg:bg-pine-deep group-focus-visible/seg:bg-pine-deep"
                  : "bg-border group-hover/seg:bg-ink-muted group-focus-visible/seg:bg-ink-muted",
                active === p && (p.aboutAn ? "bg-pine-deep" : "bg-ink-muted")
              )}
            />
          </Link>
        ))}
      </div>

      {/* The readout: the passage under the pointer or focus, else a count.
          Kept to one line's height so the row doesn't jump. */}
      <p aria-hidden className="meta-label mt-2 flex min-h-[1.45em] items-baseline gap-3">
        {active ? (
          <>
            <span className="mono-label shrink-0 tabular-nums text-ink">{timecode(active.start)}</span>
            <span lang="en" className="truncate text-ink">
              {active.title}
            </span>
          </>
        ) : (
          t(passageSummary(passages.length, aboutAn))
        )}
      </p>
    </div>
  );
};

/** Hour marks under a column of strips drawn to `scale`. */
export const StripAxis = ({ scale, className }: { scale: number; className?: string }) => {
  const { t } = useLanguage();
  const hours = Array.from({ length: Math.floor(scale / 3600) + 1 }, (_, h) => h);
  return (
    <div aria-hidden className={cn("relative h-6 border-t border-strong", className)}>
      {hours.map((h) => (
        <span
          key={h}
          className={cn(
            "meta-label absolute top-1 whitespace-nowrap tabular-nums",
            h === 0 ? "" : h === hours.length - 1 ? "-translate-x-full" : "-translate-x-1/2"
          )}
          style={{ left: `${((h * 3600) / scale) * 100}%` }}
        >
          {h === 0 ? "0" : t({ en: `${h} hr`, vi: `${h} giờ` })}
        </span>
      ))}
    </div>
  );
};
