import React from "react";
import { PrimaryButton, SecondaryButton } from "../../components/FormField";

interface WizardFooterActionsProps {
  onCancel: () => void;
  onPrevious: () => void;
  nextLabel?: string;
  nextType?: "button" | "submit";
  onNext?: () => void;
  loading?: boolean;
}

export default function WizardFooterActions({
  onCancel,
  onPrevious,
  nextLabel = "Next",
  nextType = "submit",
  onNext,
  loading,
}: WizardFooterActionsProps) {
  return (
    <div style={styles.row}>
      <SecondaryButton onClick={onCancel}>Cancel</SecondaryButton>
      <div style={styles.rightGroup}>
        <SecondaryButton onClick={onPrevious}>Previous</SecondaryButton>
        <PrimaryButton type={nextType} onClick={onNext} loading={loading}>
          {nextLabel}
        </PrimaryButton>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "var(--space-4)",
    borderTop: "1px solid var(--color-border)",
  },
  rightGroup: {
    display: "flex",
    gap: "var(--space-3)",
  },
};
