import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminApi } from "../../api/endpoints";
import toast from "react-hot-toast";

export default function AdminParticipantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [participant, setParticipant] = useState<any>(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  useEffect(() => {
    if (id) adminApi.getParticipant(id).then((r) => setParticipant(r.data)).finally(() => setLoading(false));
  }, [id]);

  const act = async (action: "approve" | "reject" | "request-information" | "suspend") => {
    if (!id) return;
    setActing(true);
    try {
      const fns = {
        approve: () => adminApi.approveParticipant(id, comment),
        reject: () => adminApi.rejectParticipant(id, comment),
        "request-information": () => adminApi.requestInformation(id, comment),
        suspend: () => adminApi.suspendParticipant(id, comment),
      };
      await fns[action]();
      toast.success(`Participant ${action}d`);
      navigate("/admin/participants");
    } catch (e: any) {
      toast.error(e.message);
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
        </div>

        <h2 style={styles.sub}>Role Requests</h2>
        {!participant.roleRequests || participant.roleRequests.length === 0 ? (
          <p style={{ color: "#64748b", marginBottom: 24 }}>None</p>
        ) : participant.roleRequests.map((r: any) => (
          <div key={r.id} style={styles.roleRow}>
            <span style={{ color: "#c7d2fe" }}>{r.requestedRole}</span>
            <span style={{ color: "#60a5fa", fontSize: 13 }}>{r.status}</span>
          </div>
        ))}

        <h2 style={{ ...styles.sub, marginTop: 24 }}>Uploaded Evidence Documents</h2>
        {!participant.evidenceDocuments || participant.evidenceDocuments.length === 0 ? (
          <p style={{ color: "#64748b", marginBottom: 24 }}>No evidence documents uploaded.</p>
        ) : participant.evidenceDocuments.map((doc: any) => (
          <div key={doc.id} style={styles.roleRow}>
            <div>
              <span style={{ color: "#c7d2fe", fontWeight: 600 }}>{doc.documentType}</span>
              <span style={{ color: "#94a3b8", fontSize: 13, marginLeft: 8 }}>({doc.originalFileName})</span>
              {doc.industryRole && <span style={{ color: "#818cf8", fontSize: 12, marginLeft: 8 }}>[{doc.industryRole}]</span>}
            </div>
            <span style={{ color: doc.verificationStatus === "VERIFIED" ? "#34d399" : "#f97316", fontSize: 13 }}>
              {doc.verificationStatus || "UNVERIFIED"}
            </span>
          </div>
        ))}

        <div style={styles.commentBox}>
          <label style={{ color: "#94a3b8", fontSize: 13, display: "block", marginBottom: 8 }}>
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
          <ActionBtn id="approve-btn" label="✅ Approve" color="#34d399" onClick={() => act("approve")} disabled={acting} />
          <ActionBtn id="info-btn" label="📋 Request Info" color="#f97316" onClick={() => act("request-information")} disabled={acting} />
          <ActionBtn id="reject-btn" label="❌ Reject" color="#f87171" onClick={() => act("reject")} disabled={acting} />
          <ActionBtn id="suspend-btn" label="⏸ Suspend" color="#fb923c" onClick={() => act("suspend")} disabled={acting} />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      <span style={{ color: "#64748b", fontSize: 14 }}>{label}</span>
      <span style={{ color: "#e2e8f0", fontSize: 14 }}>{value}</span>
    </div>
  );
}

function ActionBtn({ label, color, onClick, disabled, id }: { id: string; label: string; color: string; onClick: () => void; disabled: boolean }) {
  return (
    <button id={id} onClick={onClick} disabled={disabled} style={{
      background: `${color}18`, border: `1px solid ${color}66`, color,
      borderRadius: 8, padding: "10px 24px", cursor: "pointer", fontWeight: 600, fontSize: 14,
    }}>
      {label}
    </button>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "#0f172a" },
  content: { maxWidth: 700, margin: "0 auto", padding: "40px 24px" },
  back: { background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 14, marginBottom: 24, padding: 0 },
  heading: { color: "#e2e8f0", fontSize: 24, marginBottom: 24 },
  card: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "8px 24px", marginBottom: 32 },
  sub: { color: "#94a3b8", fontSize: 15, marginBottom: 16 },
  roleRow: { display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" },
  commentBox: { margin: "32px 0" },
  textarea: { width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#e2e8f0", padding: 12, fontSize: 14, resize: "vertical", boxSizing: "border-box" },
  actions: { display: "flex", gap: 12, flexWrap: "wrap" },
};
