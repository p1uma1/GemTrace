import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import OnboardingLayout from "./OnboardingLayout";
import { PrimaryButton } from "../../components/FormField";

const AGREEMENTS = [
  {
    id: "terms",
    label: "I accept the Terms of Use",
    description: "I have read and agree to the GemTrace Terms of Use, including all conditions governing platform participation and data handling.",
    required: true,
  },
  {
    id: "privacy",
    label: "I accept the Privacy Policy",
    description: "I consent to the collection and processing of my personal data as described in the GemTrace Privacy Policy.",
    required: true,
  },
  {
    id: "conduct",
    label: "I accept the GemTrace Code of Conduct",
    description: "I will submit accurate gemstone information, avoid false origin or treatment claims, provide supporting evidence, follow applicable laws, report suspected fraud, and transfer the digital asset when the physical gemstone is transferred.",
    required: true,
  },
  {
    id: "accuracy",
    label: "I confirm that the information submitted is accurate",
    description: "I declare that all information, documents, and representations submitted in this application are true, accurate, and complete to the best of my knowledge.",
    required: true,
  },
  {
    id: "kyc",
    label: "I consent to identity and business verification",
    description: "I consent to GemTrace conducting identity verification (KYC) and business due diligence (KYB) as part of the participant approval process.",
    required: true,
  },
];

export default function Step5Agreements() {
  const navigate = useNavigate();
  const saved: Record<string, boolean> = JSON.parse(localStorage.getItem("onboarding_step5") || "{}");
  const [checked, setChecked] = useState<Record<string, boolean>>(saved);

  const toggle = (id: string) => {
    setChecked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const allChecked = AGREEMENTS.every(a => checked[a.id]);

  const onContinue = () => {
    if (!allChecked) {
      toast.error("Please accept all agreements before continuing.");
      return;
    }
    localStorage.setItem("onboarding_step5", JSON.stringify(checked));
    navigate("/onboarding/review");
  };

  return (
    <OnboardingLayout
      currentStep={5}
      title="Agreements & Declarations"
      subtitle="Please read and accept all required agreements to complete your application."
      backPath="/onboarding/documents"
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
        {AGREEMENTS.map(agreement => (
          <label
            key={agreement.id}
            htmlFor={`agree-${agreement.id}`}
            style={{
              ...styles.agreementCard,
              ...(checked[agreement.id] ? styles.agreementCardChecked : {}),
            }}
          >
            {/* Custom checkbox */}
            <div style={styles.checkboxWrap}>
              <input
                id={`agree-${agreement.id}`}
                type="checkbox"
                checked={!!checked[agreement.id]}
                onChange={() => toggle(agreement.id)}
                style={{ display: "none" }}
              />
              <div style={{
                ...styles.checkbox,
                ...(checked[agreement.id] ? styles.checkboxChecked : {}),
              }}>
                {checked[agreement.id] && (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5L4 7.5L8 2.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            </div>

            {/* Text */}
            <div style={styles.agreementText}>
              <span style={styles.agreementLabel}>
                {agreement.label}
                {agreement.required && <span style={styles.requiredMark}> *</span>}
              </span>
              <span style={styles.agreementDesc}>{agreement.description}</span>
            </div>
          </label>
        ))}
      </div>

      <div style={styles.requiredNote}>
        <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontFamily: "var(--font-sans)" }}>
          * All agreements are required to submit your application.
        </span>
      </div>

      {/* Progress pill */}
      <div style={styles.progress}>
        <span style={styles.progressText}>
          {Object.values(checked).filter(Boolean).length} of {AGREEMENTS.length} accepted
        </span>
      </div>

      <div style={styles.actions}>
        <PrimaryButton onClick={onContinue} disabled={!allChecked}>
          Continue to Review →
        </PrimaryButton>
      </div>
    </OnboardingLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  agreementCard: {
    display: "flex",
    gap: "var(--space-4)",
    alignItems: "flex-start",
    padding: "var(--space-5)",
    backgroundColor: "var(--color-surface)",
    border: "1.5px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    cursor: "pointer",
    transition: "border-color var(--transition-base)",
  },
  agreementCardChecked: {
    borderColor: "var(--color-text-primary)",
  },
  checkboxWrap: {
    flexShrink: 0,
    marginTop: 2,
  },
  checkbox: {
    width: 20,
    height: 20,
    border: "1.5px solid var(--color-border-input)",
    borderRadius: "var(--radius-sm)",
    backgroundColor: "var(--color-surface)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all var(--transition-fast)",
  },
  checkboxChecked: {
    backgroundColor: "var(--color-text-primary)",
    borderColor: "var(--color-text-primary)",
  },
  agreementText: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-1)",
  },
  agreementLabel: {
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-sans)",
    lineHeight: "var(--leading-tight)",
  },
  requiredMark: {
    color: "var(--color-error)",
  },
  agreementDesc: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
    fontFamily: "var(--font-sans)",
  },
  requiredNote: {
    marginTop: "-var(--space-2)",
  },
  progress: {
    padding: "var(--space-3) var(--space-5)",
    backgroundColor: "var(--color-bg-alt)",
    borderRadius: "var(--radius-md)",
    border: "1px solid var(--color-border)",
  },
  progressText: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    paddingTop: "var(--space-2)",
  },
};
