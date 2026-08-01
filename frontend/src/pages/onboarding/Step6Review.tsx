import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import OnboardingLayout from "./OnboardingLayout";
import { PrimaryButton, SecondaryButton } from "../../components/FormField";
import { INDUSTRY_ROLES } from "../../components/RoleCard";
import { participantApi } from "../../api/endpoints";
import { useAuth } from "../../auth/AuthContext";

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

function ReviewSection({ title, children }: SectionProps) {
  return (
    <div style={sectionStyles.wrapper}>
      <div style={sectionStyles.title}>{title}</div>
      <div style={sectionStyles.body}>{children}</div>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value?: string }) {
  return (
    <div style={sectionStyles.row}>
      <span style={sectionStyles.rowLabel}>{label}</span>
      <span style={sectionStyles.rowValue}>{value || "—"}</span>
    </div>
  );
}

const sectionStyles: Record<string, React.CSSProperties> = {
  wrapper: {
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    overflow: "hidden",
    backgroundColor: "var(--color-surface)",
  },
  title: {
    padding: "var(--space-4) var(--space-5)",
    backgroundColor: "var(--color-bg-alt)",
    borderBottom: "1px solid var(--color-border)",
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-secondary)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.06em",
    fontFamily: "var(--font-sans)",
  },
  body: {
    padding: "var(--space-2) 0",
  },
  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "var(--space-6)",
    padding: "var(--space-3) var(--space-5)",
    borderBottom: "1px solid var(--color-bg-alt)",
  },
  rowLabel: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
    flexShrink: 0,
  },
  rowValue: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-sans)",
    fontWeight: "var(--weight-medium)" as any,
    textAlign: "right" as const,
  },
};

