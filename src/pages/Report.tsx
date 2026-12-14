import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import OwnerBar from "../components/OwnerBar";
import SegmentChart from "../components/SegmentChart";
import VotePanel from "../components/VotePanel";
import { api, ApiError } from "../lib/api";
import { rememberReport } from "../lib/identity";
import { SHORT_DATE, useTitle } from "../lib/useTitle";
import type { ReportView } from "../shared/schema";
import NotFound from "./NotFound";

type State =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "error"; message: string }
  | { status: "ready"; view: ReportView };

const CONTENTS = [
  "Letter from the CEO",
  "Highlights",
  "Key metrics",
  "Segment performance",
  "Write-offs",
  "Research & development",
  "Risk factors",
  "Outlook 2027",
  "Independent auditor’s opinion",
  "Shareholder vote",
];

function Section({ n, title, page, children }: { n: number; title: string; page: number; children: ReactNode }) {
  const id = `s${n}`;
  return (
    <section className="report-section" aria-labelledby={id}>
      <header className="report-section__head">
        <span className="report-section__num mono">§ {n}</span>
        <h2 id={id}>{title}</h2>
        <span className="report-section__page mono" aria-hidden="true">
          p.&nbsp;{page}
        </span>
      </header>
      {children}
    </section>
  );
}

const paragraphs = (text: string) =>
  text
    .split(/\n{2,}|\n(?=[A-Z])/)
    .map((p) => p.trim())
    .filter(Boolean);

