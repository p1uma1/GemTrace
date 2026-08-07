import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminApi } from "../../api/endpoints";
import toast from "react-hot-toast";
import SepoliaWalletWidget from "../../components/SepoliaWalletWidget";

export default function AdminParticipantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [participant, setParticipant] = useState<any>(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [fundingGas, setFundingGas] = useState(false);

  useEffect(() => {
    if (id) adminApi.getParticipant(id).then((r) => setParticipant(r.data)).finally(() => setLoading(false));
  }, [id]);

  const handleFundGas = async () => {
    if (!id) return;
    setFundingGas(true);
    try {
      const res = await adminApi.fundParticipantGas(id);
      toast.success(res.data?.message || "Successfully sent Sepolia ETH to participant wallet!");
      const updated = await adminApi.getParticipant(id);
      setParticipant(updated.data);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || e?.message || "Failed to send Sepolia ETH gas tokens.");
    } finally {
      setFundingGas(false);
    }
  };

  const act = async (action: "approve" | "reject" | "request-information" | "suspend") => {
    setActing(true);
    try {
      if (action === "approve") await adminApi.approveParticipant(id!, comment);
      else if (action === "reject") await adminApi.rejectParticipant(id!, comment);
      else if (action === "request-information") await adminApi.requestInformation(id!, comment);
      else if (action === "suspend") await adminApi.suspendParticipant(id!, comment);
      toast.success(`Action '${action}' recorded.`);
      navigate("/admin/participants");
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Action failed.");
    } finally {
      setActing(false);
    }
  };

  if (loading) return <div style={{ color: "#94a3b8", padding: 40 }}>Loading...</div>;
  if (!participant) return <div style={{ color: "#f87171", padding: 40 }}>Not found</div>;

  return (
    <div style={styles.page}>
      <div style={styles.content}>
        <button id="back-btn" onClick={() => navigate(-1)} style={styles.back}>← Back</button>
        <h1 style={styles.heading}>Participant Review</h1>

        <div style={styles.card}>
          <Row label="Code" value={participant.participantCode} />
          <Row label="Name" value={`${participant.firstName} ${participant.lastName}`} />
          <Row label="Email" value={participant.email} />
          <Row label="Account Type" value={participant.accountType} />
          <Row label="Status" value={participant.accountStatus} />
          <Row label="Country" value={participant.country || "—"} />
          {participant.blockchainIdentities?.find((b: any) => b.blockchainType === "ETHEREUM")?.walletAddress && (
            <Row
              label="Ethereum Wallet"
              value={participant.blockchainIdentities.find((b: any) => b.blockchainType === "ETHEREUM").walletAddress}
            />
          )}
        </div>

        {participant.blockchainIdentities?.find((b: any) => b.blockchainType === "ETHEREUM")?.walletAddress && (
          <SepoliaWalletWidget
            walletAddress={participant.blockchainIdentities.find((b: any) => b.blockchainType === "ETHEREUM").walletAddress}
            userEmail={participant.email}
            accountStatus={participant.accountStatus}
          />
        )}

        <h2 style={styles.sub}>Role Requests</h2>
        {!participant.roleRequests || participant.roleRequests.length === 0 ? (
          <p style={{ color: "var(--color-text-secondary, #666666)", marginBottom: 24 }}>None</p>
        ) : participant.roleRequests.map((r: any) => (
          <div key={r.id} style={styles.roleRow}>
            <span style={{ color: "var(--color-text-primary, #1A1A1A)", fontWeight: 500 }}>{r.requestedRole}</span>
            <span style={{ color: "var(--color-text-secondary, #666666)", fontSize: 13, background: "#F5F5F2", padding: "2px 8px", borderRadius: 4 }}>{r.status}</span>
          </div>
        ))}

        <h2 style={{ ...styles.sub, marginTop: 24 }}>Uploaded Evidence Documents</h2>
        {!participant.evidenceDocuments || participant.evidenceDocuments.length === 0 ? (
          <p style={{ color: "var(--color-text-secondary, #666666)", marginBottom: 24 }}>No evidence documents uploaded.</p>
        ) : participant.evidenceDocuments.map((doc: any) => (
          <div key={doc.id} style={styles.roleRow}>
            <div>
              <span style={{ color: "var(--color-text-primary, #1A1A1A)", fontWeight: 600 }}>{doc.documentType}</span>
              <span style={{ color: "var(--color-text-secondary, #666666)", fontSize: 13, marginLeft: 8 }}>({doc.originalFileName})</span>
              {doc.industryRole && <span style={{ color: "var(--color-text-secondary, #666666)", fontSize: 12, marginLeft: 8 }}>[{doc.industryRole}]</span>}
            </div>
            <span style={{ color: doc.verificationStatus === "VERIFIED" ? "var(--color-success, #16A34A)" : "var(--color-warning, #D97706)", fontSize: 13, fontWeight: 500 }}>
              {doc.verificationStatus || "UNVERIFIED"}
            </span>
          </div>
        ))}

        <div style={styles.commentBox}>
          <label style={{ color: "var(--color-text-secondary, #666666)", fontSize: 13, display: "block", marginBottom: 8, fontWeight: 500 }}>
            Comment (optional)
          </label>
          <textarea
            id="admin-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            style={styles.textarea}
            rows={3}
            placeholder="Add a review comment..."
          />
        </div>

        <div style={styles.actions}>
          <ActionBtn id="fund-gas-btn" label={fundingGas ? "⏳ Funding Gas..." : "💸 Send 0.05 Sepolia ETH"} color="#0284C7" onClick={handleFundGas} disabled={fundingGas || acting} />
          <ActionBtn id="approve-btn" label="✅ Approve" color="#16A34A" onClick={() => act("approve")} disabled={acting} />
          <ActionBtn id="info-btn" label="📋 Request Info" color="#D97706" onClick={() => act("request-information")} disabled={acting} />
          <ActionBtn id="reject-btn" label="❌ Reject" color="#DC2626" onClick={() => act("reject")} disabled={acting} />
          <ActionBtn id="suspend-btn" label="⏸ Suspend" color="#666666" onClick={() => act("suspend")} disabled={acting} />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #E5E5E5" }}>
      <span style={{ color: "var(--color-text-secondary, #666666)", fontSize: 14 }}>{label}</span>
      <span style={{ color: "var(--color-text-primary, #1A1A1A)", fontSize: 14, fontWeight: 500 }}>{value}</span>
    </div>
  );
}

