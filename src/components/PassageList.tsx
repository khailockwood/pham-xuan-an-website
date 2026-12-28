import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { mediaMissingLine, type Interview } from "@/content/interviews";
import { noIndexLine, passagesOf, showAllPassages, showFirstPassages, timecode } from "@/content/passages";
import { segmentHref } from "@/lib/ohms-highlights";

/** Passages listed before the rest are folded away. */
const PREVIEW = 4;

/**
 * One recording's index as a table of contents: each passage's timecode and
 * archival title, in recording order, linking into the recording at that
 * moment. The first few show; a button opens the rest. Every passage is set
 * the same way, so none is ranked above another.
 */
export const PassageList = ({ iv, className }: { iv: Interview; className?: string }) => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const listId = useId();
  const passages = passagesOf(iv);

  if (passages.length === 0) {
    return (
      <div className={className}>
        <p className="meta-label">{t(noIndexLine)}</p>
        {iv.mediaMissing && <p className="meta-label mt-1">{t(mediaMissingLine)}</p>}
      </div>
    );
  }

  const shown = open ? passages : passages.slice(0, PREVIEW);

  return (
    <div className={className}>
      <ol id={listId}>
        {shown.map((p) => (
          <li key={p.start} className="border-t border-border first:border-t-0">
            <Link to={segmentHref(iv.slug, p.start)} className="group grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-4 py-2">
              <span className="mono-label pt-0.5 text-ink-muted tabular-nums">{timecode(p.start)}</span>
              <span lang="en" className="text-body leading-snug text-ink transition-colors group-hover:text-pine">
                {p.title}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      {passages.length > PREVIEW && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((o) => !o)}
          className="mt-2 text-label text-pine transition-colors hover:text-pine-deep"
        >
          {t(open ? showFirstPassages(PREVIEW) : showAllPassages(passages.length))}
        </button>
      )}
    </div>
  );
};
