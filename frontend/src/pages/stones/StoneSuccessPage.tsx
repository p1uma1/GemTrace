import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PageLayout from "../../components/PageLayout";
import { SecondaryButton } from "../../components/FormField";
import {
  getRegistrationRequestDetail,
  getOnChainPassport,
  type GemRegistrationResult,
  type PassportData,
} from "../../api/gemchain";

export default function StoneSuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialRegistration = (location.state as any)?.registration;

  const [registration, setRegistration] = useState<GemRegistrationResult | null>(initialRegistration || null);
  const [passport, setPassport] = useState<PassportData | null>(null);

  useEffect(() => {
    if (!initialRegistration?.id) return;

    // 1. Fetch registration request detail (GET /registration-requests/:id)
    getRegistrationRequestDetail(initialRegistration.id)
      .then(async (detail) => {
        setRegistration(detail);

        // 2. If mintedGemId is available (e.g. 0x...), fetch public passport details (GET /passports/:gemId)
        if (detail.mintedGemId) {
          try {
            const passportRes = await getOnChainPassport(detail.mintedGemId);
            setPassport(passportRes.passport);
          } catch (err) {
            console.warn("Could not fetch on-chain passport:", err);
          }
        }
      })
      .catch((err) => console.warn("Could not refresh registration detail:", err));
  }, [initialRegistration?.id]);

  if (!registration) {
    navigate("/stones");
    return null;
  }

  const isMinted = Boolean(registration.mintedGemId);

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
          Your gem registration request has been submitted to GemChain.
        </p>

        {/* Status indicator badge */}
        <div style={{ marginBottom: "var(--space-4)" }}>
          {isMinted ? (
            <span style={styles.mintedBadge}>✨ Minted On-Chain (GemID: {registration.mintedGemId?.slice(0, 10)}...)</span>
          ) : (
            <span style={styles.pendingBadge}>⏳ Pending Operator On-Chain Minting</span>
          )}
        </div>

        <p style={styles.code}>Request Code: {registration.requestCode ?? `GR-${registration.id?.slice(0, 8).toUpperCase()}`}</p>

        <div style={styles.actions}>
          <SecondaryButton onClick={() => navigate("/stones")}>Return to Stones</SecondaryButton>
        </div>

        {/* On-Chain Passport Box if Minted */}
        {passport && (
          <div style={styles.passportBox}>
            <div style={styles.passportHeader}>
              <span>📜 Sepolia Ethereum Passport</span>
              <span style={{ fontSize: "12px", color: "#16a34a" }}>Token #{passport.tokenId}</span>
            </div>
            <div style={styles.passportGrid}>
              <div>
                <span style={styles.cardLabel}>ON-CHAIN GEM ID</span>
                <p style={styles.monoText}>{passport.gemId.slice(0, 12)}...</p>
              </div>
              <div>
                <span style={styles.cardLabel}>OWNER</span>
                <p style={styles.monoText}>{passport.owner.slice(0, 10)}...</p>
              </div>
              <div>
                <span style={styles.cardLabel}>CUSTODIAN</span>
                <p style={styles.monoText}>{passport.custodian.slice(0, 10)}...</p>
              </div>
              <div>
                <span style={styles.cardLabel}>LIFECYCLE STATE</span>
                <p style={styles.cardValue}>{["Rough", "Split", "Cut", "Polished"][passport.state] || "Rough"}</p>
              </div>
            </div>
            {passport.ethTxHash && (
              <a
                href={`https://sepolia.etherscan.io/tx/${passport.ethTxHash}`}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.link}
              >
                View Mint Transaction on Etherscan ↗
              </a>
            )}
          </div>
        )}

        {/* Attached Compliance Documents List */}
        {(registration as any)?.documents && (registration as any).documents.length > 0 && (
          <div style={styles.documentsBox}>
            <p style={styles.documentsTitle}>📑 Attached CSR Compliance Documents</p>
            {(registration as any).documents.map((doc: any) => (
              <div key={doc.id} style={styles.documentRow}>
                <span>📄 Document ID: {doc.fileId.slice(0, 8)}...</span>
                <a
                  href={`http://localhost:3100/uploads/${doc.fileId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={styles.downloadLink}
                >
                  Download File ↗
                </a>
              </div>
            ))}
          </div>
        )}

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
  pendingBadge: {
    padding: "4px 12px",
    backgroundColor: "#eff6ff",
    color: "#2563eb",
    border: "1px solid #bfdbfe",
    borderRadius: "999px",
    fontSize: "var(--text-xs)",
    fontWeight: 600,
  },
  mintedBadge: {
    padding: "4px 12px",
    backgroundColor: "#f0fdf4",
    color: "#16a34a",
    border: "1px solid #bbf7d0",
    borderRadius: "999px",
    fontSize: "var(--text-xs)",
    fontWeight: 600,
  },
  passportBox: {
    width: "100%",
    maxWidth: 360,
    border: "1px solid #bbf7d0",
    backgroundColor: "#f0fdf4",
    borderRadius: "var(--radius-lg)",
    padding: "var(--space-4)",
    marginBottom: "var(--space-6)",
    textAlign: "left" as const,
  },
  passportHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontWeight: 700,
    fontSize: "var(--text-xs)",
    color: "#15803d",
    marginBottom: "var(--space-3)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.05em",
  },
  passportGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "var(--space-3)",
  },
  monoText: {
    fontFamily: "monospace",
    fontSize: "var(--text-xs)",
    fontWeight: 600,
    color: "var(--color-text-primary)",
  },
  link: {
    display: "inline-block",
    marginTop: "var(--space-3)",
    fontSize: "var(--text-xs)",
    color: "#0284c7",
    textDecoration: "none",
    fontWeight: 600,
  },
  documentsBox: {
    width: "100%",
    maxWidth: 360,
    border: "1px solid var(--color-border)",
    backgroundColor: "var(--color-surface)",
    borderRadius: "var(--radius-lg)",
    padding: "var(--space-4)",
    marginBottom: "var(--space-6)",
    textAlign: "left" as const,
  },
  documentsTitle: {
    fontSize: "var(--text-xs)",
    fontWeight: 700,
    color: "var(--color-text-secondary)",
    marginBottom: "var(--space-2)",
    textTransform: "uppercase" as const,
  },
  documentRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "var(--text-xs)",
    padding: "var(--space-2) 0",
    borderBottom: "1px dashed var(--color-border)",
  },
  downloadLink: {
    color: "#2563eb",
    fontWeight: 600,
    textDecoration: "none",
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
