import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../api/endpoints";
import toast from "react-hot-toast";

export default function AdminRoleRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi.getPendingRoleRequests().then((r) => setRequests(r.data)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const act = async (id: string, action: "approve" | "reject" | "revoke") => {
    const comment = window.prompt(`Comment for ${action} (optional):`) || undefined;
    try {
      if (action === "approve") await adminApi.approveRoleRequest(id, comment);
      else if (action === "reject") await adminApi.rejectRoleRequest(id, comment);
      else await adminApi.revokeRoleRequest(id, comment);
      toast.success(`Role request ${action}d`);
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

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
        <h1 style={styles.heading}>Pending Role Requests</h1>
        {loading ? (
          <p style={{ color: "#64748b" }}>Loading...</p>
        ) : requests.length === 0 ? (
          <p style={{ color: "#64748b" }}>No pending role requests.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {["Participant", "Role", "Requested At", "Actions"].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td style={styles.td}>{r.participant?.email || r.participantId}</td>
                  <td style={styles.td}>{r.requestedRole}</td>
                  <td style={styles.td}>{new Date(r.requestedAt).toLocaleDateString()}</td>
                  <td style={styles.td}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <Btn id={`approve-${r.id}`} label="Approve" color="#34d399" onClick={() => act(r.id, "approve")} />
                      <Btn id={`reject-${r.id}`} label="Reject" color="#f87171" onClick={() => act(r.id, "reject")} />
                    </div>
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

function Btn({ label, color, onClick, id }: { id: string; label: string; color: string; onClick: () => void }) {
  return (
    <button id={id} onClick={onClick} style={{
      background: "#FFFFFF", border: `1px solid ${color}`, color,
      borderRadius: 4, padding: "6px 14px", cursor: "pointer", fontWeight: 600, fontSize: 12,
    }}>
      {label}
    </button>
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
  th: { color: "var(--color-text-secondary, #666666)", fontSize: 12, textAlign: "left" as const, padding: "12px 16px", textTransform: "uppercase" as const, letterSpacing: 1, borderBottom: "1px solid #E5E5E5", background: "#F5F5F2" },
  td: { color: "var(--color-text-primary, #1A1A1A)", fontSize: 14, padding: "14px 16px", borderBottom: "1px solid #E5E5E5" },
};
