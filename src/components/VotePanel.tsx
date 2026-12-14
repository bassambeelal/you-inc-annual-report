import { useState, type FormEvent } from "react";
import { api } from "../lib/api";
import { SHORT_DATE } from "../lib/useTitle";
import type { ReportView, Vote } from "../shared/schema";

const LABELS: Record<Vote, string> = { approve: "Approve", against: "Against", abstain: "Abstain" };

interface Props {
  view: ReportView;
  onUpdate: (v: ReportView) => void;
}

export default function VotePanel({ view, onUpdate }: Props) {
  const [choice, setChoice] = useState<Vote | null>(view.myVote);
  const [remark, setRemark] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { approve, against, abstain, total } = view.votes;
  const pct = (n: number) => (total ? (n / total) * 100 : 0);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!choice || busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await api.vote(view.slug, choice, remark);
      onUpdate(updated);
      setRemark("");
      setNotice(
        view.myVote ? "Your vote has been updated in the minutes." : "Thank you. Your vote has been entered into the minutes.",
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="vote" aria-labelledby="vote-h">
      <header className="report-section__head">
        <span className="report-section__num mono">§ 10</span>
        <h2 id="vote-h">Shareholder vote</h2>
      </header>

      <p className="vote__resolution">
        <span className="smallcaps">Resolution.</span> That the shareholders receive and approve the annual report of{" "}
        {view.report.companyName} for the fiscal year 2026.
      </p>

      <div className="vote__result">
        <p className="vote__pct">
          <span className="mono">{view.approvalPct === null ? "–" : `${view.approvalPct}%`}</span>
          <span className="smallcaps">approval</span>
        </p>
        <div className="meter" role="img" aria-label={`${approve} approve, ${against} against, ${abstain} abstain`}>
          <span className="meter__approve" style={{ width: `${pct(approve)}%` }} />
          <span className="meter__against" style={{ width: `${pct(against)}%` }} />
          <span className="meter__abstain" style={{ width: `${pct(abstain)}%` }} />
        </div>
        <dl className="vote__tally mono">
          <div>
            <dt>For</dt>
            <dd>{approve}</dd>
          </div>
          <div>
            <dt>Against</dt>
            <dd>{against}</dd>
          </div>
          <div>
            <dt>Abstain</dt>
            <dd>{abstain}</dd>
          </div>
        </dl>
      </div>

      <form className="vote__form no-print" onSubmit={submit}>
        <fieldset>
          <legend className="smallcaps">{view.myVote ? "Change your vote" : "Cast your vote"}</legend>
          <div className="vote__choices" role="radiogroup" aria-label="Your vote">
            {(Object.keys(LABELS) as Vote[]).map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={choice === v}
                className={`btn vote__choice vote__choice--${v}${choice === v ? " is-selected" : ""}`}
                onClick={() => setChoice(v)}
              >
                {LABELS[v]}
              </button>
            ))}
          </div>
        </fieldset>
        <label htmlFor="remark" className="vote__remark-label">
          Remark for the minutes <span className="muted">(optional)</span>
        </label>
        <div className="vote__remark-row">
          <input
            id="remark"
            type="text"
            value={remark}
            maxLength={140}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="One line, kindly put."
            autoComplete="off"
          />
          <span className="mono muted vote__count" aria-live="polite">
            {remark.length}/140
          </span>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="form-ok" role="status">
            {notice}
          </p>
        )}
        <button type="submit" className="btn btn--primary" disabled={!choice || busy}>
          {busy ? "Recording…" : view.myVote ? "Update my vote" : "Submit vote"}
        </button>
      </form>

      <div className="minutes">
        <h3 className="smallcaps">From the minutes</h3>
        {view.remarks.length === 0 ? (
          <p className="muted">No remarks yet. The floor is open.</p>
        ) : (
          <ol className="minutes__list">
            {view.remarks.map((r, i) => (
              <li key={i}>
                <p className="minutes__remark">&ldquo;{r.remark}&rdquo;</p>
                <p className="minutes__meta">
                  <span className={`minutes__vote minutes__vote--${r.vote}`}>{LABELS[r.vote]}</span>
                  <span aria-hidden="true"> &middot; </span>
                  <time dateTime={r.createdAt}>{SHORT_DATE.format(new Date(r.createdAt))}</time>
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
