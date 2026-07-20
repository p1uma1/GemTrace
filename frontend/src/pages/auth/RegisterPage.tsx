import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import PageLayout from "../../components/PageLayout";
import { PrimaryButton, SecondaryButton } from "../../components/FormField";
import { INDUSTRY_ROLES } from "../../components/RoleCard";

export default function RegisterPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate("/onboarding/profile", { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) return null;

  return (
    <PageLayout maxWidth="var(--container-lg)">
      <div style={styles.wrapper}>
        {/* Left — hero text */}
        <div style={styles.left}>
          <h1 style={styles.title}>Sign up for GemTrace</h1>
          <p style={styles.subtitle}>
            Join the gemstone traceability platform trusted by miners, labs, traders, and jewellers worldwide.
          </p>

          {/* Role preview */}
          <div style={styles.rolesPreview}>
            <div style={styles.rolesLabel}>Open to industry professionals:</div>
            <div style={styles.rolesGrid}>
              {INDUSTRY_ROLES.map(r => (
                <div key={r.id} style={styles.roleChip}>
                  <span>{r.icon}</span>
                  <span>{r.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Steps preview */}
          <div style={styles.stepsList}>
            {[
              "Create your account & verify email",
              "Complete your personal & business details",
              "Select your industry roles",
              "Upload supporting evidence",
              "Accept the Code of Conduct",
              "Submit for compliance review",
            ].map((step, i) => (
              <div key={i} style={styles.stepItem}>
                <div style={styles.stepNum}>{i + 1}</div>
                <span style={styles.stepText}>{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right — action card */}
        <div style={styles.right}>
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Create your account</h2>
            <p style={styles.cardSub}>
              Account creation is handled securely via GemTrace's identity service.
              You'll be redirected to complete your email and password.
            </p>

            <div style={styles.actions}>
              <PrimaryButton
                onClick={() => login()}
                style={{ width: "100%", justifyContent: "center", padding: "14px" }}
              >
                Sign up with GemTrace
              </PrimaryButton>
              <SecondaryButton
                onClick={() => navigate("/login")}
                style={{ width: "100%", justifyContent: "center" }}
              >
                I already have an account
              </SecondaryButton>
            </div>

            <p style={styles.legalNote}>
              By signing up, you agree to the{" "}
              <a href="#" style={styles.link}>Terms of Use</a>,{" "}
              <a href="#" style={styles.link}>Privacy Policy</a>, and{" "}
              <a href="#" style={styles.link}>Code of Conduct</a>.
            </p>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: "grid",
    gridTemplateColumns: "1fr 420px",
    gap: "var(--space-16)",
    alignItems: "flex-start",
    paddingTop: "var(--space-8)",
  },
  left: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-8)",
  },
  title: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-5xl)",
    fontWeight: "var(--weight-regular)" as any,
    color: "var(--color-text-primary)",
    lineHeight: "var(--leading-tight)",
  },
  subtitle: {
    fontSize: "var(--text-lg)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
  },
  rolesPreview: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-3)",
  },
  rolesLabel: {
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-secondary)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.06em",
    fontFamily: "var(--font-sans)",
  },
  rolesGrid: {
    display: "flex",
    flexWrap: "wrap" as const,
    gap: "var(--space-2)",
  },
  roleChip: {
    display: "inline-flex",
    alignItems: "center",
    gap: "var(--space-1)",
    padding: "var(--space-1) var(--space-3)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-full)",
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    backgroundColor: "var(--color-surface)",
    fontFamily: "var(--font-sans)",
  },
  stepsList: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-4)",
  },
  stepItem: {
    display: "flex",
    alignItems: "center",
    gap: "var(--space-3)",
  },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: "50%",
    border: "1.5px solid var(--color-border-input)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
    flexShrink: 0,
  },
  stepText: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-sans)",
  },
  right: {
    position: "sticky" as const,
    top: "calc(var(--navbar-height) + var(--space-8))",
  },
  card: {
    padding: "var(--space-8)",
    backgroundColor: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-xl)",
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-5)",
    boxShadow: "var(--shadow-md)",
  },
  cardTitle: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-2xl)",
    fontWeight: "var(--weight-regular)" as any,
    color: "var(--color-text-primary)",
  },
  cardSub: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
    fontFamily: "var(--font-sans)",
  },
  actions: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-3)",
  },
  legalNote: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-tertiary)",
    textAlign: "center" as const,
    lineHeight: "var(--leading-relaxed)",
    fontFamily: "var(--font-sans)",
  },
  link: {
    color: "var(--color-text-primary)",
    fontWeight: "var(--weight-medium)" as any,
  },
};
