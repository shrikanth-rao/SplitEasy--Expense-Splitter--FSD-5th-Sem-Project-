import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../../api/axiosClient";
import { useAuth } from "../../context/AuthContext";

const getInitials = (name = "") =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

export default function GroupsDashboard() {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    axiosClient
      .get("/groups")
      .then((res) => setGroups(res.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load groups"))
      .finally(() => setLoading(false));
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    setError("");
    setCreating(true);
    try {
      const { data } = await axiosClient.post("/groups", { name: groupName });
      setGroups([data, ...groups]);
      setGroupName("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create group");
    } finally {
      setCreating(false);
    }
  };

  const uniqueMemberIds = new Set(
    groups.flatMap((g) => (g.members || []).map((m) => m._id))
  );
  const totalConnections = groups.reduce(
    (sum, g) => sum + (g.members?.length || 0),
    0
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredGroups = normalizedQuery
    ? groups.filter(
        (g) =>
          g.name.toLowerCase().includes(normalizedQuery) ||
          g.members?.some((m) => m.name?.toLowerCase().includes(normalizedQuery))
      )
    : groups;

  return (
    <div>
      {/* Hero Banner & Quick Create */}
      <section className="hero-glass">
        <div className="row-between" style={{ flexWrap: "wrap", gap: "20px" }}>
          <div style={{ maxWidth: "520px" }}>
            <div className="hero-eyebrow">Dashboard Overview</div>
            <h1>
              {user?.name ? `Welcome back, ${user.name.split(" ")[0]}` : "Your Groups"}
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "6px" }}>
              Create shared spaces, log expenses in seconds, and settle balances with minimal transfers.
            </p>
          </div>

          <form onSubmit={handleCreateGroup} className="inline-form">
            <input
              type="text"
              placeholder="New group name (e.g., Goa Trip)"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              aria-label="New group name"
              required
            />
            <button type="submit" style={{ whiteSpace: "nowrap" }} disabled={creating}>
              {creating ? "Creating..." : "+ New Group"}
            </button>
          </form>
        </div>
      </section>

      {/* Summary KPI Cards */}
      <div className="grid-3">
        <div className="stat-card">
          <div className="stat-label">Active Groups</div>
          <div className="stat-value num">{loading ? "—" : groups.length}</div>
          <div className="stat-sub">Shared ledgers you participate in</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">People Connected</div>
          <div className="stat-value num">{loading ? "—" : uniqueMemberIds.size}</div>
          <div className="stat-sub">Unique members across groups</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Memberships</div>
          <div className="stat-value num" style={{ color: "var(--primary-bright)" }}>
            {loading ? "—" : totalConnections}
          </div>
          <div className="stat-sub">Ready for instant bill splitting</div>
        </div>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {/* Section Bar + Search Filter */}
      <div className="row-between" style={{ marginBottom: "16px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <h2 style={{ margin: 0 }}>Your Groups</h2>
          {!loading && (
            <span className="badge badge-emerald num">{filteredGroups.length}</span>
          )}
        </div>

        {groups.length > 0 && (
          <div className="search-input-wrap">
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Filter groups or members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Filter groups"
            />
          </div>
        )}
      </div>

      {loading ? (
        <div className="group-grid" aria-busy="true" aria-label="Loading groups">
          {[1, 2, 3].map((item) => (
            <div key={item} className="card" style={{ marginBottom: 0 }}>
              <div className="skeleton" style={{ height: "22px", width: "60%", marginBottom: "14px" }} />
              <div className="skeleton" style={{ height: "32px", width: "45%", marginBottom: "22px" }} />
              <div className="skeleton" style={{ height: "16px", width: "100%" }} />
            </div>
          ))}
        </div>
      ) : groups.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon" aria-hidden="true">✦</div>
          <h3>No groups yet</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", maxWidth: "420px", margin: "0 auto" }}>
            Create your first group above to invite friends, track shared expenses, and automatically simplify debts.
          </p>
        </div>
      ) : filteredGroups.length === 0 ? (
        <div className="card empty-state">
          <h3>No matching groups</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginBottom: "14px" }}>
            No groups matched &ldquo;{searchQuery}&rdquo;.
          </p>
          <button type="button" className="secondary" onClick={() => setSearchQuery("")}>
            Clear Filter
          </button>
        </div>
      ) : (
        <div className="group-grid">
          {filteredGroups.map((group) => {
            const visibleMembers = group.members.slice(0, 5);
            const extraCount = Math.max(0, group.members.length - 5);

            return (
              <Link key={group._id} to={`/groups/${group._id}`} className="group-card">
                <div>
                  <div className="row-between" style={{ marginBottom: "14px", alignItems: "flex-start" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <span
                        className="brand-icon"
                        style={{
                          width: "38px",
                          height: "38px",
                          fontSize: "14px",
                          background: "linear-gradient(135deg, rgba(16, 185, 129, 0.25), rgba(99, 102, 241, 0.3))",
                          color: "var(--text-primary)",
                          border: "1px solid rgba(255, 255, 255, 0.22)",
                          boxShadow: "none",
                        }}
                      >
                        {getInitials(group.name)}
                      </span>
                      <div>
                        <h3 style={{ margin: 0 }}>{group.name}</h3>
                        <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                          Shared expense group
                        </span>
                      </div>
                    </div>

                    <span className="badge num">
                      {group.members.length} {group.members.length === 1 ? "member" : "members"}
                    </span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "6px" }}>
                    <div className="avatar-stack">
                      {visibleMembers.map((m) => (
                        <span key={m._id} className="avatar" title={m.name}>
                          {getInitials(m.name)}
                        </span>
                      ))}
                      {extraCount > 0 && (
                        <span className="avatar" title={`${extraCount} more`}>
                          +{extraCount}
                        </span>
                      )}
                    </div>
                    <span
                      style={{
                        fontSize: "12px",
                        color: "var(--text-muted)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {group.members.map((m) => m.name.split(" ")[0]).join(", ")}
                    </span>
                  </div>
                </div>

                <div className="group-card-cta">
                  <span>Open expenses</span>
                  <span className="group-card-arrow" aria-hidden="true">&rarr;</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
