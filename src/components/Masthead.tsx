import { Link, NavLink } from "react-router-dom";
import { LONG_DATE } from "../lib/useTitle";

export default function Masthead() {
  return (
    <header className="masthead no-print">
      <div className="masthead__rail">
        <span>Vol. I &middot; Fiscal year 2026</span>
        <span className="masthead__date">{LONG_DATE.format(new Date())}</span>
        <span>Filed in plain English</span>
      </div>
      <div className="masthead__main">
        <Link to="/" className="masthead__title" aria-label="You, Inc. home">
          You, Inc.
        </Link>
        <nav aria-label="Primary" className="masthead__nav">
          <NavLink to="/" end>
            The Exchange
          </NavLink>
          <NavLink to="/meeting">Call a meeting</NavLink>
        </nav>
      </div>
    </header>
  );
}
