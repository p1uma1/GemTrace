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
              <span style={{ color: "var(--color-text-primary, #1A1A1A)", fontWeight: 500 }}>{r.requestedRole}</span>
              <span style={{ color: r.status === "APPROVED" ? "var(--color-success, #16A34A)" : r.status === "REJECTED" ? "var(--color-error, #DC2626)" : "var(--color-warning, #D97706)", fontSize: 13, fontWeight: 500 }}>
                {r.status}
              </span>
            </div>
          ))}
        </div>

        <div style={styles.blockchainSection}>
          <h2 style={styles.sectionTitle}>Blockchain Wallets</h2>
          <p style={{ color: "var(--color-text-secondary, #666666)", fontSize: 14 }}>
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
        <div style={{ color: "var(--color-text-secondary, #666666)", fontSize: 12, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>{title}</div>
        <div style={{ color: "var(--color-text-primary, #1A1A1A)", fontWeight: 600, fontSize: 15 }}>{value}</div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "var(--color-bg, #FAFAF8)" },
  nav: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "16px 32px", background: "var(--color-surface, #FFFFFF)", borderBottom: "1px solid var(--color-border, #E5E5E5)",
  },
  logo: { color: "var(--color-text-primary, #1A1A1A)", fontSize: 20, fontWeight: 700, fontFamily: "var(--font-serif, serif)" },
  logoutBtn: {
    background: "#F5F5F2", border: "1px solid #D4D4D4",
    color: "var(--color-text-primary, #1A1A1A)", borderRadius: 6, padding: "8px 16px", cursor: "pointer", fontSize: 14, fontWeight: 500,
  },
  content: { maxWidth: 900, margin: "0 auto", padding: "40px 24px" },
  heading: { color: "var(--color-text-primary, #1A1A1A)", fontSize: 28, marginBottom: 32, fontFamily: "var(--font-serif, serif)" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 40 },
  card: {
    background: "var(--color-surface, #FFFFFF)", border: "1px solid var(--color-border, #E5E5E5)",
    borderRadius: 8, padding: "20px 24px", display: "flex", alignItems: "center", gap: 16,
  },
  section: { marginBottom: 40 },
  sectionTitle: { color: "var(--color-text-primary, #1A1A1A)", fontSize: 14, fontWeight: 600, marginBottom: 16, textTransform: "uppercase", letterSpacing: 1 },
  roleBadge: {
    background: "#F5F5F2", border: "1px solid #D4D4D4",
    color: "var(--color-text-primary, #1A1A1A)", borderRadius: 20, padding: "4px 14px", fontSize: 13, fontWeight: 600,
  },
  roleRow: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "12px 16px", background: "var(--color-surface, #FFFFFF)", border: "1px solid #E5E5E5", borderRadius: 6, marginBottom: 8,
  },
  blockchainSection: {
    background: "var(--color-surface, #FFFFFF)", border: "1px dashed var(--color-border-input, #D4D4D4)",
    borderRadius: 8, padding: "24px 28px",
  },
};
