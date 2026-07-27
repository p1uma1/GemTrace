import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import PageLayout from "../components/PageLayout";
import { PrimaryButton, SecondaryButton } from "../components/FormField";
import { INDUSTRY_ROLES } from "../components/RoleCard";

export default function LandingPage() {
  const { register, login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  console.log("loading: ",isLoading)
  console.log("Authenticated: ",isAuthenticated)

  React.useEffect(() => {
    if (!isLoading && isAuthenticated) {
      console.log("Authenticated: ",isAuthenticated)
      navigate("/dashboard", { replace: true });
      console.log("Authenticated: ",isAuthenticated)
      
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) return null;

  return (
    <PageLayout maxWidth="var(--container-xl)">
      {/* ── Hero Section ── */}
      <section style={styles.heroSection}>
        <div style={styles.heroBadge}>Blockchain Provenance & Traceability</div>
        <h1 style={styles.heroTitle}>Every Gem Has a Story.<br />GemTrace Tells It.</h1>
        <p style={styles.heroSubtitle}>
          The trusted digital infrastructure for gemstone origin, ethical supply chain verification,
          and transparent passport lifecycle tracking across the global industry.
        </p>

        <div style={styles.heroActions}>
          <PrimaryButton
            onClick={register}
            style={{ padding: "14px 32px", fontSize: "var(--text-base)" }}
          >
            Get Started →
          </PrimaryButton>
          <SecondaryButton
            onClick={login}
            style={{ padding: "14px 32px", fontSize: "var(--text-base)" }}
          >
            Log In
          </SecondaryButton>
        </div>

        {/* Feature Highlights Grid */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <span style={styles.statNumber}>8</span>
            <span style={styles.statLabel}>Supported Industry Roles</span>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statNumber}>100%</span>
            <span style={styles.statLabel}>Tamper-Proof Provenance</span>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statNumber}>ISO/KYC</span>
            <span style={styles.statLabel}>Compliance Verification</span>
          </div>
        </div>
      </section>

      {/* ── How It Works Section ── */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>How GemTrace Works</h2>
          <p style={styles.sectionSubtitle}>
            A end-to-end cryptographic lineage system tracking stones from mine to master jeweler.
          </p>
        </div>

        <div style={styles.flowGrid}>
          {[
            { step: "01", title: "Mine & Genesis", desc: "Rough gemstones recorded at origin with physical tracer tags or geological passports." },
            { step: "02", title: "Lab Certification", desc: "Independent gem labs attach spectroscopic data, origin verification, and grading analysis." },
            { step: "03", title: "Cutting & Trade", desc: "Lapidary and trading steps recorded with immutable chain-of-custody transfer records." },
            { step: "04", title: "Consumer Proof", desc: "End consumers scan a QR code to view the complete story and verifiable provenance of their gem." },
          ].map((item, idx) => (
            <div key={idx} style={styles.flowCard}>
              <span style={styles.flowStep}>{item.step}</span>
              <h3 style={styles.flowCardTitle}>{item.title}</h3>
              <p style={styles.flowCardDesc}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Industry Roles Section ── */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Empowering the Whole Supply Chain</h2>
          <p style={styles.sectionSubtitle}>
            Built specifically to accommodate every distinct role in the gem and jewelry ecosystem.
          </p>
        </div>

        <div style={styles.rolesGrid}>
          {INDUSTRY_ROLES.map((role) => (
            <div key={role.id} style={styles.roleCard}>
              <span style={styles.roleIcon}>{role.icon}</span>
              <h3 style={styles.roleTitle}>{role.label}</h3>
              <p style={styles.roleDescription}>{role.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Final Call to Action ── */}
      <section style={styles.ctaSection}>
        <h2 style={styles.ctaTitle}>Ready to Verify Your Gemstones?</h2>
        <p style={styles.ctaSubtitle}>
          Join leading miners, laboratories, and jewelers building trust in the global gem marketplace.
        </p>
        <PrimaryButton
          onClick={register}
          style={{ padding: "14px 36px", fontSize: "var(--text-base)", margin: "0 auto" }}
        >
          Create Your Account Today
        </PrimaryButton>
      </section>
    </PageLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  heroSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    padding: "var(--space-12) 0 var(--space-16)",
    maxWidth: 840,
    margin: "0 auto",
  },
  heroBadge: {
    display: "inline-block",
    padding: "var(--space-1) var(--space-4)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-full)",
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-medium)" as any,
    color: "var(--color-text-secondary)",
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    marginBottom: "var(--space-6)",
    backgroundColor: "var(--color-surface)",
  },
  heroTitle: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-5xl)",
    fontWeight: "var(--weight-regular)" as any,
    color: "var(--color-text-primary)",
    lineHeight: "var(--leading-tight)",
    marginBottom: "var(--space-6)",
  },
  heroSubtitle: {
    fontSize: "var(--text-xl)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
    marginBottom: "var(--space-8)",
    fontFamily: "var(--font-sans)",
  },
  heroActions: {
    display: "flex",
    gap: "var(--space-4)",
    justifyContent: "center",
    marginBottom: "var(--space-12)",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "var(--space-6)",
    width: "100%",
  },
  statCard: {
    padding: "var(--space-6)",
    backgroundColor: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "var(--space-1)",
  },
  statNumber: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-3xl)",
    color: "var(--color-text-primary)",
  },
  statLabel: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  section: {
    padding: "var(--space-12) 0",
    borderTop: "1px solid var(--color-border)",
  },
  sectionHeader: {
    textAlign: "center",
    marginBottom: "var(--space-10)",
    maxWidth: 600,
    margin: "0 auto var(--space-10)",
  },
  sectionTitle: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-3xl)",
    color: "var(--color-text-primary)",
    marginBottom: "var(--space-3)",
  },
  sectionSubtitle: {
    fontSize: "var(--text-base)",
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
  },
  flowGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "var(--space-6)",
  },
  flowCard: {
    padding: "var(--space-6)",
    backgroundColor: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-3)",
  },
  flowStep: {
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-tertiary)",
    fontFamily: "var(--font-sans)",
  },
  flowCardTitle: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-lg)",
    color: "var(--color-text-primary)",
  },
  flowCardDesc: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
    fontFamily: "var(--font-sans)",
  },
  rolesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "var(--space-6)",
  },
  roleCard: {
    padding: "var(--space-6)",
    backgroundColor: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-2)",
  },
  roleIcon: {
    fontSize: "24px",
    marginBottom: "var(--space-1)",
  },
  roleTitle: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-lg)",
    color: "var(--color-text-primary)",
  },
  roleDescription: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
    fontFamily: "var(--font-sans)",
  },
  ctaSection: {
    padding: "var(--space-16) var(--space-8)",
    backgroundColor: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-xl)",
    textAlign: "center",
    margin: "var(--space-12) 0",
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-4)",
    alignItems: "center",
  },
  ctaTitle: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-4xl)",
    color: "var(--color-text-primary)",
  },
  ctaSubtitle: {
    fontSize: "var(--text-base)",
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
    maxWidth: 540,
    marginBottom: "var(--space-4)",
  },
};
