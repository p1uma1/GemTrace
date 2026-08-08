import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PageLayout from "../../components/PageLayout";
import { SecondaryButton } from "../../components/FormField";

export default function StoneSuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  // GemChain returns a GemRegistrationRequestView
  const registration = (location.state as any)?.registration;

  if (!registration) {
    // Direct navigation without state (e.g. page refresh) — nothing to show
    navigate("/stones");
    return null;
  }

  return (
    <PageLayout maxWidth="var(--container-md)">
      <div style={styles.wrapper}>
        <div style={styles.checkCircle}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M6 14L11.5 19.5L22 8" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <h1 style={styles.title}>Registered on GemChain!</h1>
        <p style={styles.subtitle}>
          Your gem registration request has been submitted to GemChain. Once an authorized
          operator reviews and mints it, you will receive a blockchain passport for this gem.
        </p>

        <p style={styles.code}>Request Code: {registration.requestCode ?? registration.id?.slice(0, 8).toUpperCase()}</p>

        <div style={styles.actions}>
          <SecondaryButton onClick={() => navigate("/stones")}>Return to Stones</SecondaryButton>
        </div>

        <div style={styles.card}>
          <div style={styles.cardThumb}>💎</div>
          <div style={styles.cardBody}>
            <p style={styles.cardTitle}>{registration.gemstoneType}</p>
            <p style={styles.cardSubtitle}>{registration.originDescription}</p>
            <div style={styles.cardRow}>
              <div>
                <p style={styles.cardLabel}>WEIGHT</p>
                <p style={styles.cardValue}>{registration.weightCarats ? `${registration.weightCarats} ct` : "—"}</p>
              </div>
              <div>
                <p style={styles.cardLabel}>SHAPE</p>
                <p style={styles.cardValue}>{registration.shape || "—"}</p>
              </div>
              <div>
                <p style={styles.cardLabel}>COUNTRY</p>
                <p style={styles.cardValue}>{registration.mineCountry || "—"}</p>
              </div>
              <div>
                <p style={styles.cardLabel}>COLOUR</p>
                <p style={styles.cardValue}>{registration.color || "—"}</p>
              </div>
            </div>
          </div>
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
    textAlign: "center" as const,
    paddingTop: "var(--space-10)",
  },
  checkCircle: {
    width: 56,
    height: 56,
    borderRadius: "50%",
    backgroundColor: "var(--color-success, #2e7d32)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "var(--space-6)",
  },
  title: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-2xl)",
    color: "var(--color-text-primary)",
    marginBottom: "var(--space-3)",
  },
  subtitle: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    maxWidth: 440,
    lineHeight: "var(--leading-relaxed)",
    marginBottom: "var(--space-4)",
  },
  code: {
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-medium)" as any,
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-mono, monospace)",
    marginBottom: "var(--space-8)",
  },
  actions: {
    display: "flex",
    gap: "var(--space-3)",
    marginBottom: "var(--space-12)",
  },
  card: {
    width: "100%",
    maxWidth: 360,
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    overflow: "hidden",
    textAlign: "left" as const,
    backgroundColor: "var(--color-surface)",
  },
  cardThumb: {
    height: 140,
    backgroundColor: "var(--color-bg-alt)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "2.5rem",
    borderBottom: "1px solid var(--color-border)",
  },
  cardBody: {
    padding: "var(--space-5)",
  },
  cardTitle: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-lg)",
    color: "var(--color-text-primary)",
    marginBottom: "var(--space-1)",
  },
  cardSubtitle: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-secondary)",
    marginBottom: "var(--space-4)",
  },
  cardRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "var(--space-3)",
  },
  cardLabel: {
    fontSize: "0.6875rem",
    color: "var(--color-text-tertiary)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.05em",
    marginBottom: 2,
  },
  cardValue: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-primary)",
    fontWeight: "var(--weight-medium)" as any,
  },
};
