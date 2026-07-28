import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../api/endpoints";
import toast from "react-hot-toast";

export default function AdminParticipantsPage() {
  const [participants, setParticipants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi.getPendingParticipants()
      .then((r) => setParticipants(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <span style={styles.logo}>💎 GemTrace Admin</span>
        <div style={{ display: "flex", gap: 16 }}>
          <Link to="/admin/participants" style={styles.navLink}>Participants</Link>
          <Link to="/admin/role-requests" style={styles.navLink}>Role Requests</Link>
        </div>
      </nav>
      <div style={styles.content}>
        <h1 style={styles.heading}>Pending Participants</h1>
        {loading ? (
          <p style={{ color: "#64748b" }}>Loading...</p>
        ) : participants.length === 0 ? (
          <p style={{ color: "#64748b" }}>No pending participants.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {["Code", "Name", "Email", "Type", "Status", "Action"].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {participants.map((p) => (
                <tr key={p.id}>
                  <td style={styles.td}>{p.participantCode}</td>
                  <td style={styles.td}>{p.firstName} {p.lastName}</td>
                  <td style={styles.td}>{p.email}</td>
                  <td style={styles.td}>{p.accountType}</td>
                  <td style={styles.td}>{p.accountStatus}</td>
                  <td style={styles.td}>
                    <Link to={`/admin/participants/${p.id}`} style={styles.actionBtn}>Review</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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
  navLink: { color: "var(--color-text-secondary, #666666)", textDecoration: "none", fontSize: 14, fontWeight: 500 },
  content: { maxWidth: 1100, margin: "0 auto", padding: "40px 24px" },
  heading: { color: "var(--color-text-primary, #1A1A1A)", fontSize: 24, marginBottom: 28, fontFamily: "var(--font-serif, serif)" },
  table: { width: "100%", borderCollapse: "collapse", background: "#FFFFFF", border: "1px solid #E5E5E5", borderRadius: 8, overflow: "hidden" },
  th: { color: "var(--color-text-secondary, #666666)", fontSize: 12, textAlign: "left", padding: "12px 16px", textTransform: "uppercase", letterSpacing: 1, borderBottom: "1px solid #E5E5E5", background: "#F5F5F2" },
  td: { color: "var(--color-text-primary, #1A1A1A)", fontSize: 14, padding: "14px 16px", borderBottom: "1px solid #E5E5E5" },
  actionBtn: { color: "var(--color-text-primary, #1A1A1A)", textDecoration: "none", fontWeight: 600, fontSize: 13, background: "#F5F5F2", border: "1px solid #D4D4D4", borderRadius: 4, padding: "6px 14px", display: "inline-block" },
};
