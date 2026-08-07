import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../api/endpoints";

type TabType = "pending" | "all";

export default function AdminParticipantsPage() {
  const [activeTab, setActiveTab] = useState<TabType>("pending");
  const [pendingParticipants, setPendingParticipants] = useState<any[]>([]);
  const [allParticipants, setAllParticipants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const loadData = () => {
    setLoading(true);
    Promise.all([
      adminApi.getPendingParticipants(),
      adminApi.getAllParticipants(),
    ])
      .then(([pendingRes, allRes]) => {
        setPendingParticipants(pendingRes.data || []);
        setAllParticipants(allRes.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(loadData, []);

  const currentList = activeTab === "pending" ? pendingParticipants : allParticipants;

  const filteredList = currentList.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const name = `${p.firstName || ""} ${p.lastName || ""}`.toLowerCase();
    const email = (p.email || "").toLowerCase();
    const code = (p.participantCode || "").toLowerCase();
    const status = (p.accountStatus || "").toLowerCase();
    return name.includes(q) || email.includes(q) || code.includes(q) || status.includes(q);
  });

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <span style={styles.logo}>💎 GemTrace Admin</span>
        <div style={{ display: "flex", gap: 16 }}>
          <Link to="/admin/participants" style={{ ...styles.navLink, fontWeight: 700, borderBottom: "2px solid #111827" }}>
            Participants
          </Link>
          <Link to="/admin/role-requests" style={styles.navLink}>
            Role Requests
          </Link>
        </div>
      </nav>

      <div style={styles.content}>
        <div style={styles.headerRow}>
          <div>
            <h1 style={styles.heading}>Participant Management</h1>
            <p style={styles.subheading}>
              Review pending applications and manage all registered platform users.
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={styles.tabsContainer}>
          <div style={styles.tabsLeft}>
            <button
              type="button"
              onClick={() => setActiveTab("pending")}
              style={{
                ...styles.tabBtn,
                ...(activeTab === "pending" ? styles.activeTabBtn : {}),
              }}
            >
              Pending Applications ({pendingParticipants.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              style={{
                ...styles.tabBtn,
                ...(activeTab === "all" ? styles.activeTabBtn : {}),
              }}
            >
              All Participants ({allParticipants.length})
            </button>
          </div>

          <div style={styles.searchBox}>
            <input
              type="text"
              placeholder="Search by name, email, code or status..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
          </div>
        </div>

        {loading ? (
          <p style={{ color: "#64748b", padding: "20px 0" }}>Loading participants...</p>
        ) : filteredList.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={{ color: "#64748b", fontSize: 14 }}>
              {searchQuery
                ? `No participants found matching "${searchQuery}".`
                : activeTab === "pending"
                ? "No pending participant applications awaiting review."
                : "No registered participants found."}
            </p>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {["Code", "Name", "Email", "Account Type", "Status", "Sepolia Wallet", "Actions"].map((h) => (
                    <th key={h} style={styles.th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredList.map((p) => {
                  const ethWallet = p.blockchainIdentities?.find(
                    (b: any) => b.blockchainType === "ETHEREUM"
                  )?.walletAddress;

                  return (
                    <tr key={p.id}>
                      <td style={styles.td}>
                        <span style={styles.codeText}>{p.participantCode || "—"}</span>
                      </td>
                      <td style={styles.td}>
                        <span style={{ fontWeight: 600 }}>
                          {p.firstName} {p.lastName}
                        </span>
                      </td>
                      <td style={styles.td}>{p.email}</td>
                      <td style={styles.td}>{p.accountType || "INDIVIDUAL"}</td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.statusBadge,
                            ...getStatusStyle(p.accountStatus),
                          }}
                        >
                          {p.accountStatus}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {ethWallet ? (
                          <span style={styles.walletText} title={ethWallet}>
                            {ethWallet.substring(0, 6)}...{ethWallet.substring(38)}
                          </span>
                        ) : (
                          <span style={{ color: "#9ca3af", fontSize: 12 }}>Unassigned</span>
                        )}
                      </td>
                      <td style={styles.td}>
                        <Link to={`/admin/participants/${p.id}`} style={styles.actionBtn}>
                          {p.accountStatus === "REVIEW_PENDING" ? "Review" : "View Details"}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function getStatusStyle(status: string): React.CSSProperties {
  switch (status) {
    case "APPROVED":
      return { backgroundColor: "#dcfce7", color: "#15803d", border: "1px solid #bbf7d0" };
    case "REVIEW_PENDING":
      return { backgroundColor: "#dbeafe", color: "#1d4ed8", border: "1px solid #bfdbfe" };
    case "MORE_INFORMATION_REQUIRED":
      return { backgroundColor: "#fef3c7", color: "#b45309", border: "1px solid #fde68a" };
    case "REJECTED":
      return { backgroundColor: "#fee2e2", color: "#b91c1c", border: "1px solid #fca5a5" };
    case "SUSPENDED":
      return { backgroundColor: "#ffedd5", color: "#c2410c", border: "1px solid #fed7aa" };
    default:
      return { backgroundColor: "#f3f4f6", color: "#4b5563", border: "1px solid #e5e7eb" };
  }
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "var(--color-bg, #FAFAF8)" },
  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 32px",
    background: "var(--color-surface, #FFFFFF)",
    borderBottom: "1px solid var(--color-border, #E5E5E5)",
  },
  logo: {
    color: "var(--color-text-primary, #1A1A1A)",
    fontSize: 20,
    fontWeight: 700,
    fontFamily: "var(--font-serif, serif)",
  },
  navLink: {
    color: "var(--color-text-secondary, #666666)",
    textDecoration: "none",
    fontSize: 14,
    fontWeight: 500,
    padding: "4px 0",
  },
  content: { maxWidth: 1150, margin: "0 auto", padding: "32px 24px" },
  headerRow: {
    marginBottom: "24px",
  },
  heading: {
    color: "var(--color-text-primary, #1A1A1A)",
    fontSize: 24,
    marginBottom: 6,
    fontFamily: "var(--font-serif, serif)",
  },
  subheading: {
    color: "#6b7280",
    fontSize: 14,
  },
  tabsContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    flexWrap: "wrap",
    gap: "12px",
    borderBottom: "1px solid #e5e7eb",
    paddingBottom: "12px",
  },
  tabsLeft: {
    display: "flex",
    gap: "8px",
  },
  tabBtn: {
    padding: "8px 16px",
    fontSize: "14px",
    fontWeight: 500,
    color: "#6b7280",
    backgroundColor: "transparent",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  activeTabBtn: {
    color: "#111827",
    fontWeight: 600,
    backgroundColor: "#ffffff",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
    border: "1px solid #e5e7eb",
  },
  searchBox: {
    minWidth: 300,
  },
  searchInput: {
    width: "100%",
    padding: "8px 12px",
    fontSize: "13px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    outline: "none",
  },
  emptyState: {
    padding: "40px 20px",
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
    textAlign: "center",
  },
  tableWrapper: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E5E5",
    borderRadius: 8,
    overflow: "hidden",
    boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    color: "var(--color-text-secondary, #666666)",
    fontSize: 11,
    textAlign: "left",
    padding: "12px 16px",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    borderBottom: "1px solid #E5E5E5",
    background: "#F9FAFB",
    fontWeight: 600,
  },
  td: {
    color: "var(--color-text-primary, #1A1A1A)",
    fontSize: 14,
    padding: "14px 16px",
    borderBottom: "1px solid #E5E5E5",
  },
  codeText: {
    fontFamily: "monospace",
    fontSize: "13px",
    fontWeight: 600,
    color: "#374151",
  },
  statusBadge: {
    fontSize: "11px",
    fontWeight: 600,
    padding: "3px 8px",
    borderRadius: "999px",
    textTransform: "uppercase",
    letterSpacing: "0.02em",
  },
  walletText: {
    fontFamily: "monospace",
    fontSize: "12px",
    color: "#0369a1",
    backgroundColor: "#f0f9ff",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  actionBtn: {
    color: "#111827",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: 12,
    background: "#F3F4F6",
    border: "1px solid #D1D5DB",
    borderRadius: 6,
    padding: "6px 12px",
    display: "inline-block",
  },
};
