import React, { useEffect, useState } from "react";
import { participantApi, roleRequestApi } from "../../api/endpoints";
import { useAuth } from "../../auth/AuthContext";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [roleRequests, setRoleRequests] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([participantApi.getMe(), roleRequestApi.getMe()]).then(([p, rr]) => {
      setProfile(p.data);
      setRoleRequests(rr.data);
    });
  }, []);

  const approvedRoles = roleRequests.filter((r) => r.status === "APPROVED");

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <span style={styles.logo}>💎 GemTrace</span>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ color: "#94a3b8", fontSize: 14 }}>{user?.email}</span>
          <button id="logout-btn" style={styles.logoutBtn} onClick={logout}>Sign Out</button>
        </div>
      </nav>

      <div style={styles.content}>
        <h1 style={styles.heading}>Dashboard</h1>

        <div style={styles.grid}>
          <InfoCard title="Participant Code" value={profile?.participantCode || "—"} icon="🪪" />
          <InfoCard title="Account Type" value={profile?.accountType || "—"} icon="👤" />
          <InfoCard title="Status" value={profile?.accountStatus?.replace(/_/g, " ") || "—"} icon="📋" />
          <InfoCard title="Country" value={profile?.country || "—"} icon="🌍" />
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Approved Roles</h2>
          {approvedRoles.length === 0 ? (
            <p style={{ color: "#64748b" }}>No approved roles yet. Awaiting administrator review.</p>
          ) : (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {approvedRoles.map((r) => (
                <span key={r.id} style={styles.roleBadge}>{r.requestedRole}</span>
              ))}
            </div>
          )}
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Role Requests</h2>
          {roleRequests.map((r) => (
            <div key={r.id} style={styles.roleRow}>
              <span style={{ color: "#c7d2fe" }}>{r.requestedRole}</span>
              <span style={{ color: r.status === "APPROVED" ? "#34d399" : r.status === "REJECTED" ? "#f87171" : "#60a5fa", fontSize: 13 }}>
                {r.status}
              </span>
            </div>
          ))}
        </div>

        <div style={styles.blockchainSection}>
          <h2 style={styles.sectionTitle}>Blockchain Wallets</h2>
          <p style={{ color: "#475569", fontSize: 14 }}>
            🔗 Ethereum, Cardano, and Aptos wallet connections will be available in a future phase.
          </p>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ title, value, icon }: { title: string; value: string; icon: string }) {
  return (
    <div style={styles.card}>
      <span style={{ fontSize: 24 }}>{icon}</span>
      <div>
        <div style={{ color: "#64748b", fontSize: 12, marginBottom: 4 }}>{title}</div>
        <div style={{ color: "#e2e8f0", fontWeight: 600 }}>{value}</div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "#0f172a" },
  nav: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "16px 32px", borderBottom: "1px solid rgba(255,255,255,0.08)",
  },
  logo: { color: "#e2e8f0", fontSize: 20, fontWeight: 700 },
  logoutBtn: {
    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
    color: "#94a3b8", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 14,
  },
  content: { maxWidth: 900, margin: "0 auto", padding: "40px 24px" },
  heading: { color: "#e2e8f0", fontSize: 28, marginBottom: 32 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 40 },
  card: {
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 12, padding: "20px 24px", display: "flex", alignItems: "center", gap: 16,
  },
  section: { marginBottom: 40 },
  sectionTitle: { color: "#94a3b8", fontSize: 15, fontWeight: 600, marginBottom: 16, textTransform: "uppercase", letterSpacing: 1 },
  roleBadge: {
    background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.4)",
    color: "#818cf8", borderRadius: 20, padding: "4px 14px", fontSize: 13, fontWeight: 600,
  },
  roleRow: {
    display: "flex", justifyContent: "space-between",
    padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.05)",
  },
  blockchainSection: {
    background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.1)",
    borderRadius: 12, padding: "24px 28px",
  },
};
