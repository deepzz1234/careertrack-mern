import { Link } from "react-router-dom";
import { Route, ShieldCheck } from "lucide-react";

const PERKS = [
  ["Track applications", "Never lose sight of where you stand with each role."],
  ["Interview reminders", "Save interview dates so nothing slips through."],
  ["Live statistics", "Watch your pipeline convert into selections."],
];

const AuthBrand = () => (
  <div className="auth-brand">
    <div className="auth-brand-inner">
      <div className="auth-brand-copy">
        <Link to="/dashboard" className="brand" aria-label="CareerTrack home">
          <span className="brand-mark" aria-hidden="true">
            <Route size={22} strokeWidth={2.4} />
          </span>
          <span className="brand-text">
            <span className="brand-name">CareerTrack</span>
            <span className="brand-tag">Smart Job Tracker</span>
          </span>
        </Link>
        <h2>Take control of your job search.</h2>
        <p>
          Track every application from first click to final offer —
          statuses, interviews, salaries and notes in one premium workspace.
        </p>
        <ul className="auth-perks">
          {PERKS.map(([title, desc]) => (
            <li key={title}>
              <ShieldCheck size={17} aria-hidden="true" />
              <span>
                <span style={{ color: "#fff", fontWeight: 600 }}>{title}</span>{" "}
                <span style={{ color: "#7d8fb0" }}>{desc}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="auth-brand-foot">
          Built for developers tracking their own search. Secure by design —
          your data stays yours.
        </p>
      </div>
    </div>
  </div>
);

export default AuthBrand;