function ActionBtn({ label, color, onClick, disabled, id }: { id: string; label: string; color: string; onClick: () => void; disabled: boolean }) {
  return (
    <button id={id} onClick={onClick} disabled={disabled} style={{
      background: "#FFFFFF", border: `1px solid ${color}`, color,
      borderRadius: 6, padding: "10px 20px", cursor: "pointer", fontWeight: 600, fontSize: 14,
    }}>
      {label}
    </button>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "var(--color-bg, #FAFAF8)" },
  content: { maxWidth: 700, margin: "0 auto", padding: "40px 24px" },
  back: { background: "none", border: "none", color: "var(--color-text-secondary, #666666)", cursor: "pointer", fontSize: 14, marginBottom: 24, padding: 0, fontWeight: 500 },
  heading: { color: "var(--color-text-primary, #1A1A1A)", fontSize: 24, marginBottom: 24, fontFamily: "var(--font-serif, serif)" },
  card: { background: "var(--color-surface, #FFFFFF)", border: "1px solid var(--color-border, #E5E5E5)", borderRadius: 8, padding: "8px 24px", marginBottom: 32 },
  sub: { color: "var(--color-text-primary, #1A1A1A)", fontSize: 16, marginBottom: 16, fontWeight: 600 },
  roleRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "var(--color-surface, #FFFFFF)", border: "1px solid #E5E5E5", borderRadius: 6, marginBottom: 8 },
  commentBox: { margin: "32px 0" },
  textarea: { width: "100%", background: "var(--color-surface, #FFFFFF)", border: "1px solid var(--color-border-input, #D4D4D4)", borderRadius: 6, color: "var(--color-text-primary, #1A1A1A)", padding: 12, fontSize: 14, resize: "vertical", boxSizing: "border-box" },
  actions: { display: "flex", gap: 12, flexWrap: "wrap" },
};
