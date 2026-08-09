import React, { useEffect, useState } from "react";
import {
  getSavedWalletPasskey,
  registerWalletPasskey,
  signTransactionWithPasskey,
  generateFrontendWallet,
  encryptAndStoreVault,
  getSavedFrontendWallet,
  PasskeyCredentialData,
} from "../lib/sepoliaPasskeyWallet";
import { participantApi } from "../api/endpoints";
import { registerApprovedRolesOnGemChain } from "../api/gemchain";

interface SepoliaWalletWidgetProps {
  walletAddress?: string;
  userEmail?: string;
  accountStatus?: string;
  approvedRoles?: string[];
  onWalletCreated?: () => void;
}

export default function SepoliaWalletWidget({
  walletAddress: initialWalletAddress,
  userEmail = "",
  accountStatus = "APPROVED",
  approvedRoles = [],
  onWalletCreated,
}: SepoliaWalletWidgetProps) {
  const [currentAddress, setCurrentAddress] = useState<string>(initialWalletAddress || "");
  const [passkeyData, setPasskeyData] = useState<PasskeyCredentialData | null>(null);
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [isSigning, setIsSigning] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isRegisteredOnGemChain, setIsRegisteredOnGemChain] = useState<boolean>(false);

  useEffect(() => {
    if (initialWalletAddress) {
      setCurrentAddress(initialWalletAddress);
      setPasskeyData(getSavedWalletPasskey(initialWalletAddress));
    }
  }, [initialWalletAddress]);

  const handleCopyAddress = () => {
    if (!currentAddress) return;
    navigator.clipboard.writeText(currentAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSetupPasskey = async () => {
    setIsRegistering(true);
    setStatusMessage(null);
    try {
      let addr = currentAddress;
      let walletData = getSavedFrontendWallet(addr);

      // 1. Generate client-side wallet if missing
      if (!addr || !walletData) {
        walletData = generateFrontendWallet();
        addr = walletData.address;
        setCurrentAddress(addr);
      }

      // 2. Register WebAuthn Passkey credential on device
      const data = await registerWalletPasskey(addr, userEmail);
      setPasskeyData(data);

      // 3. Encrypt private key into AES-256-GCM Vault using WebAuthn credential ID
      if (walletData) {
        await encryptAndStoreVault(walletData, data.rawId);
      }

      // 4. Attach wallet address to backend participant profile
      await participantApi.attachWallet(addr);

      // 5. SIWE authentication & register approved roles on GemChain External API
      if (approvedRoles && approvedRoles.length > 0) {
        await registerApprovedRolesOnGemChain(approvedRoles, addr);
        setIsRegisteredOnGemChain(true);
      }

      setStatusMessage({
        type: "success",
        text: "AES-256 Encrypted Vault created & biometric security active! You can now sign gemstone origin and transfer certificates using Touch ID / Face ID.",
      });

      if (onWalletCreated) onWalletCreated();
    } catch (err: any) {
      console.error("[SepoliaWalletWidget] Setup error:", err);
      setStatusMessage({
        type: "error",
        text: err.message || "Failed to set up Touch ID / Face ID security.",
      });
    } finally {
      setIsRegistering(false);
    }
  };

  const handleTestPasskeySigning = async () => {
    if (!currentAddress) return;
    setIsSigning(true);
    setStatusMessage(null);
    try {
      const res = await signTransactionWithPasskey(
        currentAddress,
        `Authorize GemTrace Certificate Signature at ${new Date().toISOString()}`
      );
      if (res.authorized) {
        setStatusMessage({
          type: "success",
          text: "Fingerprint / Face ID authorization confirmed! Your device is ready to sign digital certificates.",
        });
      }
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err.message || "Biometric authorization test failed.",
      });
    } finally {
      setIsSigning(false);
    }
  };

  if (!currentAddress && accountStatus !== "APPROVED") {
    return (
      <div style={styles.card}>
        <div style={styles.topRow}>
          <div style={styles.titleGroup}>
            <span style={{ fontSize: "18px" }}>🛡️</span>
            <span style={styles.cardTitle}>Digital Identity & Biometric Security</span>
          </div>
          <span style={styles.badgePending}>Status: {accountStatus}</span>
        </div>
        <p style={styles.subtext}>
          Your secure digital identity vault will be available for creation once your compliance application is approved by administrators.
        </p>
      </div>
    );
  }

  const shortAddress = currentAddress
    ? `${currentAddress.substring(0, 6)}...${currentAddress.substring(38)}`
    : "Not Generated Yet";

  return (
    <div style={styles.card}>
      <div style={styles.topRow}>
        <div style={styles.titleGroup}>
          <span style={{ fontSize: "22px" }}>🛡️</span>
          <div>
            <h3 style={styles.cardTitle}>Digital Identity & Security Vault</h3>
            <p style={styles.subtext}>
              Secured by your device’s fingerprint / face recognition for gemstone certification.
            </p>
          </div>
        </div>

        {passkeyData ? (
          <span style={styles.badgeSuccess}>🔒 Touch ID / Face ID Active</span>
        ) : (
          <span style={styles.badgeWarning}>⚠️ Action Needed: Enable Touch ID</span>
        )}
      </div>

      <div style={styles.infoGrid}>
        <div style={styles.infoBox}>
          <span style={styles.infoLabel}>Digital Identity ID</span>
          <div style={styles.row}>
            <span style={styles.monoText}>{shortAddress}</span>
            <button type="button" onClick={handleCopyAddress} style={styles.smallBtn}>
              {copied ? "✓ Copied" : "Copy ID"}
            </button>
          </div>
        </div>

        <div style={styles.infoBox}>
          <span style={styles.infoLabel}>GEMCHAIN PROTOCOL</span>
          <div style={styles.row}>
            <span style={styles.highlightText}>
              {isRegisteredOnGemChain || passkeyData ? "Registered & Active" : "Pending Passkey"}
            </span>
            <span style={styles.readyBadge}>⚡ Protocol Ready</span>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div
          style={{
            ...styles.alertBox,
            backgroundColor: statusMessage.type === "success" ? "#f0fdf4" : "#fef2f2",
            borderColor: statusMessage.type === "success" ? "#bbf7d0" : "#fca5a5",
            color: statusMessage.type === "success" ? "#15803d" : "#b91c1c",
          }}
        >
          {statusMessage.text}
        </div>
      )}

      <div style={styles.actionRow}>
        {!passkeyData ? (
          <button
            type="button"
            onClick={handleSetupPasskey}
            disabled={isRegistering}
            style={styles.primaryBtn}
          >
            {isRegistering ? "Connecting Device..." : "👆 Enable Touch ID / Face ID Security"}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleTestPasskeySigning}
            disabled={isSigning}
            style={styles.secondaryBtn}
          >
            {isSigning ? "Scanning Fingerprint..." : "✨ Test Touch ID / Face ID Sign"}
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          style={styles.textBtn}
        >
          {showAdvanced ? "Hide Technical Details ▲" : "View Technical Details ▼"}
        </button>
      </div>

      {showAdvanced && (
        <div style={styles.advancedBox}>
          <div style={styles.advancedItem}>
            <span>Network Protocol:</span>
            <strong>Ethereum Sepolia Testnet (Chain ID 11155111)</strong>
          </div>
          <div style={styles.advancedItem}>
            <span>Full Blockchain Address:</span>
            <code style={styles.codeBlock}>{currentAddress}</code>
          </div>
          <div style={styles.advancedItem}>
            <span>Network Explorer:</span>
            <a
              href={`https://sepolia.etherscan.io/address/${currentAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              style={styles.link}
            >
              View on Sepolia Etherscan ↗
            </a>
          </div>
          {currentAddress && getSavedFrontendWallet(currentAddress)?.mnemonic && (
            <div style={{ ...styles.advancedItem, marginTop: "8px", paddingTop: "8px", borderTop: "1px dashed #cbd5e1" }}>
              <span>Secret Seed Phrase Backup:</span>
              <code style={styles.codeBlock}>
                {getSavedFrontendWallet(currentAddress)?.mnemonic}
              </code>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    backgroundColor: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "14px",
    padding: "24px",
    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.03)",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
    marginTop: "20px",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: "12px",
  },
  titleGroup: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
  },
  cardTitle: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#111827",
    margin: 0,
    fontFamily: "var(--font-sans, sans-serif)",
  },
  subtext: {
    fontSize: "13px",
    color: "#6b7280",
    margin: "4px 0 0 0",
    lineHeight: "1.4",
  },
  badgeSuccess: {
    fontSize: "12px",
    fontWeight: 600,
    color: "#15803d",
    backgroundColor: "#f0fdf4",
    border: "1px solid #bbf7d0",
    padding: "5px 12px",
    borderRadius: "999px",
  },
  badgeWarning: {
    fontSize: "12px",
    fontWeight: 600,
    color: "#b45309",
    backgroundColor: "#fef3c7",
    border: "1px solid #fde68a",
    padding: "5px 12px",
    borderRadius: "999px",
  },
  badgePending: {
    fontSize: "12px",
    fontWeight: 600,
    color: "#4b5563",
    backgroundColor: "#f3f4f6",
    padding: "4px 10px",
    borderRadius: "999px",
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    backgroundColor: "#f9fafb",
    padding: "16px",
    borderRadius: "10px",
    border: "1px solid #f3f4f6",
  },
  infoBox: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  infoLabel: {
    fontSize: "11px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "#6b7280",
  },
  row: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  monoText: {
    fontFamily: "monospace",
    fontSize: "14px",
    fontWeight: 600,
    color: "#111827",
  },
  smallBtn: {
    padding: "2px 8px",
    fontSize: "11px",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    backgroundColor: "#ffffff",
    cursor: "pointer",
    fontWeight: 500,
  },
  highlightText: {
    fontSize: "15px",
    fontWeight: 700,
    color: "#0f766e",
  },
  readyBadge: {
    fontSize: "11px",
    fontWeight: 600,
    color: "#0369a1",
    backgroundColor: "#e0f2fe",
    padding: "2px 8px",
    borderRadius: "4px",
  },
  alertBox: {
    padding: "12px 16px",
    borderRadius: "8px",
    fontSize: "13px",
    lineHeight: "1.4",
    border: "1px solid",
  },
  actionRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    paddingTop: "8px",
  },
  primaryBtn: {
    padding: "10px 18px",
    backgroundColor: "#0284c7",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
  },
  secondaryBtn: {
    padding: "10px 18px",
    backgroundColor: "#0f766e",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
  },
  textBtn: {
    background: "none",
    border: "none",
    color: "#6b7280",
    fontSize: "12px",
    cursor: "pointer",
    fontWeight: 500,
  },
  advancedBox: {
    marginTop: "8px",
    padding: "14px",
    backgroundColor: "#f8fafc",
    borderRadius: "8px",
    border: "1px solid #e2e8f0",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    fontSize: "12px",
    color: "#334155",
  },
  advancedItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "8px",
  },
  codeBlock: {
    fontFamily: "monospace",
    fontSize: "11px",
    backgroundColor: "#ffffff",
    padding: "2px 6px",
    borderRadius: "4px",
    border: "1px solid #cbd5e1",
  },
  link: {
    color: "#0284c7",
    textDecoration: "none",
    fontWeight: 600,
  },
};
