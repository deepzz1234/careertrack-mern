import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthBrand from "../components/AuthBrand";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Email and password are required");
      return;
    }
    if (typeof email !== "string" || typeof password !== "string") {
      setError("Invalid input types");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Invalid email format");
      return;
    }

    setLoggingIn(true);
    try {
      await login(email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      // Preserve genuine server errors (e.g. 401 "Invalid credentials").
      // A request with no response (timeout/network — e.g. the Render
      // free-tier backend still waking) is reported distinctly.
      if (err?.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err?.code === "ECONNABORTED") {
        setError(
          "The server took too long to respond (it may have been asleep and starting up). Please try again.",
        );
      } else {
        setError(
          "Could not reach the server. Please check your connection and try again.",
        );
      }
    } finally {
      setLoggingIn(false);
    }
  };

  return (
    <div className="auth-page">
      <AuthBrand />
      <div className="auth-side">
        <div className="auth-card">
          <h1>Welcome back</h1>
          <p>Sign in to your CareerTrack account</p>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label">Email address</label>
              <div className="input-wrap">
                <Mail size={17} />
                <input
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  aria-label="Email address"
                />
              </div>
            </div>
            <div className="field">
              <label className="field-label">Password</label>
              <div className="input-wrap">
                <Lock size={17} />
                <input
                  type={showPassword ? "text" : "password"}
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  aria-label="Password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={16} aria-hidden="true" />
                  ) : (
                    <Eye size={16} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loggingIn}>
              {loggingIn ? (
                <>
                  <span className="spinner" />
                  Signing in…
                </>
              ) : (
                <>
                  <LogIn size={17} /> Sign In
                </>
              )}
            </button>
          </form>
          <p className="auth-footer">
            Don't have an account?{" "}
            <Link to="/register" className="link">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;