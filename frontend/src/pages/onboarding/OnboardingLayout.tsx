import React from "react";
import { useNavigate } from "react-router-dom";
import PageLayout from "../../components/PageLayout";
import StepIndicator from "../../components/StepIndicator";
import { SecondaryButton } from "../../components/FormField";

export const ONBOARDING_STEPS = [
  { number: 1, label: "Personal Details", path: "/onboarding/profile" },
  { number: 2, label: "Organization",     path: "/onboarding/organization" },
  { number: 3, label: "Select Roles",     path: "/onboarding/roles" },
  { number: 4, label: "Documents",        path: "/onboarding/documents" },
  { number: 5, label: "Agreements",       path: "/onboarding/agreements" },
  { number: 6, label: "Review",           path: "/onboarding/review" },
];

interface OnboardingLayoutProps {
  currentStep: number;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  /** If provided, renders a Back button that goes here */
  backPath?: string;
}

export default function OnboardingLayout({
  currentStep,
  title,
  subtitle,
  children,
  backPath,
}: OnboardingLayoutProps) {
  const navigate = useNavigate();

  return (
    <PageLayout maxWidth="var(--container-lg)" hideSidebar>
      {/* Step indicator */}
      <StepIndicator steps={ONBOARDING_STEPS} currentStep={currentStep} />

      {/* Page header */}
      <div style={styles.header}>
        <p style={styles.stepLabel}>Step {currentStep} of {ONBOARDING_STEPS.length}</p>
        <h1 style={styles.title}>{title}</h1>
        {subtitle && <p style={styles.subtitle}>{subtitle}</p>}
      </div>

      <div style={styles.divider} />

      {/* Form content */}
      <div style={styles.body}>
        {children}
      </div>

      {/* Back navigation */}
      {backPath && (
        <div style={styles.backRow}>
          <SecondaryButton onClick={() => navigate(backPath)}>
            ← Back
          </SecondaryButton>
        </div>
      )}
    </PageLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    marginBottom: "var(--space-6)",
  },
  stepLabel: {
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-medium)" as any,
    color: "var(--color-text-tertiary)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.08em",
    marginBottom: "var(--space-2)",
    fontFamily: "var(--font-sans)",
  },
  title: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-3xl)",
    fontWeight: "var(--weight-regular)" as any,
    color: "var(--color-text-primary)",
    lineHeight: "var(--leading-tight)",
    marginBottom: "var(--space-3)",
  },
  subtitle: {
    fontSize: "var(--text-base)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
    maxWidth: 560,
  },
  divider: {
    height: 1,
    backgroundColor: "var(--color-border)",
    marginBottom: "var(--space-10)",
  },
  body: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-6)",
  },
  backRow: {
    marginTop: "var(--space-8)",
    paddingTop: "var(--space-6)",
    borderTop: "1px solid var(--color-border)",
  },
};