export default function Step6Review() {
  const navigate = useNavigate();
  const { user, fetchParticipant } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const step1 = JSON.parse(localStorage.getItem("onboarding_step1") || "{}");
  const step2 = JSON.parse(localStorage.getItem("onboarding_step2") || "{}");
  const roles: string[] = JSON.parse(localStorage.getItem("onboarding_step3_roles") || "[]");

  const onSubmit = async () => {
    setSubmitting(true);
    try {
      // Build the profile payload
      const payload = {
        firstName:        step1.firstName,
        lastName:         step1.lastName,
        email:            step1.email || user?.email || "",
        country:          step1.residenceCountry || step2.serviceCountry || "Sri Lanka",
        phone:            step1.phone,
        dateOfBirth:      step1.dateOfBirth,
        residenceCountry: step1.residenceCountry,
        placeOfBirth:     step1.placeOfBirth,
        gender:           step1.gender,
        accountType:      step2.accountType || "INDIVIDUAL",
        serviceCountry:   step2.serviceCountry,
        companyName:      step2.companyName,
        requestedRoles:   roles,
      };

      await participantApi.registerProfile(payload);
      await participantApi.submitForReview();
      await fetchParticipant();

      // Clear localStorage draft
      ["onboarding_step1","onboarding_step2","onboarding_step3_roles","onboarding_step5"].forEach(k =>
        localStorage.removeItem(k)
      );

      toast.success("Application submitted! We'll be in touch soon.");
      navigate("/application-status");
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <OnboardingLayout
      currentStep={6}
      title="Review & Submit"
      subtitle="Please review your application before submitting. Once submitted, you will be notified by email when our compliance team has reviewed your application."
      backPath="/onboarding/agreements"
    >
      <ReviewSection title="Personal Details">
        <ReviewRow label="First Name"        value={step1.firstName} />
        <ReviewRow label="Last Name"         value={step1.lastName} />
        <ReviewRow label="Phone"             value={step1.phone} />
        <ReviewRow label="Date of Birth"     value={step1.dateOfBirth} />
        <ReviewRow label="Residence Country" value={step1.residenceCountry} />
        <ReviewRow label="Place of Birth"    value={step1.placeOfBirth} />
        {step1.gender && <ReviewRow label="Gender" value={step1.gender} />}
      </ReviewSection>

      <ReviewSection title="Business / Organization">
        <ReviewRow label="Account Type"      value={step2.accountType} />
        <ReviewRow label="Service Country"   value={step2.serviceCountry} />
        {step2.companyName      && <ReviewRow label="Company Name"          value={step2.companyName} />}
        {step2.businessRegNumber && <ReviewRow label="Registration Number"   value={step2.businessRegNumber} />}
        {step2.businessAddress   && <ReviewRow label="Business Address"      value={step2.businessAddress} />}
        {step2.companyWebsite    && <ReviewRow label="Website"               value={step2.companyWebsite} />}
        {step2.businessEmail     && <ReviewRow label="Business Email"        value={step2.businessEmail} />}
        {step2.businessDescription && (
          <ReviewRow label="Business Description" value={step2.businessDescription} />
        )}
      </ReviewSection>

      <ReviewSection title="Requested Industry Roles">
        <div style={{ padding: "var(--space-4) var(--space-5)" }}>
          {roles.length === 0 ? (
            <span style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>No roles selected</span>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap" as const, gap: "var(--space-2)" }}>
              {roles.map(roleId => {
                const r = INDUSTRY_ROLES.find(x => x.id === roleId);
                return (
                  <span key={roleId} style={styles.roleChip}>
                    {r?.icon} {r?.label || roleId}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </ReviewSection>

      <ReviewSection title="Agreements">
        <div style={{ padding: "var(--space-4) var(--space-5)", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {["Terms of Use", "Privacy Policy", "Code of Conduct", "Accuracy Declaration", "KYC/KYB Consent"].map(a => (
            <div key={a} style={styles.agreementRow}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
                <circle cx="7" cy="7" r="6" fill="currentColor" style={{ color: "var(--color-success)" }} />
                <path d="M4 7L6 9.5L10 4.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span style={{ fontSize: "var(--text-sm)", color: "var(--color-text-primary)", fontFamily: "var(--font-sans)" }}>{a}</span>
            </div>
          ))}
        </div>
      </ReviewSection>

      {/* Submit CTA */}
      <div style={styles.submitBox}>
        <div>
          <div style={styles.submitTitle}>Ready to submit your application?</div>
          <div style={styles.submitSub}>
            Our compliance team will review your application and contact you within 3–5 business days.
          </div>
        </div>
        <div style={styles.submitActions}>
          <SecondaryButton onClick={() => navigate("/onboarding/agreements")}>
            Edit
          </SecondaryButton>
          <PrimaryButton onClick={onSubmit} loading={submitting}>
            Submit Application
          </PrimaryButton>
        </div>
      </div>
    </OnboardingLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  roleChip: {
    display: "inline-flex",
    alignItems: "center",
    gap: "var(--space-1)",
    padding: "var(--space-1) var(--space-3)",
    backgroundColor: "var(--color-bg-alt)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-full)",
    fontSize: "var(--text-sm)",
    fontFamily: "var(--font-sans)",
    color: "var(--color-text-primary)",
  },
  agreementRow: {
    display: "flex",
    alignItems: "center",
    gap: "var(--space-2)",
  },
  submitBox: {
    padding: "var(--space-6) var(--space-6)",
    backgroundColor: "var(--color-text-primary)",
    borderRadius: "var(--radius-xl)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "var(--space-6)",
    flexWrap: "wrap" as const,
  },
  submitTitle: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-xl)",
    color: "var(--color-text-inverse)",
    marginBottom: "var(--space-1)",
  },
  submitSub: {
    fontSize: "var(--text-sm)",
    color: "rgba(255,255,255,0.65)",
    maxWidth: 400,
    fontFamily: "var(--font-sans)",
    lineHeight: "var(--leading-relaxed)",
  },
  submitActions: {
    display: "flex",
    gap: "var(--space-3)",
    flexShrink: 0,
  },
};
