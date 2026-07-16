import React, { useEffect, useState } from "react";
import { participantApi, roleRequestApi } from "../../api/endpoints";

const STATUS_COLORS: Record<string, string> = {
  EMAIL_VERIFICATION_PENDING: "#fbbf24",
  PROFILE_INCOMPLETE: "#94a3b8",
  REVIEW_PENDING: "#60a5fa",
  MORE_INFORMATION_REQUIRED: "#f97316",
  APPROVED: "#34d399",
  REJECTED: "#f87171",
  SUSPENDED: "#fb923c",
  REVOKED: "#6b7280",
};

export default function ApplicationStatusPage() {
  const [profile, setProfile] = useState<any>(null);
  const [roleRequests, setRoleRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([participantApi.getMe(), roleRequestApi.getMe()])
      .then(([p, rr]) => {
        setProfile(p.data);
        setRoleRequests(rr.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const statusColor = STATUS_COLORS[profile?.accountStatus] || "#94a3b8";

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Application Status</h1>

        <div style={styles.statusBadge(statusColor)}>
          {profile?.accountStatus?.replace(/_/g, " ")}
        </div>

        <div style={styles.section}>
          <Row label="Participant Code" value={profile?.participantCode} />
          <Row label="Name" value={`${profile?.firstName} ${profile?.lastName}`} />
          <Row label="Email" value={profile?.email} />
          <Row label="Account Type" value={profile?.accountType} />
          <Row label="Country" value={profile?.country || "—"} />
        </div>

        <h2 style={styles.sectionTitle}>Role Requests</h2>
        {roleRequests.length === 0 ? (
          <p style={{ color: "#64748b" }}>No role requests found.</p>
        ) : (
          <div style={styles.section}>
            {roleRequests.map((rr) => (
              <div key={rr.id} style={styles.roleRow}>
                <span style={{ color: "#c7d2fe", fontWeight: 600 }}>{rr.requestedRole}</span>
                <span style={{ color: STATUS_COLORS[rr.status] || "#94a3b8", fontSize: 13 }}>
                  {rr.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {profile?.accountStatus === "MORE_INFORMATION_REQUIRED" && (
          <div style={styles.alert}>
            ⚠️ The administrator has requested more information. Please update your profile.
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      <span style={{ color: "#64748b", fontSize: 14 }}>{label}</span>
      <span style={{ color: "#e2e8f0", fontSize: 14 }}>{value || "—"}</span>
    </div>
  );
}

function Loader() {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", background: "#0f172a" }}>
      <p style={{ color: "#94a3b8" }}>Loading...</p>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  } as React.CSSProperties,
  card: {
    background: "rgba(255,255,255,0.05)",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 16,
    padding: "40px 48px",
    width: "100%",
    maxWidth: 600,
  } as React.CSSProperties,
  title: { color: "#e2e8f0", fontSize: 26, marginBottom: 24 } as React.CSSProperties,
  statusBadge: (color: string) => ({
    display: "inline-block",
    background: `${color}22`,
    border: `1px solid ${color}`,
    color,
    borderRadius: 20,
    padding: "6px 20px",
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: 1,
    marginBottom: 32,
  } as React.CSSProperties),
  section: { marginBottom: 32 } as React.CSSProperties,
  sectionTitle: { color: "#94a3b8", fontSize: 16, marginBottom: 16 } as React.CSSProperties,
  roleRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "10px 0",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
  } as React.CSSProperties,
  alert: {
    background: "rgba(249,115,22,0.1)",
    border: "1px solid rgba(249,115,22,0.4)",
    borderRadius: 8,
    padding: "14px 18px",
    color: "#fdba74",
    fontSize: 14,
  } as React.CSSProperties,
};
