import { Link } from "react-router-dom";
import type { ExchangeEntry } from "../shared/schema";

function Quote({ e }: { e: ExchangeEntry }) {
  const pct = e.approvalPct;
  const up = pct === null || pct >= 50;
  return (
    <Link to={`/r/${e.slug}`} className="tape__item">
      <span className="tape__sym">{e.ticker}</span>
      <span className={up ? "tape__up" : "tape__down"} aria-hidden="true">
        {pct === null ? "–" : up ? "▲" : "▼"}
      </span>
      <span className="tape__pct">{pct === null ? "no votes yet" : `${pct}% approval`}</span>
    </Link>
  );
}

export default function TickerTape({ entries }: { entries: ExchangeEntry[] }) {
  if (entries.length === 0) return null;
  // Repeat short lists so the tape always overflows the viewport.
  const base = entries.length < 8 ? Array.from({ length: Math.ceil(8 / entries.length) }, () => entries).flat() : entries;
  const duration = Math.max(30, base.length * 5);

  return (
    <section className="tape no-print" aria-label="Exchange ticker: approval ratings of listed reports">
      <div className="tape__track" style={{ animationDuration: `${duration}s` }}>
        <div className="tape__run">
          {base.map((e, i) => (
            <Quote key={`a-${e.slug}-${i}`} e={e} />
          ))}
        </div>
        <div className="tape__run" aria-hidden="true">
          {base.map((e, i) => (
            <span key={`b-${e.slug}-${i}`} className="tape__item" tabIndex={-1}>
              <span className="tape__sym">{e.ticker}</span>
              <span className={e.approvalPct === null || e.approvalPct >= 50 ? "tape__up" : "tape__down"}>
                {e.approvalPct === null ? "–" : e.approvalPct >= 50 ? "▲" : "▼"}
              </span>
              <span className="tape__pct">{e.approvalPct === null ? "no votes yet" : `${e.approvalPct}% approval`}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
