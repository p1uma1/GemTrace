import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AddStoneLayout from "./AddStoneLayout";
import WizardFooterActions from "./WizardFooterActions";
import { gemstoneApi } from "../../api/endpoints";
import { clearStoneDraft } from "../../lib/stoneWizardDraft";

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

export default function AddStoneStep5Preview() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const step1 = JSON.parse(localStorage.getItem("stone_wizard_step1") || "{}");
  const step2 = JSON.parse(localStorage.getItem("stone_wizard_step2") || "{}");
  const step3 = JSON.parse(localStorage.getItem("stone_wizard_step3") || "{}");
  const step4 = JSON.parse(localStorage.getItem("stone_wizard_step4") || "{}");

  if (!step1.stoneReferenceNumber) {
    // Nothing to preview — send back to the start of the wizard
    navigate("/stones/new/info");
    return null;
  }

  const onSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        ...step1,
        ...step2,
        ...step3,
        tracerUsed: step4.tracerUsed === "Yes",
        tracerType: step4.tracerType,
        tracerReferenceNumber: step4.tracerReferenceNumber,
        miningPeriod: step4.miningPeriod,
      };

      const res = await gemstoneApi.create(payload);
      clearStoneDraft();
      toast.success("Gemstone created successfully!");
      navigate("/stones/success", { state: { gemstone: res.data } });
    } catch (e: any) {
      toast.error(e?.message || "Failed to create gemstone. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AddStoneLayout
      currentStep={5}
      title="Preview"
      subtitle="Please review the details below before submitting."
    >
      {/* Hero placeholder */}
      <div style={styles.hero}>
        <span style={styles.heroIcon}>💎</span>
        <div style={styles.heroText}>{step1.gemSpecies || "Gemstone"}</div>
        {step1.imageFileName && <div style={styles.heroFile}>{step1.imageFileName}</div>}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
        <ReviewSection title="Stone Information">
          <ReviewRow label="Weight" value={step1.weight ? `${step1.weight} ${step1.weightUnit}` : undefined} />
          <ReviewRow label="Shape" value={step1.shape} />
          <ReviewRow label="Colour" value={step1.colour} />
          <ReviewRow label="Gem Species" value={step1.gemSpecies} />
          <ReviewRow label="Transparency" value={step1.transparency} />
          <ReviewRow label="Mining Organization" value={step1.miningOrganization} />
          <ReviewRow label="Name of Mine" value={step1.nameOfMine} />
          <ReviewRow label="Location of Mine" value={step1.locationOfMine} />
          <ReviewRow label="Treatment" value={step1.treatment} />
          <ReviewRow label="Stone Reference Number" value={step1.stoneReferenceNumber} />
          {step1.description && <ReviewRow label="Description" value={step1.description} />}
        </ReviewSection>

        {(step2.labReportId || step2.labGemSpecies || step2.labComments) && (
          <ReviewSection title="Gemlab Information">
            {step2.labReportId && <ReviewRow label="Gem Report Id" value={step2.labReportId} />}
            {step2.labGemSpecies && <ReviewRow label="Gem Species" value={step2.labGemSpecies} />}
            {step2.labColours && <ReviewRow label="Colours" value={step2.labColours} />}
            {step2.labCondition && <ReviewRow label="Condition" value={step2.labCondition} />}
            {step2.labOriginCountry && <ReviewRow label="Origin Country" value={step2.labOriginCountry} />}
            {step2.labComments && <ReviewRow label="Lab Comments" value={step2.labComments} />}
          </ReviewSection>
        )}

        {(step3.partnerOrganization || step3.story || step3.certification) && (
          <ReviewSection title="Additional Information">
            {step3.partnerOrganization && <ReviewRow label="Partner Organization" value={step3.partnerOrganization} />}
            {step3.story && <ReviewRow label="Story" value={step3.story} />}
            {step3.organizationUrl && <ReviewRow label="Organization URL" value={step3.organizationUrl} />}
            {step3.certification && <ReviewRow label="Certification" value={step3.certification} />}
          </ReviewSection>
        )}

        <ReviewSection title="Tracer Information">
          <ReviewRow label="Tracer Used" value={step4.tracerUsed || "No"} />
          {step4.tracerType && <ReviewRow label="Type of Tracer" value={step4.tracerType} />}
          {step4.tracerReferenceNumber && <ReviewRow label="Reference Number" value={step4.tracerReferenceNumber} />}
          {step4.miningPeriod && <ReviewRow label="Mining Period" value={step4.miningPeriod} />}
        </ReviewSection>
      </div>

      <div style={{ marginTop: "var(--space-6)" }}>
        <WizardFooterActions
          onCancel={() => { clearStoneDraft(); navigate("/stones"); }}
          onPrevious={() => navigate("/stones/new/tracer")}
          nextLabel="Submit"
          nextType="button"
          onNext={onSubmit}
          loading={submitting}
        />
      </div>
    </AddStoneLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  hero: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "var(--space-2)",
    padding: "var(--space-10) var(--space-6)",
    backgroundColor: "var(--color-bg-alt)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-xl)",
    marginBottom: "var(--space-6)",
  },
  heroIcon: {
    fontSize: "3rem",
    lineHeight: 1,
  },
  heroText: {
    fontFamily: "var(--font-serif)",
    fontSize: "var(--text-xl)",
    color: "var(--color-text-primary)",
  },
  heroFile: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-tertiary)",
    fontFamily: "var(--font-sans)",
  },
};
