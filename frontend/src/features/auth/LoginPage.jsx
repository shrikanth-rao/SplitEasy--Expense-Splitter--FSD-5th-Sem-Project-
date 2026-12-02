import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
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

        <div className="hero-eyebrow">Smart Group Finance</div>
        <h1 className="auth-hero-title">Split bills effortlessly. Settle in seconds.</h1>
        <p className="auth-hero-sub">
          Track shared trips, dinners, and household expenses in real time with automatic debt simplification.
        </p>

        <div className="feature-grid">
          <div className="feature-tile">
            <div className="feature-tile-title">Minimal Transfers</div>
            <div className="feature-tile-desc">Greedy settlement engine cuts unnecessary payouts.</div>
          </div>
          <div className="feature-tile">
            <div className="feature-tile-title">Live Net Standing</div>
            <div className="feature-tile-desc">See exactly what you paid, owe, or are owed.</div>
          </div>
          <div className="feature-tile">
            <div className="feature-tile-title">Flexible Splits</div>
            <div className="feature-tile-desc">Include or exclude members per expense in one click.</div>
          </div>
          <div className="feature-tile">
            <div className="feature-tile-title">Instant Invites</div>
            <div className="feature-tile-desc">Add friends to any group securely by email.</div>
          </div>
        </div>
      </section>

      <div className="card auth-box">
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Sign in to access your groups and live balances.</p>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" style={{ width: "100%", marginTop: "6px" }} disabled={submitting}>
            {submitting ? "Signing in..." : "Login"}
          </button>
        </form>
        <p style={{ marginTop: "18px", fontSize: "14px", color: "var(--text-secondary)", textAlign: "center" }}>
          Don&apos;t have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}
