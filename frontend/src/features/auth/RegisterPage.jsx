import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="brand-logo" style={{ marginBottom: "18px" }}>
          <span className="brand-icon">₹</span>
          <span>SplitEase</span>
        </div>

        <div className="hero-eyebrow">Create Your Workspace</div>
        <h1 className="auth-hero-title">Transparent expense sharing for every group.</h1>
        <p className="auth-hero-sub">
          Set up your account in seconds and start organizing trips, flatmate bills, and team outings cleanly.
        </p>

        <div className="feature-grid">
          <div className="feature-tile">
            <div className="feature-tile-title">Zero Spreadsheet Pain</div>
            <div className="feature-tile-desc">Log expenses on the spot with instant share math.</div>
          </div>
          <div className="feature-tile">
            <div className="feature-tile-title">Smart Settlements</div>
            <div className="feature-tile-desc">Clear every balance with the fewest possible transfers.</div>
          </div>
          <div className="feature-tile">
            <div className="feature-tile-title">Group Collaboration</div>
            <div className="feature-tile-desc">Everyone sees the exact same transparent ledger.</div>
          </div>
          <div className="feature-tile">
            <div className="feature-tile-title">Built for Speed</div>
            <div className="feature-tile-desc">Responsive glass UI that works smoothly everywhere.</div>
          </div>
        </div>
      </section>

      <div className="card auth-box">
        <h2>Create Account</h2>
        <p className="auth-subtitle">Join SplitEase to create groups and settle up fast.</p>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="register-name">Full Name</label>
            <input
              id="register-name"
              type="text"
              placeholder="Aarav Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-email">Email Address</label>
            <input
              id="register-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              placeholder="Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" style={{ width: "100%", marginTop: "6px" }} disabled={submitting}>
            {submitting ? "Creating account..." : "Register"}
          </button>
        </form>
        <p style={{ marginTop: "18px", fontSize: "14px", color: "var(--text-secondary)", textAlign: "center" }}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
