import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import PageLayout from "../../components/PageLayout";
import { PrimaryButton } from "../../components/FormField";

export default function AccessDeniedPage() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <PageLayout maxWidth="var(--container-sm)">
      <div style={styles.wrapper}>
        <div style={styles.icon}>🚫</div>
        <h1 style={styles.title}>Access Denied</h1>
        <p style={styles.body}>
          You don't have permission to view this page. If you believe this is an error, please contact the GemTrace support team.
        </p>
        <div style={styles.actions}>
          <PrimaryButton onClick={() => navigate(isAuthenticated ? "/application-status" : "/login")}>
            {isAuthenticated ? "Go to My Application" : "Log in"}
          </PrimaryButton>
          {isAuthenticated && (
            <button style={styles.linkBtn} onClick={logout}>Log out</button>
          )}
        </div>
      </div>
    </PageLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "var(--space-6)",
    textAlign: "center" as const,
    paddingTop: "var(--space-16)",
  },
  icon: { fontSize: "3rem" },
  title: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-3xl)",
    fontWeight: "var(--weight-regular)" as any,
    color: "var(--color-text-primary)",
  },
  body: {
    fontSize: "var(--text-base)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
    maxWidth: 400,
    fontFamily: "var(--font-sans)",
  },
  actions: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-3)",
    alignItems: "center",
  },
  linkBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    textDecoration: "underline",
    fontFamily: "var(--font-sans)",
    padding: 0,
  },
};
