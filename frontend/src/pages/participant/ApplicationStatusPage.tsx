import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { participantApi, roleRequestApi } from "../../api/endpoints";
import { useAuth } from "../../auth/AuthContext";
import PageLayout from "../../components/PageLayout";
import { PrimaryButton, SecondaryButton } from "../../components/FormField";
import { INDUSTRY_ROLES } from "../../components/RoleCard";
import SepoliaWalletWidget from "../../components/SepoliaWalletWidget";

const STATUS_META: Record<string, { label: string; color: string; bg: string; description: string }> = {
  EMAIL_VERIFICATION_PENDING: { label: "Email Verification Pending", color: "#D97706", bg: "#FFFBEB", description: "Please check your email and verify your address to continue." },
  REGISTRATION_INCOMPLETE:    { label: "Registration Incomplete",    color: "#2563EB", bg: "#EFF6FF", description: "Please complete your profile and submit your application." },
  DRAFT:                      { label: "Draft",                      color: "#6B7280", bg: "#F9FAFB", description: "Your application is saved as a draft. Complete and submit when ready." },
  SUBMITTED:                  { label: "Submitted",                  color: "#2563EB", bg: "#EFF6FF", description: "Your application has been submitted and is awaiting assignment to a reviewer." },
  UNDER_REVIEW:               { label: "Under Review",               color: "#7C3AED", bg: "#F5F3FF", description: "Our compliance team is reviewing your application." },
  MORE_INFORMATION_REQUIRED:  { label: "More Information Required",  color: "#D97706", bg: "#FFFBEB", description: "The reviewer has requested additional information. Please update your profile or evidence and resubmit." },
  APPROVED:                   { label: "Approved",                   color: "#16A34A", bg: "#F0FDF4", description: "Congratulations! Your application has been approved." },
  PARTIALLY_APPROVED:         { label: "Partially Approved",         color: "#0891B2", bg: "#ECFEFF", description: "Some of your requested roles have been approved. See details below." },
  REJECTED:                   { label: "Rejected",                   color: "#DC2626", bg: "#FEF2F2", description: "Your application has been rejected. Please contact support for details." },
  SUSPENDED:                  { label: "Suspended",                  color: "#EA580C", bg: "#FFF7ED", description: "Your account has been suspended. Please contact support." },
};

const ROLE_STATUS_META: Record<string, { label: string; color: string }> = {
  PENDING:  { label: "Pending Review", color: "#D97706" },
  APPROVED: { label: "Approved",       color: "#16A34A" },
  REJECTED: { label: "Rejected",       color: "#DC2626" },
  REVOKED:  { label: "Revoked",        color: "#6B7280" },
};

