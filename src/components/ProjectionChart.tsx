import { useMemo, useRef, useState } from "react";
import type { Analysis } from "../types";
import { money } from "../lib/format";

interface Props {
  projection: Analysis["projection"];
  currency: string;
}

const W = 720;
const H = 300;
const PAD = { top: 20, right: 96, bottom: 32, left: 64 };

/** Round a magnitude up to a clean axis bound (1/2/2.5/5 × 10^n). */
function niceCeil(v: number): number {
  if (v === 0) return 1;
  const exp = Math.floor(Math.log10(Math.abs(v)));
  const base = Math.pow(10, exp);
  for (const m of [1, 2, 2.5, 5, 10]) {
    if (m * base >= Math.abs(v)) return Math.sign(v) * m * base;
  }
  return v;
}

export function ProjectionChart({ projection, currency }: Props) {
  const years = projection.years;
  const [active, setActive] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const { xFor, yFor, ticks, yMin } = useMemo(() => {
    const values = years.map((y) => y.net_worth);
    const rawMax = Math.max(...values, 0);
    const rawMin = Math.min(...values, 0);
    const yMax = niceCeil(rawMax * 1.05);
    const yMin = rawMin < 0 ? niceCeil(rawMin * 1.05) : 0;
    const innerW = W - PAD.left - PAD.right;
    const innerH = H - PAD.top - PAD.bottom;
    const xFor = (i: number) =>
      PAD.left + (innerW * i) / Math.max(years.length - 1, 1);
    const yFor = (v: number) =>
      PAD.top + innerH - (innerH * (v - yMin)) / (yMax - yMin || 1);
    const tickCount = 4;
    const ticks = Array.from(
      { length: tickCount + 1 },
      (_, i) => yMin + ((yMax - yMin) * i) / tickCount,
    );
    return { xFor, yFor, ticks, yMin, yMax };
  }, [years]);

  const linePath = years
    .map((y, i) => `${i === 0 ? "M" : "L"}${xFor(i)},${yFor(y.net_worth)}`)
    .join(" ");
  const areaPath = `${linePath} L${xFor(years.length - 1)},${yFor(Math.max(yMin, 0))} L${xFor(0)},${yFor(Math.max(yMin, 0))} Z`;

  const last = years[years.length - 1];

  function pickNearest(clientX: number) {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * W;
    let best = 0;
    let bestDist = Infinity;
    years.forEach((_, i) => {
      const d = Math.abs(xFor(i) - px);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setActive(best);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") {
      setActive((a) => Math.min((a ?? -1) + 1, years.length - 1));
      e.preventDefault();
    } else if (e.key === "ArrowLeft") {
      setActive((a) => Math.max((a ?? years.length) - 1, 0));
      e.preventDefault();
    } else if (e.key === "Escape") {
      setActive(null);
    }
  }

  const a = active !== null ? years[active] : null;

  return (
    <div className="chart-wrap">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Projected net worth over 10 years, ending at ${money(last.net_worth, currency)}`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerMove={(e) => pickNearest(e.clientX)}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
      >
        {/* gridlines + y ticks */}
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={yFor(t)}
              y2={yFor(t)}
              className="grid"
            />
            <text x={PAD.left - 8} y={yFor(t) + 4} className="tick" textAnchor="end">
              {money(t, currency, true)}
            </text>
          </g>
        ))}
        {/* x labels */}
        {years.map((y, i) =>
          i % 2 === 0 ? (
            <text key={i} x={xFor(i)} y={H - 8} className="tick" textAnchor="middle">
              {y.year_offset === 0 ? "Now" : `+${y.year_offset}y`}
            </text>
          ) : null,
        )}
        {/* baseline */}
        <line
          x1={PAD.left}
          x2={W - PAD.right}
          y1={yFor(Math.max(yMin, 0))}
          y2={yFor(Math.max(yMin, 0))}
          className="axis"
        />
        {/* area wash + line */}
        <path d={areaPath} className="area" />
        <path d={linePath} className="line" fill="none" />
        {/* crosshair */}
        {a && active !== null && (
          <line
            x1={xFor(active)}
            x2={xFor(active)}
            y1={PAD.top}
            y2={H - PAD.bottom}
            className="crosshair"
          />
        )}
        {/* active dot with surface ring */}
        {a && active !== null && (
          <>
            <circle cx={xFor(active)} cy={yFor(a.net_worth)} r={7} className="dot-ring" />
            <circle cx={xFor(active)} cy={yFor(a.net_worth)} r={5} className="dot" />
          </>
        )}
        {/* end marker + direct label (the endpoint is the story) */}
        <circle cx={xFor(years.length - 1)} cy={yFor(last.net_worth)} r={6} className="dot-ring" />
        <circle cx={xFor(years.length - 1)} cy={yFor(last.net_worth)} r={4} className="dot" />
        <text
          x={xFor(years.length - 1) + 10}
          y={yFor(last.net_worth) + 4}
          className="end-label"
        >
          {money(last.net_worth, currency, true)}
        </text>
        {/* max-width hit area is the whole svg via pointermove */}
      </svg>

      {a && active !== null && (
        <div className="tooltip" role="status">
          <div className="tooltip-title">
            {a.year_offset === 0 ? "Today" : `Year ${a.year_offset}`}
          </div>
          <div className="tooltip-row">
            <span className="tooltip-key" />
            <strong>{money(a.net_worth, currency)}</strong>
            <span className="tooltip-label">net worth</span>
          </div>
          <div className="tooltip-row sub">
            <span>{money(a.total_assets, currency)} assets</span>
          </div>
          <div className="tooltip-row sub">
            <span>{money(a.total_liabilities, currency)} liabilities</span>
          </div>
          <div className="tooltip-row sub">
            <span>{money(a.annual_cash_flow, currency)}/yr cash flow</span>
          </div>
        </div>
      )}

      <details className="year-table">
        <summary>Year-by-year table</summary>
        <table>
          <thead>
            <tr>
              <th>Year</th>
              <th>Net worth</th>
              <th>Assets</th>
              <th>Liabilities</th>
              <th>Cash flow</th>
            </tr>
          </thead>
          <tbody>
            {years.map((y) => (
              <tr key={y.year_offset}>
                <td>{y.year_offset === 0 ? "Now" : `+${y.year_offset}`}</td>
                <td>{money(y.net_worth, currency)}</td>
                <td>{money(y.total_assets, currency)}</td>
                <td>{money(y.total_liabilities, currency)}</td>
                <td>{money(y.annual_cash_flow, currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
