import React from "react";
import { useAuth } from "../../auth/AuthContext";

export default function RegisterPage() {
  const { login } = useAuth();

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>💎 GemTrace</h1>
        <h2 style={styles.heading}>Create an Account</h2>
        <p style={styles.body}>
          Account registration is handled through our secure identity provider.
          <br />
          Click below to register — you will be redirected to the sign-up page.
        </p>
        <button
          id="register-btn"
          style={styles.btn}
          onClick={() =>
            (window.location.href =
              "http://localhost:8080/realms/gem-traceability/protocol/openid-connect/registrations?client_id=gem-traceability-web&response_type=code&scope=openid&redirect_uri=http://localhost:5173/complete-profile")
          }
        >
          Register Now
        </button>
        <p style={styles.note}>
          Already have an account?{" "}
          <span style={styles.link} onClick={login}>
            Sign In
          </span>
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
    maxWidth: 460,
    width: "100%",
  },
  title: { color: "#e2e8f0", fontSize: 28, margin: "0 0 8px" },
  heading: { color: "#c7d2fe", fontSize: 22, marginBottom: 16 },
  body: { color: "#94a3b8", marginBottom: 32, lineHeight: 1.7 },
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
    marginBottom: 20,
  },
  note: { color: "#64748b", fontSize: 14 },
  link: { color: "#818cf8", cursor: "pointer", textDecoration: "underline" },
};