export default function ReportPage() {
  const { slug = "" } = useParams();
  const [state, setState] = useState<State>({ status: "loading" });

  const load = useCallback(() => {
    setState({ status: "loading" });
    api
      .getReport(slug)
      .then((view) => {
        setState({ status: "ready", view });
        if (view.isOwner) rememberReport({ slug, companyName: view.report.companyName, ticker: view.report.ticker });
      })
      .catch((err: Error) =>
        setState(err instanceof ApiError && err.status === 404 ? { status: "missing" } : { status: "error", message: err.message }),
      );
  }, [slug]);

  useEffect(load, [load]);

  const view = state.status === "ready" ? state.view : null;
  useTitle(
    view ? `${view.report.companyName} (${view.report.ticker}) — Annual Report 2026` : "Annual Report",
    view ? `"${view.report.tagline}" Read the annual report and cast your shareholder vote.` : undefined,
  );

  if (state.status === "missing") return <NotFound reportMissing />;

  if (state.status === "loading") {
    return (
      <div className="page-width state-page" aria-busy="true">
        <p className="state-note">Retrieving the filing from the archive&hellip;</p>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="page-width state-page" role="alert">
        <h1 className="section-title">The archive is not responding.</h1>
        <p>{state.message}</p>
        <button className="btn" onClick={load}>
          Try again
        </button>
      </div>
    );
  }

  const { report: r } = state.view;
  const setView = (v: ReportView) => setState({ status: "ready", view: v });
  const letter = paragraphs(r.ceoLetter);
  const opinion = paragraphs(r.auditorsOpinion);
  const signature = opinion.length > 1 && /hindsight/i.test(opinion[opinion.length - 1]) ? opinion.pop() : null;

  return (
    <div className="report-wrap">
      {state.view.isOwner && <OwnerBar view={state.view} onUpdate={setView} />}

      <article className="report page-width">
        <header className="cover">
          <div className="cover__top">
            <span className="smallcaps">Annual Report</span>
            <span className="mono">Ticker: {r.ticker}</span>
          </div>
          <div className="cover__body">
            <p className="cover__year mono">2026</p>
            <h1 className="cover__name">{r.companyName}</h1>
            <p className="cover__tagline">{r.tagline}</p>
          </div>
          <div className="cover__foot">
            <p>
              Annual Report 2026
              <br />
              <span className="muted">For the fiscal year ended 31 December 2026</span>
            </p>
            <nav className="contents" aria-label="Contents">
              <p className="smallcaps">Contents</p>
              <ol>
                {CONTENTS.map((c, i) => (
                  <li key={c}>
                    <a href={`#s${i + 1}`}>
                      <span>{c}</span>
                      <span className="contents__dots" aria-hidden="true" />
                      <span className="mono">{i + 2}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
          <p className="cover__filed muted">
            Filed {SHORT_DATE.format(new Date(state.view.createdAt))} &middot;{" "}
            {state.view.listed ? "Listed on the Exchange" : "Unlisted"}
          </p>
        </header>

        <Section n={1} title="Letter from the CEO" page={2}>
          <div className="letter">
            {letter.map((p, i) => (
              <p key={i} className={i === 0 && /^dear/i.test(p) ? "letter__salutation" : undefined}>
                {p}
              </p>
            ))}
          </div>
        </Section>

        <Section n={2} title="Highlights" page={3}>
          <ol className="highlights">
            {r.highlights.map((h, i) => (
              <li key={i}>
                <span className="highlights__num mono">{String(i + 1).padStart(2, "0")}</span>
                <span>{h}</span>
              </li>
            ))}
          </ol>
        </Section>

        <Section n={3} title="Key metrics" page={4}>
          <table className="ledger metrics">
            <caption className="sr-only">Key metrics for fiscal year 2026</caption>
            <thead>
              <tr>
                <th scope="col">Metric</th>
                <th scope="col" className="num">
                  FY 2026
                </th>
                <th scope="col" className="hide-sm">
                  Note
                </th>
              </tr>
            </thead>
            <tbody>
              {r.keyMetrics.map((m, i) => (
                <tr key={i}>
                  <th scope="row">
                    {m.label}
                    <sup className="mono">{i + 1}</sup>
                  </th>
                  <td className="num mono">{m.value}</td>
                  <td className="hide-sm muted">{m.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ol className="footnotes show-sm">
            {r.keyMetrics.map((m, i) => (
              <li key={i}>
                <sup className="mono">{i + 1}</sup> {m.note}
              </li>
            ))}
          </ol>
        </Section>

        <Section n={4} title="Segment performance" page={5}>
          <SegmentChart segments={r.segments} />
        </Section>

        <Section n={5} title="Write-offs" page={6}>
          <dl className="notes">
            {r.writeOffs.map((w, i) => (
              <div key={i} className="notes__item">
                <dt>
                  <span className="mono notes__ref">W{i + 1}</span> {w.title}
                </dt>
                <dd>{w.body}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section n={6} title="Research & development" page={7}>
          <dl className="notes">
            {r.rnd.map((w, i) => (
              <div key={i} className="notes__item">
                <dt>
                  <span className="mono notes__ref">R{i + 1}</span> {w.title}
                </dt>
                <dd>{w.body}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section n={7} title="Risk factors" page={8}>
          <ol className="risks">
            {r.riskFactors.map((risk, i) => (
              <li key={i}>{risk}</li>
            ))}
          </ol>
          <p className="footnote">Forward-looking statements are subject to change, weather and mood.</p>
        </Section>

        <Section n={8} title="Outlook 2027" page={9}>
          <p className="outlook">{r.outlook2027}</p>
        </Section>

        <Section n={9} title={"Independent auditor’s opinion"} page={10}>
          <blockquote className="opinion">
            {opinion.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <footer className="opinion__sig">{signature ?? "Hindsight & Partners, Chartered Accountants"}</footer>
          </blockquote>
        </Section>

        <div className="report-section report-section--vote" id="s10">
          <VotePanel view={state.view} onUpdate={setView} />
        </div>

        <footer className="report__colophon no-print">
          <p className="muted">
            Want one of these for your own year? <Link to="/meeting">Call your board meeting</Link>. It takes about three
            minutes.
          </p>
        </footer>
      </article>
    </div>
  );
}
