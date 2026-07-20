import React from "react";

interface Step {
  number: number;
  label: string;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number; // 1-indexed
}

export default function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div style={styles.wrapper} role="navigation" aria-label="Form steps">
      {steps.map((step, idx) => {
        const isCompleted = step.number < currentStep;
        const isActive = step.number === currentStep;
        return (
          <React.Fragment key={step.number}>
            {/* Step dot + label */}
            <div style={styles.step} aria-current={isActive ? "step" : undefined}>
              <div
                style={{
                  ...styles.dot,
                  ...(isCompleted ? styles.dotCompleted : {}),
                  ...(isActive ? styles.dotActive : {}),
                }}
              >
                {isCompleted ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <span style={styles.dotNumber}>{step.number}</span>
                )}
              </div>
              <span
                style={{
                  ...styles.label,
                  ...(isActive ? styles.labelActive : {}),
                  ...(isCompleted ? styles.labelCompleted : {}),
                }}
              >
                {step.label}
              </span>
            </div>

            {/* Connector line (not after last step) */}
            {idx < steps.length - 1 && (
              <div style={{ ...styles.connector, ...(isCompleted ? styles.connectorDone : {}) }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: "flex",
    alignItems: "center",
    gap: 0,
    marginBottom: "var(--space-12)",
    overflowX: "auto",
    paddingBottom: "var(--space-2)",
  },
  step: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "var(--space-2)",
    flexShrink: 0,
  },
  dot: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    border: "1.5px solid var(--color-border-input)",
    backgroundColor: "var(--color-surface)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all var(--transition-base)",
  },
  dotActive: {
    border: "1.5px solid var(--color-text-primary)",
    backgroundColor: "var(--color-text-primary)",
  },
  dotCompleted: {
    border: "1.5px solid var(--color-text-primary)",
    backgroundColor: "var(--color-text-primary)",
  },
  dotNumber: {
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-medium)" as any,
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
  },
  label: {
    fontSize: "0.6875rem",
    fontWeight: "var(--weight-medium)" as any,
    color: "var(--color-text-tertiary)",
    textAlign: "center" as const,
    maxWidth: 80,
    lineHeight: 1.3,
    whiteSpace: "nowrap" as const,
    fontFamily: "var(--font-sans)",
  },
  labelActive: {
    color: "var(--color-text-primary)",
  },
  labelCompleted: {
    color: "var(--color-text-secondary)",
  },
  connector: {
    flex: 1,
    height: 1,
    backgroundColor: "var(--color-border)",
    marginBottom: "calc(var(--space-2) + 0.6875rem + var(--space-2))", // align to dot center
    minWidth: 16,
    transition: "background-color var(--transition-base)",
  },
  connectorDone: {
    backgroundColor: "var(--color-text-primary)",
  },
};
