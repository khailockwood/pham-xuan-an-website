import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageTitle } from "@/hooks/use-page-title";
import {
  AN,
  durationSeconds,
  lengthInWords,
  recordedOn,
  voiceNotes,
  voices,
  type Interview,
} from "@/content/interviews";
import { interviewsDek, resultCount } from "@/content/project";
import { matchingPassages, snippetSource, ui } from "@/content/site";
import { segmentHref, segmentsOf } from "@/lib/ohms-highlights";
import { timecode } from "@/content/passages";
import { fold, loadSearchIndex, matchPassages, queryWords, type PassageHit, type SearchIndex } from "@/lib/passage-search";
import { Input } from "@/components/ui/input";
import { PassageList } from "@/components/PassageList";

/* Same order as the homepage: Ẩn's own recordings first, then everyone else,
   each group by surname, so no voice is ranked by medium or by date. A voice
   with no indexed recording yet (Berman, December 2026) goes to the bottom
   (owner): its rows have no passages to list, and it rejoins its place once
   an index is published. */
const surname = (name: string) => name.split(" ").pop() ?? name;
const indexed = (v: (typeof voices)[number]) => v.recordings.some((iv) => segmentsOf(iv).length > 0);
const ordered = [...voices].sort(
  (a, b) =>
    Number(indexed(b)) - Number(indexed(a)) ||
    Number(b.withAn) - Number(a.withAn) ||
    surname(a.name).localeCompare(surname(b.name))
);

/** Names and titles a search can match for one recording, in both languages,
 *  folded for case and diacritics. What is said in each passage is matched
 *  separately, from the search file (see src/lib/passage-search.ts). */
const haystack = (iv: Interview) => {
  const note = voiceNotes[iv.interviewee === AN ? iv.interviewer : iv.interviewee];
  return fold(
    [
      iv.interviewee,
      AN,
      iv.interviewer,
      iv.title.en,
      iv.title.vi,
      note?.relation.en,
      note?.relation.vi,
      note?.subject.en,
      note?.subject.vi,
      ...segmentsOf(iv).map((s) => s.title),
    ].join(" ")
  );
};
const index = new Map(voices.flatMap((v) => v.recordings).map((iv) => [iv.slug, haystack(iv)]));

type Status = "idle" | "loading" | "ready" | "failed";

/** One matched passage: its time, its index title, and the words around the match. */
const Hit = ({ slug, hit }: { slug: string; hit: PassageHit }) => {
  const { t } = useLanguage();
  return (
    <li className="border-t border-border py-3 first:border-t-0">
      <Link to={segmentHref(slug, hit.time)} className="group grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-4">
        <span className="mono-label pt-0.5 text-ink-muted tabular-nums">{timecode(hit.time)}</span>
        <span>
          <span lang="en" className="block font-display text-body leading-snug text-ink transition-colors group-hover:text-pine">
            {hit.title}
          </span>
          {hit.snippet && hit.snippet.field !== "h" && (
            <span className="mt-1 block text-label text-ink-soft">
              <span className="sr-only">{t(snippetSource[hit.snippet.field])}: </span>
              <span lang="en">
                {hit.snippet.before}
                <mark className="bg-pine/15 text-ink">{hit.snippet.match}</mark>
                {hit.snippet.after}
              </span>
            </span>
          )}
        </span>
      </Link>
    </li>
  );
};

