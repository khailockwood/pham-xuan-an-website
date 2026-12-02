import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageTitle } from "@/hooks/use-page-title";
import {
  bioBody,
  bioIntro,
  doubleRecord,
  lifeDates,
  recordHeads,
  recordModes,
  sidePassages,
  twoNames,
  type PassageRef,
  type RecordSide,
} from "@/content/bio";
import { interviews } from "@/content/interviews";
import { timecode } from "@/content/passages";
import { segmentHref, segmentsOf } from "@/lib/ohms-highlights";
import { cn } from "@/lib/utils";

/* His own face, from the McMorris footage: the poster frame of the homepage
   loop. The only photograph used on this page, and it is of him. */
const PORTRAIT = "/media/hero-mcmorris.jpg";

/* One chronology on a spine, two equal columns. Choosing a side adds a
   sentence or two under each of that side's entries; "Both sides" keeps the
   short lines. The other side is never hidden or set back. */
const SPINE = "md:grid-cols-[minmax(0,1fr)_5.5rem_minmax(0,1fr)]";

/** An indexed passage, resolved against the recording's own index. */
const resolve = (ref: PassageRef) => {
  const iv = interviews.find((i) => i.slug === ref.slug);
  const seg = iv && segmentsOf(iv).find((s) => s.time === ref.time);
  return iv && seg ? { speaker: iv.interviewee, title: seg.title, href: segmentHref(ref.slug, ref.time), time: ref.time } : null;
};

