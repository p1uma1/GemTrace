import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import PageLayout from "../../components/PageLayout";
import { PrimaryButton } from "../../components/FormField";

export default function LoginPage() {
  const { login, isAuthenticated, isLoading, isAdmin } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!isLoading && isAuthenticated) {
      if (isAdmin()) {
        navigate("/admin/participants", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    }
  }, [isAuthenticated, isLoading, isAdmin, navigate]);

  if (isLoading) return <LoadingScreen />;

  return (
    <PageLayout maxWidth="var(--container-sm)">
      <div style={styles.hero}>
        <h1 style={styles.title}>Welcome back</h1>
        <p style={styles.subtitle}>
          Log in to your GemTrace account to access the gemstone traceability platform.
        </p>

        <div style={styles.card}>
          <PrimaryButton onClick={login} style={{ width: "100%", justifyContent: "center", padding: "14px" }}>
            Log in with GemTrace
          </PrimaryButton>

          <div style={styles.divider}>
            <span style={styles.dividerText}>or</span>
          </div>

          <p style={styles.registerPrompt}>
            Don't have an account?{" "}
            <a href="/register" style={styles.link}>Sign up</a>
          </p>
        </div>

        <p style={styles.legalNote}>
          By logging in, you agree to the{" "}
          <a href="#" style={styles.link}>Terms of Use</a> and{" "}
          <a href="#" style={styles.link}>Privacy Policy</a>.
        </p>
      </div>
    </PageLayout>
  );
}

function LoadingScreen() {
  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "var(--color-bg)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "var(--space-4)",
      animation: "fade-in 300ms ease",
    }}>
      <div style={{
        width: 36,
        height: 36,
        border: "3px solid var(--color-border)",
        borderTopColor: "var(--color-text-primary)",
        borderRadius: "50%",
        animation: "spin 0.7s linear infinite",
      }} />
      <p style={{
        fontSize: "var(--text-sm)",
        color: "var(--color-text-tertiary)",
        fontFamily: "var(--font-sans)",
      }}>
        Loading…
      </p>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  hero: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-6)",
    paddingTop: "var(--space-8)",
  },
  title: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-4xl)",
    fontWeight: "var(--weight-regular)" as any,
    color: "var(--color-text-primary)",
    lineHeight: "var(--leading-tight)",
  },
  subtitle: {
    fontSize: "var(--text-base)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
    marginTop: "-var(--space-3)",
  },
  card: {
    padding: "var(--space-8)",
    backgroundColor: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-xl)",
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-5)",
    boxShadow: "var(--shadow-sm)",
  },
  divider: {
    display: "flex",
    alignItems: "center",
    gap: "var(--space-3)",
  },
  dividerText: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-tertiary)",
    fontFamily: "var(--font-sans)",
    padding: "0 var(--space-2)",
  },
  registerPrompt: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    textAlign: "center" as const,
    fontFamily: "var(--font-sans)",
  },
  link: {
    color: "var(--color-text-primary)",
    fontWeight: "var(--weight-medium)" as any,
    textDecoration: "underline",
    textUnderlineOffset: 2,
  },
  legalNote: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-tertiary)",
    textAlign: "center" as const,
    lineHeight: "var(--leading-relaxed)",
    fontFamily: "var(--font-sans)",
  },
};
