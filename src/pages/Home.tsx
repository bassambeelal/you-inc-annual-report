import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TickerTape from "../components/TickerTape";
import { api } from "../lib/api";
import { myReports, type MyReport } from "../lib/identity";
import { useTitle } from "../lib/useTitle";
import type { ExchangeEntry } from "../shared/schema";

type State = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; entries: ExchangeEntry[] };

function Approval({ pct }: { pct: number | null }) {
  if (pct === null) return <span className="muted">n/a</span>;
  return (
    <span className={pct >= 50 ? "up" : "down"}>
      <span aria-hidden="true">{pct >= 50 ? "▲ " : "▼ "}</span>
      {pct}%
    </span>
  );
}

export default function Home() {
  useTitle(null);
  const [state, setState] = useState<State>({ status: "loading" });
  const [mine] = useState<MyReport[]>(() => myReports());

  const load = useCallback(() => {
    setState({ status: "loading" });
    api
      .exchange()
      .then(({ entries }) => setState({ status: "ready", entries }))
      .catch((err: Error) => setState({ status: "error", message: err.message }));
  }, []);

  useEffect(load, [load]);

  const entries = state.status === "ready" ? state.entries : [];
  const featured = entries.slice(0, 3);

  return (
    <div className="home">
      <TickerTape entries={entries} />

      <section className="hero page-width">
        <p className="kicker smallcaps">The year-end edition</p>
        <h1 className="hero__title">Your year deserves an annual&nbsp;report.</h1>
        <p className="hero__standfirst">
          Sit down with the board for three minutes. Seven agenda items, one question at a time. We file the minutes as a
          proper corporate annual report for <em>You, Inc.</em>: CEO letter, key metrics, write-offs, risk factors and an
          auditor&rsquo;s opinion. Then your friends vote as shareholders.
        </p>
        <div className="hero__actions">
          <Link to="/meeting" className="btn btn--primary btn--large">
            Call the board meeting
          </Link>
          <span className="hero__aside">No sign-up. Printable. Unlisted until you say so.</span>
        </div>
      </section>

      <section className="howto page-width" aria-labelledby="howto-h">
        <h2 id="howto-h" className="section-label smallcaps">
          Order of business
        </h2>
        <ol className="howto__cols">
          <li>
            <span className="howto__num">I.</span>
            <h3>The meeting</h3>
            <p>The chair asks seven short questions about your 2026, from wins and setbacks to the people who mattered.</p>
          </li>
          <li>
            <span className="howto__num">II.</span>
            <h3>The filing</h3>
            <p>Our auditors turn your answers into an annual report, using only what you told them. Download it as a PDF.</p>
          </li>
          <li>
            <span className="howto__num">III.</span>
            <h3>The vote</h3>
            <p>Share the link. Friends approve, vote against or abstain, and leave a remark for the minutes.</p>
          </li>
        </ol>
      </section>

      {mine.length > 0 && (
        <section className="mine page-width" aria-labelledby="mine-h">
          <h2 id="mine-h" className="section-label smallcaps">
            Your filings
          </h2>
          <ul className="mine__list">
            {mine.map((m) => (
              <li key={m.slug}>
                <Link to={`/r/${m.slug}`}>
                  <span className="mono">{m.ticker}</span> {m.companyName}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="exchange page-width" id="exchange" aria-labelledby="exchange-h">
        <div className="exchange__head">
          <h2 id="exchange-h" className="section-title">
            The Exchange
          </h2>
          <p className="muted">Annual reports their owners chose to list publicly. Approval excludes abstentions.</p>
        </div>

        {state.status === "loading" && <p className="state-note">Opening the trading floor&hellip;</p>}

        {state.status === "error" && (
          <div className="state-note state-note--error" role="alert">
            <p>The Exchange is temporarily closed: {state.message}</p>
            <button className="btn" onClick={load}>
              Try again
            </button>
          </div>
        )}

        {state.status === "ready" && entries.length === 0 && (
          <p className="state-note">
            Trading is quiet. Nobody has listed a report yet. <Link to="/meeting">Be the first.</Link>
          </p>
        )}

        {featured.length > 0 && (
          <div className="featured">
            {featured.map((e, i) => (
              <article key={e.slug} className="featured__item">
                <p className="featured__meta">
                  <span className="mono">{e.ticker}</span>
                  <span>Exhibit {String.fromCharCode(65 + i)}</span>
                </p>
                <h3 className="featured__name">
                  <Link to={`/r/${e.slug}`}>{e.companyName}</Link>
                </h3>
                <p className="featured__tagline">&ldquo;{e.tagline}&rdquo;</p>
                <p className="featured__foot">
                  <Approval pct={e.approvalPct} /> <span className="muted">&middot; {e.votes} votes cast</span>
                </p>
              </article>
            ))}
          </div>
        )}

        {entries.length > 3 && (
          <table className="ledger exchange__table">
            <caption className="sr-only">All listed reports</caption>
            <thead>
              <tr>
                <th scope="col">Ticker</th>
                <th scope="col">Company</th>
                <th scope="col" className="hide-sm">
                  Motto
                </th>
                <th scope="col" className="num">
                  Approval
                </th>
              </tr>
            </thead>
            <tbody>
              {entries.slice(3).map((e) => (
                <tr key={e.slug}>
                  <td className="mono">{e.ticker}</td>
                  <td>
                    <Link to={`/r/${e.slug}`}>{e.companyName}</Link>
                  </td>
                  <td className="hide-sm muted">{e.tagline}</td>
                  <td className="num mono">
                    <Approval pct={e.approvalPct} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
