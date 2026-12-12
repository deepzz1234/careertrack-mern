import { Link } from "react-router-dom";
import { Route } from "lucide-react";

/** CareerTrack brand lockup used in the sidebar and auth pages. */
const Brand = ({ to = "/dashboard" }) => (
  <Link to={to} className="brand" aria-label="CareerTrack home">
    <span className="brand-mark" aria-hidden="true">
      <Route size={20} strokeWidth={2.4} />
    </span>
    <span className="brand-text">
      <span className="brand-name">CareerTrack</span>
      <span className="brand-tag">Job Tracker</span>
    </span>
  </Link>
);

export default Brand;
