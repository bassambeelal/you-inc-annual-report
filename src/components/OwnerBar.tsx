import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { forgetReport, rememberReport } from "../lib/identity";
import type { ReportView } from "../shared/schema";

interface Props {
  view: ReportView;
  onUpdate: (v: ReportView) => void;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export default function OwnerBar({ view, onUpdate }: Props) {
  const navigate = useNavigate();
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const url = `${window.location.origin}/r/${view.slug}`;

  async function copy() {
    setError(null);
    setStatus(null);
    if (await copyText(url)) setStatus("Link copied. Send it to your shareholders.");
    else setError(`Your browser blocked copying. Here is the link: ${url}`);
  }

  async function toggleListing() {
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const res = await api.setListed(view.slug, !view.listed);
      const report = { ...view.report, ticker: res.ticker };
      onUpdate({ ...view, listed: res.listed, report });
      rememberReport({ slug: view.slug, companyName: report.companyName, ticker: res.ticker });
      setStatus(
        res.listed
          ? res.renamed
            ? `Listed on the Exchange. Your ticker was taken, so you now trade as ${res.ticker}.`
            : "Listed on the Exchange. Anyone can now find your report on the home page."
          : "Delisted. Your report is link-only again.",
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm("Delete this report and all its votes? This cannot be undone.")) return;
    setBusy(true);
    setError(null);
    try {
      await api.deleteReport(view.slug);
      forgetReport(view.slug);
      navigate("/", { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <aside className="owner-bar no-print" aria-label="Owner controls">
      <div className="owner-bar__inner page-width">
        <p className="owner-bar__label">
          <span className="smallcaps">Owner&rsquo;s copy</span>
          <span className="muted"> &middot; {view.listed ? "Listed on the Exchange" : "Unlisted, link-only"}</span>
        </p>
        <div className="owner-bar__actions">
          <button className="btn btn--small" onClick={copy}>
            Copy link
          </button>
          <button className="btn btn--small" onClick={() => window.print()}>
            Download PDF
          </button>
          <button className="btn btn--small btn--primary" onClick={toggleListing} disabled={busy}>
            {view.listed ? "Delist" : "List on the Exchange"}
          </button>
          <button className="btn btn--small btn--danger" onClick={remove} disabled={busy}>
            Delete
          </button>
        </div>
      </div>
      <div className="page-width" aria-live="polite">
        {status && <p className="owner-bar__status">{status}</p>}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </aside>
  );
}
