import type { Report } from "../shared/schema";

/** Horizontal bar chart in plain inline SVG, scored 1–10. */
export default function SegmentChart({ segments }: { segments: Report["segments"] }) {
  const rowH = 34;
  const labelW = 120;
  const chartW = 380;
  const scoreW = 44;
  const top = 22;
  const width = labelW + chartW + scoreW;
  const height = top + segments.length * rowH + 6;
  const x = (v: number) => labelW + (v / 10) * chartW;

  return (
    <figure className="segchart">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-labelledby="segchart-title segchart-desc"
        preserveAspectRatio="xMinYMin meet"
      >
        <title id="segchart-title">Segment performance, scored out of 10</title>
        <desc id="segchart-desc">{segments.map((s) => `${s.name}: ${s.score} out of 10`).join("; ")}</desc>

        {[0, 2, 4, 6, 8, 10].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={top - 6} y2={height - 4} className="segchart__grid" />
            <text x={x(t)} y={top - 10} textAnchor="middle" className="segchart__tick">
              {t}
            </text>
          </g>
        ))}

        {segments.map((s, i) => {
          const y = top + i * rowH;
          return (
            <g key={s.name + i}>
              <text x={labelW - 12} y={y + rowH / 2 + 5} textAnchor="end" className="segchart__label">
                {s.name}
              </text>
              <rect x={labelW} y={y + 8} width={x(s.score) - labelW} height={rowH - 16} className="segchart__bar" />
              <text x={labelW + chartW + scoreW - 4} y={y + rowH / 2 + 5} textAnchor="end" className="segchart__score">
                {s.score.toFixed(1)}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="footnote">Scores are management&rsquo;s own estimates, out of 10. Unaudited.</figcaption>
    </figure>
  );
}
