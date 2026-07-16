import React from "react";
import { useAuth } from "../../auth/AuthContext";

export default function AccessDeniedPage() {
  const { logout } = useAuth();
  return (
    <div style={styles.container}>
      <h1 style={styles.code}>403</h1>
      <p style={styles.msg}>Access Denied</p>
      <p style={styles.sub}>You do not have permission to view this page.</p>
      <button id="logout-denied" style={styles.btn} onClick={logout}>Sign Out</button>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: "100vh", background: "#0f172a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 },
  code: { color: "#f87171", fontSize: 80, margin: 0 },
  msg: { color: "#e2e8f0", fontSize: 22, margin: 0 },
  sub: { color: "#64748b", fontSize: 15 },
  btn: { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "#94a3b8", borderRadius: 8, padding: "10px 24px", cursor: "pointer", marginTop: 16 },
};
