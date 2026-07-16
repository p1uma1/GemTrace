import React, { useEffect } from "react";
import { useAuth } from "../../auth/AuthContext";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && isAuthenticated) navigate("/dashboard");
  }, [isAuthenticated, isLoading, navigate]);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>💎 GemTrace</h1>
        <p style={styles.sub}>Gemstone Traceability Platform</p>
        <button id="login-btn" style={styles.btn} onClick={login}>
          Sign In
        </button>
        <p style={styles.note}>
          Authentication is handled securely by Keycloak.
          <br />
          No password is ever stored by this application.
        </p>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
  },
  card: {
    background: "rgba(255,255,255,0.05)",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 16,
    padding: "48px 56px",
    textAlign: "center",
    maxWidth: 420,
    width: "100%",
  },
  title: { color: "#e2e8f0", fontSize: 32, margin: "0 0 8px" },
  sub: { color: "#94a3b8", marginBottom: 32 },
  btn: {
    background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "14px 48px",
    fontSize: 16,
    fontWeight: 600,
    cursor: "pointer",
    width: "100%",
    marginBottom: 24,
  },
  note: { color: "#64748b", fontSize: 13, lineHeight: 1.6 },
};
