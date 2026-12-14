import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { rememberReport } from "../lib/identity";
import { useTitle } from "../lib/useTitle";
import {
  AGENDA_LENGTH,
  FIRST_QUESTION,
  MAX_ANSWER_CHARS,
  TOPIC_LABELS,
  type HistoryItem,
  type Topic,
} from "../shared/schema";

interface Item {
  q: string;
  topic: Topic;
  a: string;
}

const STORAGE_KEY = "youinc.meeting";
const PASS_ANSWER = "(The member passed on this item.)";

const LOADING_STEPS = [
  "Auditors reviewing the books…",
  "Drafting the CEO letter…",
  "Reconciling key metrics…",
  "Assessing risk factors…",
  "Writing down the write-offs…",
  "Obtaining the auditor’s signature…",
];

function loadSaved(): { items: Item[]; index: number } | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!Array.isArray(data.items) || data.items.length === 0) return null;
    return { items: data.items, index: Math.min(Number(data.index) || 0, data.items.length - 1) };
  } catch {
    return null;
  }
}

function toHistory(items: Item[]): HistoryItem[] {
  return items.map(({ q, a, topic }) => ({ q, a: a.trim(), topic }));
}

export default function Meeting() {
  useTitle("The board meeting");
  const navigate = useNavigate();
  const saved = useRef(loadSaved());

  const [items, setItems] = useState<Item[]>(
    () => saved.current?.items ?? [{ q: FIRST_QUESTION, topic: "intro", a: "" }],
  );
  const [index, setIndex] = useState(() => saved.current?.index ?? 0);
  const [draft, setDraft] = useState(() => saved.current?.items[saved.current.index]?.a ?? "");
  const [busy, setBusy] = useState<"idle" | "asking" | "filing">("idle");
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Persist progress for this tab so a refresh doesn't lose the meeting.
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ items, index }));
    } catch {
      /* ignore */
    }
  }, [items, index]);

  useEffect(() => {
    if (busy === "idle") textareaRef.current?.focus();
  }, [index, busy]);

  useEffect(() => {
    if (busy !== "filing") return;
    window.scrollTo(0, 0);
    setStep(0);
    const t = setInterval(() => setStep((s) => Math.min(s + 1, LOADING_STEPS.length - 1)), 4500);
    return () => clearInterval(t);
  }, [busy]);

  const current = items[index];

  const fileReport = useCallback(
    async (finalItems: Item[]) => {
      setBusy("filing");
      setError(null);
      try {
        const { slug } = await api.createReport(toHistory(finalItems));
        try {
          sessionStorage.removeItem(STORAGE_KEY);
        } catch {
          /* ignore */
        }
        const view = await api.getReport(slug).catch(() => null);
        if (view) rememberReport({ slug, companyName: view.report.companyName, ticker: view.report.ticker });
        navigate(`/r/${slug}`, { replace: true });
      } catch (err) {
        setBusy("idle");
        setError((err as Error).message);
      }
    },
    [navigate],
  );

  async function submit(answer: string) {
    const a = answer.trim();
    if (!a || busy !== "idle") return;
    setError(null);

    const unchanged = items[index].a.trim() === a;
    const updated = items.map((it, i) => (i === index ? { ...it, a } : it));

    // Revisiting an earlier answer without changes: just move forward.
    if (unchanged && index + 1 < items.length) {
      setItems(updated);
      setIndex(index + 1);
      setDraft(updated[index + 1].a);
      return;
    }

    const kept = updated.slice(0, index + 1);
    setItems(kept);

    if (index + 1 >= AGENDA_LENGTH) {
      await fileReport(kept);
      return;
    }

    setBusy("asking");
    try {
      const next = await api.interview(toHistory(kept));
      if (next.done) {
        await fileReport(kept);
        return;
      }
      setItems([...kept, { q: next.question, topic: next.topic ?? "wins", a: "" }]);
      setIndex(index + 1);
      setDraft("");
      setBusy("idle");
      headingRef.current?.focus();
    } catch (err) {
      setBusy("idle");
      setError((err as Error).message);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void submit(draft);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void submit(draft);
    }
  }

  function back() {
    if (index === 0 || busy !== "idle") return;
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, a: draft } : it)));
    setIndex(index - 1);
    setDraft(items[index - 1].a);
    setError(null);
  }

  function restart() {
    if (!window.confirm("Start the meeting over? Your answers in this tab will be cleared.")) return;
    setItems([{ q: FIRST_QUESTION, topic: "intro", a: "" }]);
    setIndex(0);
    setDraft("");
    setError(null);
  }

  if (busy === "filing") {
    return (
      <section className="filing page-width" aria-live="polite" aria-busy="true">
        <p className="kicker smallcaps">Meeting adjourned</p>
        <h1 className="filing__title">Your report is being filed.</h1>
        <ol className="filing__steps">
          {LOADING_STEPS.map((s, i) => (
            <li key={s} className={i < step ? "is-done" : i === step ? "is-active" : ""}>
              <span className="filing__mark" aria-hidden="true">
                {i < step ? "✓" : i === step ? "•" : ""}
              </span>
              {s}
            </li>
          ))}
        </ol>
        <p className="muted filing__note">This usually takes 15 to 30 seconds. Please keep this tab open.</p>
      </section>
    );
  }

  const progress = ((index + (busy === "asking" ? 1 : 0)) / AGENDA_LENGTH) * 100;

  return (
    <section className="meeting page-width">
      {index === 0 && (
        <aside className="privacy-note" aria-label="Privacy note">
          <p className="smallcaps">Before we begin</p>
          <p>
            Your answers are used only to write your report. Reports are unlisted, link-only, until you choose to list them on
            the Exchange, and you can delete yours at any time. Please leave out anything you wouldn&rsquo;t want in print.
          </p>
        </aside>
      )}

      <div className="meeting__bar">
        <p className="meeting__agenda smallcaps" aria-live="polite">
          Agenda item {index + 1} of {AGENDA_LENGTH}
          <span className="meeting__topic"> &middot; {TOPIC_LABELS[current.topic]}</span>
        </p>
        <div
          className="meeting__progress"
          role="progressbar"
          aria-label="Meeting progress"
          aria-valuemin={0}
          aria-valuemax={AGENDA_LENGTH}
          aria-valuenow={index}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      <form className="meeting__form" onSubmit={onSubmit}>
        <h1 className="meeting__question" ref={headingRef} tabIndex={-1}>
          <label htmlFor="answer">{current.q}</label>
        </h1>

        <textarea
          id="answer"
          ref={textareaRef}
          className="meeting__answer"
          value={draft}
          onChange={(e) => setDraft(e.target.value.slice(0, MAX_ANSWER_CHARS))}
          onKeyDown={onKeyDown}
          rows={5}
          maxLength={MAX_ANSWER_CHARS}
          placeholder="Speak freely. The minutes are kind."
          disabled={busy !== "idle"}
          aria-describedby="answer-help"
        />

        <div className="meeting__help" id="answer-help">
          <span>
            Press <kbd>Enter</kbd> to submit, <kbd>Shift</kbd>+<kbd>Enter</kbd> for a new line.
          </span>
          <span className="mono">
            {draft.length}/{MAX_ANSWER_CHARS}
          </span>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="meeting__actions">
          <button type="button" className="btn btn--ghost" onClick={back} disabled={index === 0 || busy !== "idle"}>
            &larr; Back
          </button>
          {index > 0 && (
            <button
              type="button"
              className="btn btn--link"
              onClick={() => void submit(PASS_ANSWER)}
              disabled={busy !== "idle"}
            >
              Pass on this item
            </button>
          )}
          <button type="submit" className="btn btn--primary" disabled={!draft.trim() || busy !== "idle"}>
            {busy === "asking"
              ? "The chair is conferring…"
              : index + 1 === AGENDA_LENGTH
                ? "Adjourn and file the report"
                : "Next item →"}
          </button>
        </div>
      </form>

      <p className="meeting__foot muted">
        {index > 0 ? (
          <button type="button" className="btn btn--link" onClick={restart}>
            Start over
          </button>
        ) : (
          <Link to="/">Return to the Exchange</Link>
        )}
      </p>
    </section>
  );
}
