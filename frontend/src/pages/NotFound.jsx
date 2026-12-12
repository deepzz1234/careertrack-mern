import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

const NotFound = () => (
  <div className="notfound">
    <p className="notfound-code" aria-hidden="true">404</p>
    <h1>Page not found</h1>
    <p>
      The page you are looking for doesn’t exist or may have been moved.
      Head back to your dashboard to continue tracking applications.
    </p>
    <Link to="/dashboard" className="btn btn-primary">
      <Compass size={17} aria-hidden="true" /> Back to dashboard
    </Link>
  </div>
);

export default NotFound;
