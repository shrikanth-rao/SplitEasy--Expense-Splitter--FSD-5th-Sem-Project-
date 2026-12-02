import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginPage from "./features/auth/LoginPage";
import RegisterPage from "./features/auth/RegisterPage";
import GroupsDashboard from "./features/groups/GroupsDashboard";
import GroupDetailPage from "./features/expenses/GroupDetailPage";

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
}

function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const initials = (user.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const isGroupsActive = location.pathname === "/" || location.pathname.startsWith("/groups/");

  return (
    <header className="navbar-wrap">
      <nav className="navbar" aria-label="Primary navigation">
        <div className="navbar-left">
          <Link to="/" className="brand-logo">
            <span className="brand-icon">₹</span>
            <span>SplitEase</span>
          </Link>

          <div className="nav-links">
            <Link to="/" className={`nav-pill ${isGroupsActive ? "active" : ""}`}>
              <span>Groups</span>
            </Link>
          </div>
        </div>

        <div className="navbar-right">
          <div className="user-chip" title={user.email || user.name}>
            <span className="avatar" style={{ width: "28px", height: "28px" }}>
              {initials}
            </span>
            <span className="user-chip-name">{user.name}</span>
          </div>
          <button className="secondary" onClick={logout} style={{ padding: "8px 14px", fontSize: "13px" }}>
            Logout
          </button>
        </div>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer-glass">
      <div className="footer-inner">
        <span>
          <strong style={{ color: "var(--text-secondary)" }}>SplitEase</strong> &bull; Smart shared expenses &amp; simplified settlements
        </span>
        <span>Built for effortless group accounting</span>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="bg-ambient" aria-hidden="true">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
        </div>

        <div className="app-shell">
          <Navbar />
          <main className="container">
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <GroupsDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/groups/:id"
                element={
                  <ProtectedRoute>
                    <GroupDetailPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
