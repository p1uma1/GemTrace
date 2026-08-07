import React, { useEffect, useState } from "react";
import {
  fetchSepoliaBalance,
  getSavedWalletPasskey,
  registerWalletPasskey,
  signTransactionWithPasskey,
  PasskeyCredentialData,
} from "../lib/sepoliaPasskeyWallet";

interface SepoliaWalletWidgetProps {
  walletAddress: string;
  userEmail?: string;
  accountStatus?: string;
}

export default function SepoliaWalletWidget({
  walletAddress,
  userEmail = "",
  accountStatus = "APPROVED",
}: SepoliaWalletWidgetProps) {
  const [balance, setBalance] = useState<string>("0.0000");
  const [loadingBalance, setLoadingBalance] = useState<boolean>(false);
  const [passkeyData, setPasskeyData] = useState<PasskeyCredentialData | null>(null);
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [isSigning, setIsSigning] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (walletAddress) {
      setPasskeyData(getSavedWalletPasskey(walletAddress));
      loadBalance();
    }
  }, [walletAddress]);

  const loadBalance = async () => {
    if (!walletAddress) return;
    setLoadingBalance(true);
    const bal = await fetchSepoliaBalance(walletAddress);
    setBalance(bal);
    setLoadingBalance(false);
  };

  const handleCopyAddress = () => {
    if (!walletAddress) return;
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSetupPasskey = async () => {
    if (!walletAddress) return;
    setIsRegistering(true);
    setStatusMessage(null);
    try {
      const data = await registerWalletPasskey(walletAddress, userEmail);
      setPasskeyData(data);
      setStatusMessage({
        type: "success",
        text: "Passkey registered successfully! Your Sepolia wallet is now secured by device biometrics.",
      });
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err.message || "Failed to create device passkey.",
      });
    } finally {
      setIsRegistering(false);
    }
  };

  const handleTestPasskeySigning = async () => {
    if (!walletAddress) return;
    setIsSigning(true);
    setStatusMessage(null);
    try {
      const res = await signTransactionWithPasskey(
        walletAddress,
        `Authorize GemTrace Sepolia Transaction at ${new Date().toISOString()}`
      );
      if (res.authorized) {
        setStatusMessage({
          type: "success",
          text: `Biometric Authorization Verified! Signed WebAuthn Assertion generated for Sepolia.`,
        });
      }
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err.message || "Biometric transaction signing failed.",
      });
    } finally {
      setIsSigning(false);
    }
  };

  if (!walletAddress) {
    return (
      <div style={styles.card}>
        <div style={styles.header}>
          <span style={styles.title}>Ethereum Sepolia Wallet</span>
        </div>
        <p style={styles.subtext}>
          Wallet address will be generated upon account approval ({accountStatus}) by compliance admin.
        </p>
      </div>
    );
  }

  const shortAddress = `${walletAddress.substring(0, 6)}...${walletAddress.substring(38)}`;

  return (
    <div style={styles.card}>
      <div style={styles.topRow}>
        <div style={styles.networkBadge}>
          <span style={styles.dot} />
          Sepolia Testnet (Chain ID 11155111)
        </div>
        {passkeyData ? (
          <span style={styles.passkeySecuredBadge}>🔒 Passkey Secured</span>
        ) : (
          <span style={styles.passkeyPendingBadge}>⚠️ Passkey Needed</span>
        )}
      </div>

      <div style={styles.mainGrid}>
        <div>
          <label style={styles.label}>Sepolia Wallet Address</label>
          <div style={styles.addressRow}>
            <span style={styles.addressText} title={walletAddress}>
              {shortAddress}
            </span>
            <button type="button" onClick={handleCopyAddress} style={styles.iconBtn}>
              {copied ? "✓ Copied" : "Copy"}
            </button>
          </div>
        </div>

        <div>
          <label style={styles.label}>Sepolia ETH Balance</label>
          <div style={styles.balanceRow}>
            <span style={styles.balanceText}>
              {loadingBalance ? "..." : `${balance} ETH`}
            </span>
            <button type="button" onClick={loadBalance} style={styles.refreshBtn}>
              ↻ Refresh
            </button>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div
          style={{
            ...styles.alertBox,
            backgroundColor: statusMessage.type === "success" ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
            borderColor: statusMessage.type === "success" ? "#10b981" : "#ef4444",
            color: statusMessage.type === "success" ? "#065f46" : "#991b1b",
          }}
        >
          {statusMessage.text}
        </div>
      )}

      <div style={styles.actionsRow}>
        {!passkeyData ? (
          <button
            type="button"
            onClick={handleSetupPasskey}
            disabled={isRegistering}
            style={styles.primaryPasskeyBtn}
          >
            {isRegistering ? "Creating Passkey..." : "🔑 Setup Device Passkey (Touch ID / Face ID)"}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleTestPasskeySigning}
            disabled={isSigning}
            style={styles.secondaryPasskeyBtn}
          >
            {isSigning ? "Scanning Biometrics..." : "👆 Test Biometric Transaction Signing"}
          </button>
        )}

        <div style={styles.linksRow}>
          <a
            href={`https://sepolia.etherscan.io/address/${walletAddress}`}
            target="_blank"
            rel="noopener noreferrer"
            style={styles.externalLink}
          >
            Etherscan ↗
          </a>
          <a
            href="https://cloud.google.com/application/web3/faucet/ethereum/sepolia"
            target="_blank"
            rel="noopener noreferrer"
            style={styles.externalLink}
          >
            Get Sepolia ETH ↗
          </a>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    backgroundColor: "var(--color-surface, #ffffff)",
    border: "1px solid var(--color-border, #e5e7eb)",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    marginTop: "16px",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "8px",
  },
  networkBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "12px",
    fontWeight: 600,
    color: "#0369a1",
    backgroundColor: "#e0f2fe",
    padding: "4px 10px",
    borderRadius: "999px",
  },
  dot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    backgroundColor: "#0284c7",
  },
  passkeySecuredBadge: {
    fontSize: "12px",
    fontWeight: 600,
    color: "#15803d",
    backgroundColor: "#dcfce7",
    padding: "4px 10px",
    borderRadius: "999px",
  },
  passkeyPendingBadge: {
    fontSize: "12px",
    fontWeight: 600,
    color: "#b45309",
    backgroundColor: "#fef3c7",
    padding: "4px 10px",
    borderRadius: "999px",
  },
  mainGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
  },
  label: {
    fontSize: "11px",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    fontWeight: 600,
    color: "#6b7280",
    marginBottom: "4px",
    display: "block",
  },
  addressRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  addressText: {
    fontFamily: "monospace",
    fontSize: "14px",
    fontWeight: 600,
    color: "#111827",
  },
  iconBtn: {
    padding: "2px 8px",
    fontSize: "12px",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    backgroundColor: "#f9fafb",
    cursor: "pointer",
  },
  balanceRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  balanceText: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#0f766e",
  },
  refreshBtn: {
    padding: "2px 8px",
    fontSize: "12px",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    backgroundColor: "#f9fafb",
    cursor: "pointer",
  },
  alertBox: {
    padding: "10px 14px",
    borderRadius: "6px",
    fontSize: "13px",
    lineHeight: "1.4",
    border: "1px solid",
  },
  actionsRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    paddingTop: "8px",
    borderTop: "1px solid #f3f4f6",
  },
  primaryPasskeyBtn: {
    padding: "8px 16px",
    backgroundColor: "#0284c7",
    color: "#ffffff",
    border: "none",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
  },
  secondaryPasskeyBtn: {
    padding: "8px 16px",
    backgroundColor: "#0f766e",
    color: "#ffffff",
    border: "none",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
  },
  linksRow: {
    display: "flex",
    gap: "12px",
  },
  externalLink: {
    fontSize: "12px",
    color: "#4f46e5",
    textDecoration: "none",
    fontWeight: 500,
  },
  subtext: {
    fontSize: "13px",
    color: "#6b7280",
  },
  header: {
    display: "flex",
    alignItems: "center",
  },
  title: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#111827",
  },
};
