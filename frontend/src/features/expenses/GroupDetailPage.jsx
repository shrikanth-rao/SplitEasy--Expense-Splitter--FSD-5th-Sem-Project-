import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axiosClient from "../../api/axiosClient";
import { useAuth } from "../../context/AuthContext";

const getInitials = (name = "") =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

const formatExpenseDate = (isoDate) => {
  if (!isoDate) return "";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(isoDate));
  } catch {
    return "";
  }
};

export default function GroupDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [error, setError] = useState("");

  const [memberEmail, setMemberEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [splitBetween, setSplitBetween] = useState([]);
  const [savingExpense, setSavingExpense] = useState(false);

  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchGroupData = useCallback(async () => {
    const [groupRes, expRes, settleRes] = await Promise.all([
      axiosClient.get(`/groups/${id}`),
      axiosClient.get(`/groups/${id}/expenses`),
      axiosClient.get(`/groups/${id}/settlements`),
    ]);
    return {
      groupData: groupRes.data,
      expensesData: expRes.data,
      settlementsData: settleRes.data.settlements,
    };
  }, [id]);

  const loadGroupData = useCallback(async () => {
    try {
      const { groupData, expensesData, settlementsData } = await fetchGroupData();
      setGroup(groupData);
      setExpenses(expensesData);
      setSettlements(settlementsData);
      setPaidBy((prev) => prev || user._id);
      setSplitBetween(groupData.members.map((m) => m._id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load group details");
    }
  }, [fetchGroupData, user._id]);

  useEffect(() => {
    let active = true;
    fetchGroupData()
      .then(({ groupData, expensesData, settlementsData }) => {
        if (!active) return;
        setGroup(groupData);
        setExpenses(expensesData);
        setSettlements(settlementsData);
        setPaidBy((prev) => prev || user._id);
        setSplitBetween(groupData.members.map((m) => m._id));
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || "Failed to load group details");
      });

    return () => {
      active = false;
    };
  }, [fetchGroupData, user._id]);

  useEffect(() => {
    if (!expenseToDelete) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !deleting) {
        setExpenseToDelete(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expenseToDelete, deleting]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setError("");
    setInviting(true);
    try {
      await axiosClient.post(`/groups/${id}/members`, { email: memberEmail });
      setMemberEmail("");
      await loadGroupData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add member");
    } finally {
      setInviting(false);
    }
  };

  const toggleSplitMember = (memberId) => {
    setSplitBetween((prev) =>
      prev.includes(memberId) ? prev.filter((item) => item !== memberId) : [...prev, memberId]
    );
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (splitBetween.length === 0) {
      setError("Select at least one member to split with.");
      return;
    }
    setError("");
    setSavingExpense(true);
    try {
      await axiosClient.post(`/groups/${id}/expenses`, {
        description,
        amount: Number(amount),
        paidBy,
        splitBetween,
      });
      setDescription("");
      setAmount("");
      await loadGroupData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add expense");
    } finally {
      setSavingExpense(false);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    setDeleting(true);
    try {
      await axiosClient.delete(`/expenses/${expenseId}`);
      setExpenseToDelete(null);
      await loadGroupData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete expense");
    } finally {
      setDeleting(false);
    }
  };

  if (!group) {
    return (
      <div>
        <div style={{ marginBottom: "18px" }}>
          <Link to="/" className="back-link">
            &larr; Back to Groups
          </Link>
        </div>

        {error ? (
          <div className="card">
            <div className="error-msg" style={{ marginBottom: 0 }}>{error}</div>
          </div>
        ) : (
          <div aria-busy="true" aria-label="Loading group details">
            <div className="grid-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="stat-card">
                  <div className="skeleton" style={{ height: "14px", width: "55%", marginBottom: "10px" }} />
                  <div className="skeleton" style={{ height: "30px", width: "70%" }} />
                </div>
              ))}
            </div>
            <div className="card">
              <div className="skeleton" style={{ height: "28px", width: "40%", marginBottom: "16px" }} />
              <div className="skeleton" style={{ height: "34px", width: "80%" }} />
            </div>
          </div>
        )}
      </div>
    );
  }

  // Calculate personal financial stats
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const youPaid = expenses
    .filter((e) => e.paidBy?._id === user._id)
    .reduce((sum, e) => sum + e.amount, 0);
  const yourShare = expenses.reduce((sum, e) => {
    const involved = e.splitBetween.some((m) => m._id === user._id);
    return involved ? sum + e.amount / e.splitBetween.length : sum;
  }, 0);
  const yourNet = youPaid - yourShare;

  return (
    <div>
      <div style={{ marginBottom: "18px" }}>
        <Link to="/" className="back-link">
          &larr; Back to Groups
        </Link>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {/* Top KPI Summary Cards */}
      <div className="grid-3">
        <div className="stat-card">
          <div className="stat-label">Total Group Spend</div>
          <div className="stat-value num">₹{totalSpent.toFixed(2)}</div>
          <div className="stat-sub">
            Across {expenses.length} {expenses.length === 1 ? "expense" : "expenses"}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Your Total Share</div>
          <div className="stat-value num">₹{yourShare.toFixed(2)}</div>
          <div className="stat-sub num">You paid ₹{youPaid.toFixed(2)}</div>
        </div>

        <div className="stat-card">
          <div className="row-between">
            <div className="stat-label">Your Net Standing</div>
            <span
              className="badge"
              style={{
                fontSize: "11px",
                padding: "2px 8px",
                background:
                  Math.abs(yourNet) < 0.01
                    ? "rgba(255, 255, 255, 0.08)"
                    : yourNet > 0
                    ? "var(--primary-light)"
                    : "var(--danger-light)",
                borderColor:
                  Math.abs(yourNet) < 0.01
                    ? "var(--glass-border)"
                    : yourNet > 0
                    ? "var(--primary-border)"
                    : "var(--danger-border)",
                color:
                  Math.abs(yourNet) < 0.01
                    ? "var(--text-secondary)"
                    : yourNet > 0
                    ? "var(--primary-bright)"
                    : "var(--danger)",
              }}
            >
              {Math.abs(yourNet) < 0.01 ? "Settled" : yourNet > 0 ? "Owed to you" : "You owe"}
            </span>
          </div>
          <div
            className="stat-value num"
            style={{ color: yourNet >= 0 ? "var(--primary-bright)" : "var(--danger)" }}
          >
            {yourNet >= 0 ? `+₹${yourNet.toFixed(2)}` : `-₹${Math.abs(yourNet).toFixed(2)}`}
          </div>
          <div className="stat-sub">Real-time personal balance</div>
        </div>
      </div>

      {/* Group Members & Invite Bar */}
      <div className="hero-glass" style={{ padding: "22px 24px", marginBottom: "20px" }}>
        <div className="row-between" style={{ flexWrap: "wrap", marginBottom: "16px", gap: "16px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <h1 style={{ margin: 0 }}>{group.name}</h1>
              <span className="badge badge-indigo num">
                {group.members.length} {group.members.length === 1 ? "member" : "members"}
              </span>
            </div>
            <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "4px" }}>
              Invite group members by their registered email to include them in splits.
            </p>
          </div>

          <form onSubmit={handleAddMember} className="inline-form">
            <input
              type="email"
              placeholder="Invite member by email..."
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              aria-label="Invite member email"
              required
            />
            <button type="submit" className="secondary" style={{ whiteSpace: "nowrap" }} disabled={inviting}>
              {inviting ? "Inviting..." : "+ Invite"}
            </button>
          </form>
        </div>

        <div>
          {group.members.map((m) => (
            <span key={m._id} className="member-pill">
              <span className="avatar" style={{ width: "24px", height: "24px", fontSize: "10px" }}>
                {getInitials(m.name)}
              </span>
              <span>
                {m.name}
                {m._id === user._id && (
                  <span style={{ color: "var(--primary-bright)", marginLeft: "5px", fontSize: "11px" }}>
                    (You)
                  </span>
                )}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Main Split Grid: Add Expense + Simplified Settlements */}
      <div className="grid-2">
        <div className="card card-interactive">
          <h2>Add New Expense</h2>
          <form onSubmit={handleAddExpense}>
            <div className="form-group">
              <label className="form-label" htmlFor="expense-description">Description</label>
              <input
                id="expense-description"
                type="text"
                placeholder="e.g., Dinner at Truffles, Airport Cab"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="grid-2" style={{ gap: "12px" }}>
              <div className="form-group">
                <label className="form-label" htmlFor="expense-amount">Amount (₹)</label>
                <input
                  id="expense-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="expense-paidby">Paid By</label>
                <select id="expense-paidby" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
                  {group.members.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} {m._id === user._id ? "(You)" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <div className="row-between" style={{ marginBottom: "8px" }}>
                <label className="form-label" style={{ marginBottom: 0 }}>
                  Split Between ({splitBetween.length}/{group.members.length})
                </label>
                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    type="button"
                    className="chip-btn"
                    onClick={() => setSplitBetween(group.members.map((m) => m._id))}
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    className="chip-btn"
                    onClick={() => setSplitBetween([])}
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="checkbox-list">
                {group.members.map((m) => {
                  const isSelected = splitBetween.includes(m._id);
                  return (
                    <label
                      key={m._id}
                      className={`checkbox-pill ${isSelected ? "selected" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSplitMember(m._id)}
                      />
                      <span>{isSelected ? "✓" : "+"}</span>
                      <span>{m.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <button type="submit" style={{ width: "100%" }} disabled={savingExpense}>
              {savingExpense ? "Saving Expense..." : "Save Expense"}
            </button>
          </form>
        </div>

        <div className="card card-interactive">
          <div className="row-between" style={{ marginBottom: "8px" }}>
            <h2 style={{ margin: 0 }}>Simplified Settlements</h2>
            <span className="badge badge-emerald num">
              {settlements.length} {settlements.length === 1 ? "transfer" : "transfers"}
            </span>
          </div>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "18px" }}>
            Greedy algorithm minimizes total payments required to clear all balances.
          </p>

          {settlements.length === 0 ? (
            <div className="empty-state" style={{ padding: "32px 20px" }}>
              <div className="empty-icon" aria-hidden="true">✓</div>
              <p style={{ color: "var(--primary-bright)", fontWeight: 700, fontSize: "15px", marginBottom: "4px" }}>
                All balances settled!
              </p>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                Nobody owes anything in this group right now.
              </p>
            </div>
          ) : (
            settlements.map((s, idx) => (
              <div key={idx} className="settlement-item">
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <span className="avatar" style={{ width: "26px", height: "26px", fontSize: "10px" }}>
                    {getInitials(s.from.name)}
                  </span>
                  <strong>{s.from.name}</strong>
                  <span className="settlement-arrow" aria-hidden="true">&rarr;</span>
                  <span className="avatar" style={{ width: "26px", height: "26px", fontSize: "10px" }}>
                    {getInitials(s.to.name)}
                  </span>
                  <strong>{s.to.name}</strong>
                </div>
                <strong className="num" style={{ color: "var(--primary-bright)", fontSize: "15px" }}>
                  ₹{s.amount.toFixed(2)}
                </strong>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Expense Feed */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: "14px" }}>
          <h2 style={{ margin: 0 }}>Expense History</h2>
          <span className="badge num">
            {expenses.length} {expenses.length === 1 ? "entry" : "entries"}
          </span>
        </div>

        {expenses.length === 0 ? (
          <div className="empty-state" style={{ padding: "32px 20px" }}>
            <p style={{ color: "var(--text-primary)", fontWeight: 600, marginBottom: "4px" }}>
              No expenses logged yet
            </p>
            <p style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
              Add your first shared expense using the form above.
            </p>
          </div>
        ) : (
          <div>
            {expenses.map((exp) => (
              <div key={exp._id} className="expense-item">
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <div className="expense-icon" aria-hidden="true">🧾</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "15px", color: "var(--text-primary)" }}>
                      {exp.description}
                    </div>
                    <div style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "2px" }}>
                      Paid by <strong style={{ color: "var(--text-primary)" }}>{exp.paidBy?.name}</strong> &bull; Split among{" "}
                      {exp.splitBetween.map((m) => m.name).join(", ")}
                      {exp.createdAt && (
                        <span style={{ color: "var(--text-muted)" }}>
                          {" "}&bull; {formatExpenseDate(exp.createdAt)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div
                  className="expense-item-actions"
                  style={{ display: "flex", alignItems: "center", gap: "14px" }}
                >
                  <strong className="num" style={{ fontSize: "16px", color: "var(--text-primary)" }}>
                    ₹{exp.amount.toFixed(2)}
                  </strong>
                  <button
                    type="button"
                    className="danger-ghost"
                    onClick={() => setExpenseToDelete(exp)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Glass Delete Confirmation Modal */}
      {expenseToDelete && (
        <div
          className="glass-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          onClick={() => !deleting && setExpenseToDelete(null)}
        >
          <div className="glass-modal" onClick={(e) => e.stopPropagation()}>
            <h3 id="delete-modal-title" style={{ fontSize: "18px", marginBottom: "8px" }}>
              Delete Expense?
            </h3>
            <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "20px" }}>
              Are you sure you want to remove{" "}
              <strong style={{ color: "var(--text-primary)" }}>{expenseToDelete.description}</strong>{" "}
              (<span className="num">₹{expenseToDelete.amount.toFixed(2)}</span>)? Settlements will recalculate automatically.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                type="button"
                className="secondary"
                onClick={() => setExpenseToDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="danger-solid"
                onClick={() => handleDeleteExpense(expenseToDelete._id)}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Expense"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
