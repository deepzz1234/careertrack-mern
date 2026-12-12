import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, User, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthBrand from "../components/AuthBrand";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [registering, setRegistering] = useState(false);
  const { register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name || !email || !password) {
      setError("Name, email and password are required");
      return;
    }
    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
      setError("Invalid input types");
      return;
    }
    if (name.trim().length < 2 || name.trim().length > 50) {
      setError("Name must be between 2 and 50 characters");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Invalid email format");
      return;
    }
    if (password.length < 8 || !password.trim()) {
      setError("Password must be at least 8 characters");
      return;
    }

    setRegistering(true);
    try {
      await register(name.trim(), email.trim(), password);
      window.location.href = "/dashboard";
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="auth-page">
      <AuthBrand />
      <div className="auth-side">
        <div className="auth-card">
          <h1>Create your account</h1>
          <p>Start tracking your job applications today</p>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label">Full name<span className="required" aria-hidden="true">*</span></label>
              <div className="input-wrap">
                <User size={17} />
                <input
                  type="text"
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  aria-label="Full name"
                  maxLength={50}
                />
              </div>
            </div>
            <div className="field">
              <label className="field-label">Email address<span className="required" aria-hidden="true">*</span></label>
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
              <label className="field-label">Password<span className="required" aria-hidden="true">*</span></label>
              <div className="input-wrap">
                <Lock size={17} />
                <input
                  type={showPassword ? "text" : "password"}
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  aria-label="Password"
                  minLength={8}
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
              <p className="field-hint">At least 8 characters.</p>
            </div>
            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={registering}>
              {registering ? (
                <>
                  <span className="spinner" />
                  Creating account…
                </>
              ) : (
                <>
                  <UserPlus size={17} /> Create account
                </>
              )}
            </button>
          </form>
          <p className="auth-footer">
            Already have an account?{" "}
            <Link to="/login" className="link">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
