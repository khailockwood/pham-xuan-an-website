import { useNavigate } from "react-router-dom";
import { LIFE, type Source } from "@/content/bibliography";
import { doubleRecord } from "@/content/bio";

/* The written record against his life, built to hold any number of sources.
 * His life is a rule from 1927 to 2006 with the double-record years marked on
 * it; each source is one square, stacked over its year of publication, so a
 * year with many sources simply grows a taller column. Every position is a
 * date already in the content files.
 *
 * The chart is a picture of the register beside it: the decade buttons and the
 * register itself carry the same facts as text, so the drawing is hidden from
 * assistive technology. Squares are still clickable for pointer users. */

const NOW = new Date().getFullYear();
const CELL = 10; // px per year, in viewBox units
const SQUARE = 8;
const GAP = 2;
const AXIS = 34; // room under the baseline for the decade labels
const LIFE_Y = 12; // the life rule sits above the columns

const recordYears = doubleRecord.map((r) => parseInt(r.year, 10));

export const PublicationChart = ({
  sources,
  decade,
}: {
  /** The sources to draw: the whole bibliography, not the filtered list. */
  sources: Source[];
  /** The decade selected in the register, if any, e.g. 1990. */
  decade: number | null;
}) => {
  const navigate = useNavigate();
  const years = sources.map((s) => Number(s.year)).filter(Number.isFinite);
  const start = Math.floor(Math.min(LIFE.born, ...years) / 10) * 10;
  const end = Math.max(NOW, ...years) + 1;
  const width = (end - start) * CELL;

  const columns = new Map<number, Source[]>();
  for (const s of sources) {
    const y = Number(s.year);
    if (!Number.isFinite(y)) continue;
    columns.set(y, [...(columns.get(y) ?? []), s]);
  }
  const tallest = Math.max(1, ...[...columns.values()].map((c) => c.length));
  const stack = tallest * (SQUARE + GAP);
  const base = LIFE_Y + 22 + stack; // baseline the squares sit on
  const height = base + AXIS;
  const x = (year: number) => (year - start) * CELL;
  const inDecade = (y: number) => decade === null || (y >= decade && y < decade + 10);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full" aria-hidden="true" role="presentation">
      {/* his life, with the double-record years */}
      <line x1={x(LIFE.born)} x2={x(LIFE.died)} y1={LIFE_Y} y2={LIFE_Y} className="stroke-ink" strokeWidth={1} />
      {recordYears.map((y) => (
        <line key={y} x1={x(y)} x2={x(y)} y1={LIFE_Y - 5} y2={LIFE_Y + 5} className="stroke-pine" strokeWidth={1.5} />
      ))}
      {[LIFE.born, LIFE.died].map((y) => (
        <line key={y} x1={x(y)} x2={x(y)} y1={LIFE_Y - 5} y2={LIFE_Y + 5} className="stroke-ink" strokeWidth={1} />
      ))}

      {/* baseline and decades */}
      <line x1={0} x2={width} y1={base + 0.5} y2={base + 0.5} className="stroke-strong" strokeWidth={1} />
      {Array.from({ length: Math.ceil((end - start) / 10) }, (_, i) => start + i * 10).map((d) => (
        <g key={d}>
          <line x1={x(d)} x2={x(d)} y1={base} y2={base + 6} className="stroke-strong" strokeWidth={1} />
          <text x={x(d) + 2} y={base + 22} className="fill-ink-muted" fontSize={11} fontFamily="IBM Plex Sans, system-ui, sans-serif">
            {d}
          </text>
        </g>
      ))}

      {/* one square per source, stacked over its year */}
      {[...columns.entries()].map(([year, list]) =>
        list.map((s, i) => (
          <rect
            key={s.slug}
            x={x(year) + (CELL - SQUARE) / 2}
            y={base - (i + 1) * (SQUARE + GAP)}
            width={SQUARE}
            height={SQUARE}
            className={`cursor-pointer transition-colors hover:fill-pine-deep ${inDecade(year) ? "fill-pine" : "fill-strong"}`}
            onClick={() => navigate(`/bibliography/${s.slug}`)}
          >
            <title>{`${s.title}, ${s.author}, ${s.year}`}</title>
          </rect>
        ))
      )}
    </svg>
  );
};