const AboutPxa = () => {
  const { t } = useLanguage();
  usePageTitle({ en: "Phạm Xuân Ẩn", vi: "Phạm Xuân Ẩn" });
  const [mode, setMode] = useState<RecordSide>("both");
  const active = recordModes.find((m) => m.side === mode)!;

  /** One side's passages from the recordings, under that side of the spine. */
  const Passages = ({ side }: { side: "seen" | "also" }) => {
    const group = sidePassages[side];
    const list = group.refs.map(resolve).filter((p): p is NonNullable<ReturnType<typeof resolve>> => p !== null);
    return (
      <div>
        <h3 className="border-b border-strong pb-2 font-display text-lead text-ink">{t(group.heading)}</h3>
        <ul>
          {list.map((p) => (
            <li key={p.href}>
              <Link to={p.href} className="group grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-border py-3">
                <span>
                  <span lang="en" className="block text-body leading-snug text-ink transition-colors group-hover:text-pine">
                    {p.title}
                  </span>
                  <span className="meta-label mt-0.5 block">{p.speaker}</span>
                </span>
                <span className="mono-label pt-1 text-ink-muted tabular-nums">{timecode(p.time)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <>
      {/* ---------- Who he was ---------- */}
      <header className="container grid gap-x-14 gap-y-10 pb-section pt-section lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <h1 className="max-w-[18em] text-balance font-display text-title">
            {t({
              en: "Phạm Xuân Ẩn reported the war for Time while serving as an intelligence officer for Hanoi",
              // TODO: verify VI
              vi: "Phạm Xuân Ẩn đưa tin chiến tranh cho Time, đồng thời là sĩ quan tình báo cho Hà Nội",
            })}
          </h1>
          <dl className="meta-label mt-5 space-y-0.5">
            {lifeDates.map((d) => (
              <div key={d.label.en} className="flex gap-1.5">
                <dt>{t(d.label)}</dt>
                <dd>{t(d.value)}</dd>
              </div>
            ))}
          </dl>
          <p className="prose-measure mt-8 text-pretty font-display text-lead leading-relaxed text-ink-soft">{t(bioIntro)}</p>
        </div>

        <figure>
          <img
            src={PORTRAIT}
            alt={t({
              en: "Phạm Xuân Ẩn speaking, around 2005",
              // TODO: verify VI
              vi: "Phạm Xuân Ẩn đang nói chuyện, khoảng năm 2005",
            })}
            width={704}
            height={528}
            className="aspect-[4/3] w-full border border-border object-cover object-[50%_22%] grayscale"
          />
          <figcaption className="meta-label mt-2">
            {t({ en: "A frame from Sean McMorris's filmed interview, around 2005", vi: "Một khung hình từ cuộc phỏng vấn do Sean McMorris quay, khoảng năm 2005" })}
          </figcaption>
        </figure>
      </header>

      <div className="container grid gap-x-14 gap-y-10 border-t border-border pt-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="prose-measure space-y-6 text-ink-soft">
          {t(bioBody)
            .split("\n\n")
            .map((p, i) => (
              <p key={i}>{p}</p>
            ))}
        </div>

        {/* The two names he worked under, set side by side. */}
        <dl className="grid grid-cols-2 self-start border-t border-ink">
          {twoNames.map((n, i) => (
            <div key={n.name} className={cn("py-5", i === 0 ? "border-r border-border pr-5" : "pl-5")}>
              <dt className="font-display text-sub leading-tight">{n.name}</dt>
              <dd className="mt-2 text-body">{t(n.role)}</dd>
              <dd className="meta-label mt-1">{t(n.for)}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* ---------- The double record, read from either side ---------- */}
      <section aria-labelledby="record-h" className="container py-section lg:py-section-lg">
        <h2 id="record-h" className="max-w-[16em] text-balance font-display text-head">
          {t({ en: "Reporter and intelligence officer, at the same time", vi: "Phóng viên và sĩ quan tình báo, cùng một lúc" })}
        </h2>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <div role="group" aria-label={t({ en: "Read the record", vi: "Đọc hồ sơ" })} className="inline-flex self-start border border-strong">
            {recordModes.map((m) => (
              <button
                key={m.side}
                type="button"
                aria-pressed={mode === m.side}
                onClick={() => setMode(m.side)}
                className={cn(
                  "border-l border-strong px-4 py-2.5 text-label transition-colors first:border-l-0",
                  mode === m.side ? "bg-ink text-paper" : "text-ink-soft hover:text-pine"
                )}
              >
                {t(m.label)}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="meta-label">
            {t(active.note)}
          </p>
        </div>

        {/* Small screens, and the reading order for assistive technology at
            every size: the chosen side first, or both lists in turn. */}
        <div className="mt-stack grid gap-10 sm:grid-cols-2 md:sr-only">
          {(["seen", "also"] as const)
            .filter((side) => mode === "both" || mode === side)
            .map((side) => (
              <div key={side}>
                <h3 className="mb-4 border-b border-strong pb-2 font-display text-lead">{t(recordHeads[side])}</h3>
                <dl className="grid grid-cols-[3.75rem_1fr] gap-x-4 gap-y-3">
                  {doubleRecord
                    .filter((r) => r[side])
                    .map((r) => (
                      <div key={r.year} className="contents">
                        <dt className="font-display text-lead leading-snug tabular-nums text-ink-muted">{r.year}</dt>
                        <dd className="text-pretty text-body text-ink-soft">
                          {t(r[side]!)}
                          {mode === side && r[`${side}More`] && (
                            <span className="mt-1.5 block text-label text-ink-muted">{t(r[`${side}More`]!)}</span>
                          )}
                        </dd>
                      </div>
                    ))}
                </dl>
              </div>
            ))}
        </div>

        {/* The spine: one chronology, entries hanging off the years to the side
            they belong to. The side being read takes more of the width. */}
        <div className="mt-stack hidden md:block" aria-hidden="true">
          <div className={cn("grid items-end gap-x-8 border-b border-border pb-3", SPINE)}>
            <h3 className={cn("text-right font-display text-lead", mode === "seen" ? "text-ink" : "text-ink-muted")}>{t(recordHeads.seen)}</h3>
            <span />
            <h3 className={cn("font-display text-lead", mode === "also" ? "text-ink" : "text-ink-muted")}>{t(recordHeads.also)}</h3>
          </div>

          {doubleRecord.map((r) => {
            const lit = (mode === "seen" && r.seen) || (mode === "also" && r.also) || (mode === "both" && r.seen && r.also);
            return (
              <div key={r.year} className={cn("grid min-h-[5.75rem] items-center gap-x-8", SPINE)}>
                <div className="py-3 text-right">
                  {r.seen && <p className="text-pretty text-body leading-snug text-ink-soft">{t(r.seen)}</p>}
                  {mode === "seen" && r.seenMore && (
                    <p className="ml-auto mt-1.5 max-w-[30rem] text-pretty text-label text-ink-muted">{t(r.seenMore)}</p>
                  )}
                </div>
                <div className="relative flex items-center justify-center self-stretch">
                  <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-ink/25" />
                  <span className={cn("relative bg-paper px-2.5 font-display text-sub leading-none tabular-nums transition-colors", lit ? "text-pine" : "text-ink")}>
                    {r.year}
                  </span>
                </div>
                <div className="py-3">
                  {r.also && <p className="text-pretty text-body leading-snug text-ink-soft">{t(r.also)}</p>}
                  {mode === "also" && r.alsoMore && (
                    <p className="mt-1.5 max-w-[30rem] text-pretty text-label text-ink-muted">{t(r.alsoMore)}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* ---------- Both sides, in the recordings ----------
            Under each side of the spine, the passages in which the people who
            knew him speak to it. Each opens the recording at that moment. */}
        <div className="mt-section">
          <h2 className="font-display text-sub">{t({ en: "Both sides, in the recordings", vi: "Cả hai mặt, trong các bản ghi" })}</h2>
          <p className="meta-label mt-1 max-w-[40rem]">
            {t({
              en: "Passages from the interviews' own indexes, grouped by the project. Each opens the recording at that moment.",
              // TODO: verify VI
              vi: "Các đoạn lấy từ chỉ mục của chính các cuộc phỏng vấn, do dự án sắp xếp theo nhóm. Mỗi đoạn mở bản ghi tại đúng thời điểm đó.",
            })}
          </p>
          <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-x-8">
            <Passages side="seen" />
            <Passages side="also" />
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutPxa;