const Interviews = () => {
  const { t } = useLanguage();
  usePageTitle({ en: "Interviews", vi: "Phỏng vấn" });
  /* The search lives in the URL (?q=), so a search can be shared or cited and
     survives a refresh. */
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const setQ = (value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set("q", value);
        else next.delete("q");
        return next;
      },
      { replace: true }
    );
  const [text, setText] = useState<SearchIndex | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  /* The passage text is fetched the first time anyone types. */
  useEffect(() => {
    if (!q || status !== "idle") return;
    setStatus("loading");
    loadSearchIndex()
      .then((idx) => {
        setText(idx);
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, [q, status]);

  const words = useMemo(() => queryWords(q), [q]);

  /* A recording matches when every word is in its names and titles, or when
     at least one of its passages holds every word. */
  const groups = useMemo(() => {
    return ordered
      .map((v) => ({
        ...v,
        recordings: v.recordings
          .map((iv) => ({
            iv,
            hits: text && iv.ohmsXml ? matchPassages(text[iv.ohmsXml] ?? [], words) : [],
          }))
          .filter(({ iv, hits }) => words.every((w) => index.get(iv.slug)!.includes(w)) || hits.length > 0),
      }))
      .filter((v) => v.recordings.length > 0);
  }, [words, text]);
  const shown = groups.reduce((n, g) => n + g.recordings.length, 0);

  return (
    <div className="container py-section lg:py-section-lg">
      <h1 className="font-display text-title">{t({ en: "Interviews", vi: "Phỏng vấn" })}</h1>
      <p className="prose-measure mt-5 font-display text-lead text-ink-soft">{t(interviewsDek)}</p>

      <div className="mt-stack grid gap-x-10 gap-y-5 border-y border-border py-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <label htmlFor="interview-search" className="meta-label mb-2 block">
            {t(ui.searchLabel)}
          </label>
          <div className="relative">
            <Search size={16} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <Input
              id="interview-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t(ui.search)}
              aria-describedby="interview-search-scope"
              className="border-strong bg-background pl-9"
            />
          </div>
          {/* What the search covers sits under the box it describes. */}
          <p id="interview-search-scope" className="meta-label mt-2">
            {t(ui.searchScope)}
          </p>
          <p role="status" className="meta-label mt-1">
            {!q ? "" : status === "loading" ? t(ui.searchLoading) : t(resultCount(shown))}
            {status === "failed" && <span className="mt-1 block">{t(ui.searchFailed)}</span>}
          </p>
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="prose-measure mt-10 text-ink-soft">{t(ui.noResults)}</p>
      ) : (
        <>
          {groups.map((v) => {
            const note = voiceNotes[v.name];
            const heading = v.withAn
              ? t({ en: `${AN}, interviewed by ${v.name}`, vi: `${AN}, do ${v.name} phỏng vấn` })
              : v.name;
            return (
              <section key={v.name} aria-label={heading} className="mt-10 border-t border-strong pt-6 lg:mt-12">
                <h2 className="max-w-[24em] text-balance font-display text-sub">{heading}</h2>
                {note && <p className="meta-label mt-1 max-w-[38rem]">{t(note.relation)}</p>}

                <ul className="mt-5">
                  {v.recordings.map(({ iv, hits }) => (
                    <li
                      key={iv.slug}
                      className="grid gap-x-10 gap-y-3 border-t border-border py-5 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
                    >
                      <div>
                        <Link
                          to={`/interviews/${iv.slug}`}
                          className="font-display text-lead leading-snug text-ink transition-colors hover:text-pine"
                        >
                          <span className="sr-only">{t(iv.title)}, </span>
                          {iv.part
                            ? t({ en: `Part ${iv.part}`, vi: `Phần ${iv.part}` })
                            : t({ en: "The interview", vi: "Cuộc phỏng vấn" })}
                        </Link>
                        <dl className="meta-label mt-1 flex flex-wrap gap-x-5 gap-y-0.5">
                          <div>
                            <dt className="sr-only">{t(ui.date)}</dt>
                            <dd>{t(recordedOn(iv))}</dd>
                          </div>
                          <div>
                            <dt className="sr-only">{t(ui.duration)}</dt>
                            <dd className="tabular-nums">{t(lengthInWords(durationSeconds(iv.duration)))}</dd>
                          </div>
                        </dl>
                      </div>
                      {/* A search shows the passages it matched; otherwise the
                          recording's own index, as a table of contents. */}
                      {hits.length > 0 ? (
                        <div>
                          <p className="meta-label">{t(matchingPassages(hits.length))}</p>
                          <ul className="mt-1">
                            {hits.map((h) => (
                              <Hit key={h.time} slug={iv.slug} hit={h} />
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <PassageList iv={iv} />
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
};

export default Interviews;