export default function ApplicationStatusPage() {
  const { fetchParticipant } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [roleRequests, setRoleRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [resubmitting, setResubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([participantApi.getMe(), roleRequestApi.getMe()])
      .then(([p, rr]) => {
        setProfile(p.data);
        setRoleRequests(rr.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleResubmit = async () => {
    setResubmitting(true);
    try {
      await participantApi.submitForReview();
      await fetchParticipant();
      toast.success("Application resubmitted for review!");
      const [p, rr] = await Promise.all([participantApi.getMe(), roleRequestApi.getMe()]);
      setProfile(p.data);
      setRoleRequests(rr.data);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Failed to resubmit. Please try again.");
    } finally {
      setResubmitting(false);
    }
  };

  if (loading) return <LoadingScreen />;

  const statusMeta = STATUS_META[profile?.accountStatus] ?? {
    label: profile?.accountStatus?.replace(/_/g, " ") ?? "Unknown",
    color: "#666",
    bg: "#F5F5F2",
    description: "",
  };

  const isIncomplete = ["REGISTRATION_INCOMPLETE", "DRAFT", "EMAIL_VERIFICATION_PENDING"].includes(profile?.accountStatus);
  const isMoreInfoRequired = profile?.accountStatus === "MORE_INFORMATION_REQUIRED";

  return (
    <PageLayout maxWidth="var(--container-md)" hideSidebar>
      {/* Page header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Application Status</h1>
        <p style={styles.subtitle}>
          Participant code: <strong style={{ fontFamily: "var(--font-sans)" }}>{profile?.participantCode || "—"}</strong>
        </p>
      </div>

      {/* Status banner */}
      <div style={{ ...styles.statusBanner, backgroundColor: statusMeta.bg, border: `1px solid ${statusMeta.color}40` }}>
        <div style={styles.statusLeft}>
          <span style={{ ...styles.statusBadge, color: statusMeta.color, backgroundColor: `${statusMeta.color}18`, border: `1px solid ${statusMeta.color}40` }}>
            {statusMeta.label}
          </span>
          <p style={styles.statusDesc}>{statusMeta.description}</p>
        </div>
        {isIncomplete && (
          <PrimaryButton onClick={() => navigate("/onboarding/profile")} style={{ flexShrink: 0 }}>
            Continue Application
          </PrimaryButton>
        )}
        {isMoreInfoRequired && (
          <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", flexShrink: 0 }}>
            <SecondaryButton onClick={() => navigate("/onboarding/profile")}>
              Update Details / Evidence
            </SecondaryButton>
            <PrimaryButton onClick={handleResubmit} disabled={resubmitting}>
              {resubmitting ? "Resubmitting..." : "Resubmit for Review"}
            </PrimaryButton>
          </div>
        )}
      </div>

      {/* Profile details */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>Personal Information</div>
        <div style={styles.sectionBody}>
          <DetailRow label="Name"         value={`${profile?.firstName || ""} ${profile?.lastName || ""}`.trim()} />
          <DetailRow label="Email"        value={profile?.email} />
          <DetailRow label="Account Type" value={profile?.accountType} />
          <DetailRow label="Country"      value={profile?.country || profile?.residenceCountry} />
        </div>
      </div>

      {/* Sepolia Wallet & Passkey Security Vault */}
      {profile?.accountStatus === "APPROVED" && (
        <SepoliaWalletWidget
          walletAddress={profile?.blockchainIdentities?.find((b: any) => b.blockchainType === "ETHEREUM")?.walletAddress}
          userEmail={profile.email}
          accountStatus={profile.accountStatus}
          approvedRoles={roleRequests.filter((rr: any) => rr.status === "APPROVED").map((rr: any) => rr.requestedRole)}
          onWalletCreated={async () => {
            const [p, rr] = await Promise.all([participantApi.getMe(), roleRequestApi.getMe()]);
            setProfile(p.data);
            setRoleRequests(rr.data);
          }}
        />
      )}

      {/* Role requests */}
      {roleRequests.length > 0 && (
        <div style={styles.section}>
          <div style={styles.sectionHeader}>Industry Role Requests</div>
          <div style={styles.sectionBody}>
            {roleRequests.map(rr => {
              const roleMeta = INDUSTRY_ROLES.find(r => r.id === rr.requestedRole);
              const rStatusMeta = ROLE_STATUS_META[rr.status] ?? { label: rr.status, color: "#666" };
              return (
                <div key={rr.id} style={styles.roleRow}>
                  <div style={styles.roleInfo}>
                    <span style={styles.roleIcon}>{roleMeta?.icon}</span>
                    <span style={styles.roleLabel}>{roleMeta?.label || rr.requestedRole}</span>
                  </div>
                  <span style={{ ...styles.roleBadge, color: rStatusMeta.color, backgroundColor: `${rStatusMeta.color}15`, border: `1px solid ${rStatusMeta.color}30` }}>
                    {rStatusMeta.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Timeline */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>What happens next?</div>
        <div style={{ padding: "var(--space-5) var(--space-6)" }}>
          {[
            { label: "Application submitted",           done: !isIncomplete },
            { label: "Compliance review",                done: ["APPROVED","PARTIALLY_APPROVED","REJECTED"].includes(profile?.accountStatus) },
            { label: "Decision communicated by email",   done: ["APPROVED","PARTIALLY_APPROVED","REJECTED"].includes(profile?.accountStatus) },
            { label: "Blockchain identity created",      done: profile?.accountStatus === "APPROVED" },
          ].map((step, i) => (
            <div key={i} style={styles.timelineStep}>
              <div style={{ ...styles.timelineDot, ...(step.done ? styles.timelineDotDone : {}) }}>
                {step.done && (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5L4 7.5L8 2.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              <span style={{ ...styles.timelineLabel, ...(step.done ? styles.timelineLabelDone : {}) }}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.footer}>
        <SecondaryButton onClick={() => navigate("/dashboard")}>
          Go to Dashboard
        </SecondaryButton>
      </div>
    </PageLayout>
  );
}

function DetailRow({ label, value }: { label: string; value?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "var(--space-3) var(--space-6)", borderBottom: "1px solid var(--color-bg-alt)" }}>
      <span style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)", fontFamily: "var(--font-sans)" }}>{label}</span>
      <span style={{ fontSize: "var(--text-sm)", color: "var(--color-text-primary)", fontWeight: "var(--weight-medium)" as any, fontFamily: "var(--font-sans)" }}>{value || "—"}</span>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--color-bg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 24, height: 24, border: "2px solid var(--color-border)", borderTopColor: "var(--color-text-primary)", borderRadius: "50%" }} />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    marginBottom: "var(--space-8)",
  },
  title: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-3xl)",
    fontWeight: "var(--weight-regular)" as any,
    color: "var(--color-text-primary)",
    marginBottom: "var(--space-2)",
  },
  subtitle: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
  },
  statusBanner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "var(--space-6)",
    padding: "var(--space-5) var(--space-6)",
    borderRadius: "var(--radius-lg)",
    marginBottom: "var(--space-6)",
    flexWrap: "wrap" as const,
  },
  statusLeft: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-2)",
  },
  statusBadge: {
    display: "inline-block",
    padding: "var(--space-1) var(--space-3)",
    borderRadius: "var(--radius-full)",
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-semibold)" as any,
    letterSpacing: "0.04em",
    fontFamily: "var(--font-sans)",
  },
  statusDesc: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
    lineHeight: "var(--leading-relaxed)",
    maxWidth: 480,
  },
  section: {
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    overflow: "hidden",
    backgroundColor: "var(--color-surface)",
    marginBottom: "var(--space-5)",
  },
  sectionHeader: {
    padding: "var(--space-4) var(--space-6)",
    backgroundColor: "var(--color-bg-alt)",
    borderBottom: "1px solid var(--color-border)",
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-secondary)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.06em",
    fontFamily: "var(--font-sans)",
  },
  sectionBody: {
    padding: "var(--space-2) 0",
  },
  roleRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "var(--space-3) var(--space-6)",
    borderBottom: "1px solid var(--color-bg-alt)",
  },
  roleInfo: {
    display: "flex",
    alignItems: "center",
    gap: "var(--space-3)",
  },
  roleIcon: { fontSize: "1rem" },
  roleLabel: {
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-medium)" as any,
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-sans)",
  },
  roleBadge: {
    padding: "var(--space-1) var(--space-3)",
    borderRadius: "var(--radius-full)",
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-semibold)" as any,
    fontFamily: "var(--font-sans)",
  },
  timelineStep: {
    display: "flex",
    alignItems: "center",
    gap: "var(--space-3)",
    padding: "var(--space-3) 0",
    borderBottom: "1px solid var(--color-bg-alt)",
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: "50%",
    border: "1.5px solid var(--color-border-input)",
    backgroundColor: "var(--color-surface)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  timelineDotDone: {
    backgroundColor: "var(--color-text-primary)",
    borderColor: "var(--color-text-primary)",
  },
  timelineLabel: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
  },
  timelineLabelDone: {
    color: "var(--color-text-primary)",
    fontWeight: "var(--weight-medium)" as any,
  },
  footer: {
    display: "flex",
    justifyContent: "flex-start",
    marginTop: "var(--space-4)",
  },
};
