import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import OnboardingLayout from "./OnboardingLayout";
import { RoleCard, INDUSTRY_ROLES } from "../../components/RoleCard";
import { PrimaryButton } from "../../components/FormField";

export default function Step3Roles() {
  const navigate = useNavigate();
  const saved: string[] = JSON.parse(localStorage.getItem("onboarding_step3_roles") || "[]");
  const [selected, setSelected] = useState<string[]>(saved);

  const toggle = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    );
  };

  const onContinue = () => {
    if (selected.length === 0) {
      toast.error("Please select at least one industry role.");
      return;
    }
    localStorage.setItem("onboarding_step3_roles", JSON.stringify(selected));
    navigate("/onboarding/documents");
  };

  return (
    <OnboardingLayout
      currentStep={3}
      title="Select Your Industry Roles"
      subtitle="Choose all roles that apply to your work in the gem, jewellery, and watch industry. Each selected role will require supporting evidence in the next step."
      backPath="/onboarding/organization"
    >
      {/* Note about multiple roles */}
      <div style={styles.note}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
          <circle cx="8" cy="8" r="7" stroke="#666" strokeWidth="1.2"/>
          <path d="M8 7v4M8 5.5v.5" stroke="#666" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
        <span>
          You may select multiple roles. Each role will be reviewed and approved separately by our compliance team.
        </span>
      </div>

      {/* Role grid */}
      <div style={styles.grid}>
        {INDUSTRY_ROLES.map(role => (
          <RoleCard
            key={role.id}
            role={role}
            selected={selected.includes(role.id)}
            onToggle={toggle}
          />
        ))}
      </div>

      {/* Selection summary */}
      {selected.length > 0 && (
        <div style={styles.summary}>
          <span style={styles.summaryLabel}>Selected:</span>
          <div style={styles.chips}>
            {selected.map(id => {
              const role = INDUSTRY_ROLES.find(r => r.id === id)!;
              return (
                <span key={id} style={styles.chip}>
                  {role.icon} {role.label}
                  <button
                    type="button"
                    onClick={() => toggle(id)}
                    style={styles.chipRemove}
                    aria-label={`Remove ${role.label}`}
                  >×</button>
                </span>
              );
            })}
          </div>
        </div>
      )}

      <div style={styles.actions}>
        <PrimaryButton onClick={onContinue}>
          Save & Continue →
        </PrimaryButton>
      </div>
    </OnboardingLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  note: {
    display: "flex",
    gap: "var(--space-3)",
    alignItems: "flex-start",
    padding: "var(--space-4) var(--space-5)",
    backgroundColor: "var(--color-bg-alt)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-md)",
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
    fontFamily: "var(--font-sans)",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: "var(--space-3)",
  },
  summary: {
    display: "flex",
    alignItems: "center",
    gap: "var(--space-3)",
    flexWrap: "wrap" as const,
    padding: "var(--space-4) var(--space-5)",
    backgroundColor: "var(--color-bg-alt)",
    borderRadius: "var(--radius-md)",
    border: "1px solid var(--color-border)",
  },
  summaryLabel: {
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-secondary)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.06em",
    flexShrink: 0,
    fontFamily: "var(--font-sans)",
  },
  chips: {
    display: "flex",
    flexWrap: "wrap" as const,
    gap: "var(--space-2)",
  },
  chip: {
    display: "inline-flex",
    alignItems: "center",
    gap: "var(--space-1)",
    padding: "var(--space-1) var(--space-3)",
    backgroundColor: "var(--color-surface)",
    border: "1px solid var(--color-border-input)",
    borderRadius: "var(--radius-full)",
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-medium)" as any,
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-sans)",
  },
  chipRemove: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    padding: 0,
    lineHeight: 1,
    marginLeft: "var(--space-1)",
    display: "inline-flex",
    alignItems: "center",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    paddingTop: "var(--space-2)",
  },
};
