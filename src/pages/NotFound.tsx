import { Link } from "react-router-dom";
import { useTitle } from "../lib/useTitle";

export default function NotFound({ reportMissing = false }: { reportMissing?: boolean }) {
  useTitle(reportMissing ? "Report not found" : "Page not found");
  return (
    <section className="notfound page-width">
      <p className="notfound__code mono">Error 404 &middot; Item not on the agenda</p>
      <h1 className="section-title">
        {reportMissing ? "This filing has been withdrawn." : "This page was written off."}
      </h1>
      <p className="notfound__body">
        {reportMissing
          ? "The report you're looking for doesn't exist, or its owner has deleted it. Annual reports can be like that."
          : "Our auditors searched the books and found no record of this page. It may have been restated, reorganised or simply imagined."}
      </p>
      <p className="footnote">
        Note 1. No shareholders were harmed in the making of this error.
      </p>
      <div className="notfound__actions">
        <Link to="/" className="btn">
          Back to the Exchange
        </Link>
        <Link to="/meeting" className="btn btn--primary">
          Call your own board meeting
        </Link>
      </div>
    </section>
  );
}
