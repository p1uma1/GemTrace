import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import PageLayout from "../../components/PageLayout";
import { PrimaryButton, SecondaryButton } from "../../components/FormField";
import { INDUSTRY_ROLES } from "../../components/RoleCard";

const STEPS = [
  { n: 1, title: "Create your account",         desc: "Register your email and password securely through GemTrace's identity service." },
  { n: 2, title: "Verify your email",            desc: "Confirm your email address before continuing." },
  { n: 3, title: "Complete your profile",        desc: "Add your personal details, place of birth, phone number and country." },
  { n: 4, title: "Select your industry roles",   desc: "Tell us which part of the gem and jewellery supply chain you operate in." },
  { n: 5, title: "Upload supporting documents",  desc: "Provide identity and business registration documents for compliance review." },
  { n: 6, title: "Accept the Code of Conduct",   desc: "Agree to GemTrace's terms, privacy policy and code of conduct." },
  { n: 7, title: "Submit for review",            desc: "Our compliance team reviews your application and approves your access." },
];

export default function RegisterPage() {
  const { register, isAuthenticated, isLoading } = useAuth();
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

        {/* ── Left: hero + info ── */}
        <div style={styles.left}>
          <div style={styles.badge}>Industry professionals only</div>

          <h1 style={styles.title}>Sign up for GemTrace</h1>
          <p style={styles.subtitle}>
            Join the gemstone traceability platform connecting miners, labs,
            traders, cutters, jewellers and retailers worldwide.
          </p>

          {/* Role chips */}
          <div style={styles.rolesSection}>
            <p style={styles.rolesLabel}>Open to professionals in</p>
            <div style={styles.rolesGrid}>
              {INDUSTRY_ROLES.map(r => (
                <span key={r.id} style={styles.roleChip}>
                  {r.icon} {r.label}
                </span>
              ))}
            </div>
          </div>

          {/* Steps */}
          <div style={styles.stepsSection}>
            <p style={styles.rolesLabel}>How it works</p>
            <div style={styles.stepsList}>
              {STEPS.map(step => (
                <div key={step.n} style={styles.stepRow}>
                  <div style={styles.stepNum}>{step.n}</div>
                  <div>
                    <div style={styles.stepTitle}>{step.title}</div>
                    <div style={styles.stepDesc}>{step.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right: action card ── */}
        <div style={styles.right}>
          <div style={styles.card}>
            <div style={styles.cardTop}>
              <h2 style={styles.cardTitle}>Create your account</h2>
              <p style={styles.cardSub}>
                Your account is created securely via GemTrace's identity service.
                You'll set your email and password there, then return here to
                complete your compliance profile.
              </p>
            </div>

            <div style={styles.divider} />

            <div style={styles.whatYoullNeed}>
              <p style={styles.needLabel}>What you'll need</p>
              <ul style={styles.needList}>
                {[
                  "A valid email address",
                  "Government-issued ID",
                  "Business registration documents",
                  "~10 minutes to complete the application",
                ].map(item => (
                  <li key={item} style={styles.needItem}>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0, marginTop: 2 }}>
                      <path d="M2.5 7L5.5 10L11.5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div style={styles.actions}>
              <PrimaryButton
                onClick={register}
                style={{ width: "100%", justifyContent: "center", padding: "14px" }}
              >
                Create account →
              </PrimaryButton>

              <SecondaryButton
                onClick={() => navigate("/login")}
                style={{ width: "100%", justifyContent: "center" }}
              >
                I already have an account
              </SecondaryButton>
            </div>

            <p style={styles.legal}>
              By creating an account you agree to our{" "}
              <a href="#" style={styles.legalLink}>Terms of Use</a>,{" "}
              <a href="#" style={styles.legalLink}>Privacy Policy</a> and{" "}
              <a href="#" style={styles.legalLink}>Code of Conduct</a>.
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
    gridTemplateColumns: "1fr 400px",
    gap: "var(--space-16)",
    alignItems: "flex-start",
    paddingTop: "var(--space-8)",
    paddingBottom: "var(--space-16)",
  },
  left: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-8)",
  },

  badge: {
    display: "inline-block",
    padding: "var(--space-1) var(--space-3)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-full)",
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-medium)" as any,
    color: "var(--color-text-secondary)",
    letterSpacing: "0.04em",
    fontFamily: "var(--font-sans)",
    width: "fit-content",
  },
  title: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-5xl)",
    fontWeight: "var(--weight-regular)" as any,
    color: "var(--color-text-primary)",
    lineHeight: "var(--leading-tight)",
    marginTop: "calc(-1 * var(--space-4))",
  },
  subtitle: {
    fontSize: "var(--text-lg)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
    fontFamily: "var(--font-sans)",
    maxWidth: 480,
  },

  // Roles
  rolesSection: {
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

  // Steps
  stepsSection: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-4)",
  },
  stepsList: {
    display: "flex",
    flexDirection: "column",
    gap: "0",
    borderLeft: "1.5px solid var(--color-border)",
    paddingLeft: "var(--space-5)",
    marginLeft: "var(--space-3)",
  },
  stepRow: {
    display: "flex",
    gap: "var(--space-4)",
    paddingBottom: "var(--space-5)",
    position: "relative" as const,
  },
  stepNum: {
    position: "absolute" as const,
    left: "calc(-1 * var(--space-5) - var(--space-3) + 1px)",
    top: 0,
    transform: "translateX(-50%)",
    width: 26,
    height: 26,
    borderRadius: "50%",
    border: "1.5px solid var(--color-border)",
    backgroundColor: "var(--color-bg)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
    flexShrink: 0,
  },
  stepTitle: {
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-medium)" as any,
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-sans)",
    marginBottom: "var(--space-1)",
  },
  stepDesc: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
    fontFamily: "var(--font-sans)",
  },

  // Right card
  right: {
    position: "sticky" as const,
    top: "calc(var(--navbar-height) + var(--space-8))",
  },
  card: {
    backgroundColor: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-xl)",
    boxShadow: "var(--shadow-md)",
    overflow: "hidden",
  },
  cardTop: {
    padding: "var(--space-7) var(--space-7) var(--space-6)",
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-3)",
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
  divider: {
    height: 1,
    backgroundColor: "var(--color-border)",
    margin: "0",
  },
  whatYoullNeed: {
    padding: "var(--space-5) var(--space-7)",
    backgroundColor: "var(--color-bg-alt)",
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-3)",
  },
  needLabel: {
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-secondary)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.06em",
    fontFamily: "var(--font-sans)",
  },
  needList: {
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-2)",
  },
  needItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "var(--space-2)",
    fontSize: "var(--text-sm)",
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-sans)",
    lineHeight: "var(--leading-relaxed)",
  },
  actions: {
    padding: "var(--space-6) var(--space-7)",
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-3)",
    borderTop: "1px solid var(--color-border)",
  },
  legal: {
    padding: "0 var(--space-7) var(--space-5)",
    fontSize: "var(--text-xs)",
    color: "var(--color-text-tertiary)",
    textAlign: "center" as const,
    lineHeight: "var(--leading-relaxed)",
    fontFamily: "var(--font-sans)",
  },
  legalLink: {
    color: "var(--color-text-secondary)",
    fontWeight: "var(--weight-medium)" as any,
  },
};
