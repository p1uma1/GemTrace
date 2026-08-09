import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AddStoneLayout from "./AddStoneLayout";
import WizardFooterActions from "./WizardFooterActions";
import {
  submitGemRegistration,
  uploadFileToGemChain,
  attachDocumentToRegistrationRequest,
  type GemRegistrationInput,
} from "../../api/gemchain";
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

  if (!step1.gemstoneType) {
    navigate("/stones/new/info");
    return null;
  }

  const onSubmit = async () => {
    setSubmitting(true);
    try {
      /**
       * Build the GemChain /registration-requests payload.
       * All fields map 1-to-1 with GemRegistrationInput / GemChain's API.
       */
      const payload: GemRegistrationInput = {
        // --- required ---
        gemstoneType: step1.gemstoneType,
        originDescription: step1.originDescription,

        // --- optional physical characteristics ---
        weightCarats: step1.weightCarats || undefined,
        shape: step1.shape || undefined,
        color: step1.color || undefined,
        transparency: step1.transparency || undefined,
        lengthMm: step1.lengthMm || undefined,
        widthMm: step1.widthMm || undefined,
        heightMm: step1.heightMm || undefined,

        // --- mine provenance ---
        mineName: step1.mineName || undefined,
        mineLocation: step1.mineLocation || undefined,
        mineCountry: step1.mineCountry || undefined,
        miningPeriod: step1.miningPeriod || step4.miningPeriod || undefined,
        miningOrganization: step1.miningOrganization || undefined,

        // --- notes ---
        notes: step1.notes || undefined,
      };

      // 1. Submit Gem Registration Request
      const registration = await submitGemRegistration(payload);

      // 2. If a CSR compliance document was selected in Step 3, upload and attach it
      if (step3.csrFileName && step3.csrDataBase64) {
        try {
          // Reconstruct File object from base64 string
          const byteCharacters = atob(step3.csrDataBase64);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const fileObj = new File([byteArray], step3.csrFileName, {
            type: step3.csrMimeType || "application/octet-stream",
          });

          // Upload file to POST /uploads
          const uploadRes = await uploadFileToGemChain(fileObj, "csr");

          // Attach file to request POST /registration-requests/:id/documents
          await attachDocumentToRegistrationRequest(registration.id, uploadRes.id);
        } catch (uploadErr: any) {
          console.warn("Could not attach CSR document:", uploadErr);
        }
      }

      clearStoneDraft();

      toast.success(
        `Gem registered on GemChain! Request code: ${registration.requestCode ?? registration.id.slice(0, 8).toUpperCase()}`
      );
      navigate("/stones/success", { state: { registration } });
    } catch (e: any) {
      const message: string = e?.response?.data?.message ?? e?.message ?? "Failed to register gem. Please try again.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AddStoneLayout
      currentStep={5}
      title="Preview"
      subtitle="Please review the details below before submitting to GemChain."
    >
      {/* Hero */}
      <div style={styles.hero}>
        <span style={styles.heroIcon}>💎</span>
        <div style={styles.heroText}>{step1.gemstoneType || "Gemstone"}</div>
        {step1.imageFileName && <div style={styles.heroFile}>{step1.imageFileName}</div>}
        <div style={styles.heroBadge}>Submitting to GemChain /registration-requests</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>

        {/* ── Stone Information ── */}
        <ReviewSection title="Stone Information">
          <ReviewRow label="Gem Species / Type"   value={step1.gemstoneType} />
          <ReviewRow label="Weight (carats)"      value={step1.weightCarats} />
          <ReviewRow label="Shape"                value={step1.shape} />
          <ReviewRow label="Colour"               value={step1.color} />
          <ReviewRow label="Transparency"         value={step1.transparency} />
          {step1.lengthMm && <ReviewRow label="Length (mm)"  value={step1.lengthMm} />}
          {step1.widthMm  && <ReviewRow label="Width (mm)"   value={step1.widthMm} />}
          {step1.heightMm && <ReviewRow label="Height (mm)"  value={step1.heightMm} />}
        </ReviewSection>

        {/* ── Origin / Mine Provenance ── */}
        <ReviewSection title="Origin & Provenance">
          <ReviewRow label="Origin Description"   value={step1.originDescription} />
          <ReviewRow label="Mine Name"             value={step1.mineName} />
          <ReviewRow label="Mine Location"         value={step1.mineLocation} />
          <ReviewRow label="Mine Country"          value={step1.mineCountry} />
          <ReviewRow label="Mining Organization"   value={step1.miningOrganization} />
          {(step1.miningPeriod || step4.miningPeriod) && (
            <ReviewRow label="Mining Period" value={step1.miningPeriod || step4.miningPeriod} />
          )}
          {step1.notes && <ReviewRow label="Notes" value={step1.notes} />}
        </ReviewSection>

        {/* ── Lab Information (local only, not sent to GemChain) ── */}
        {(step2.labReportId || step2.labGemSpecies || step2.labComments) && (
          <ReviewSection title="Gemlab Information (stored locally)">
            {step2.labReportId     && <ReviewRow label="Gem Report Id"   value={step2.labReportId} />}
            {step2.labGemSpecies   && <ReviewRow label="Lab Gem Species" value={step2.labGemSpecies} />}
            {step2.labColours      && <ReviewRow label="Colours"         value={step2.labColours} />}
            {step2.labCondition    && <ReviewRow label="Condition"       value={step2.labCondition} />}
            {step2.labOriginCountry && <ReviewRow label="Origin Country" value={step2.labOriginCountry} />}
            {step2.labComments     && <ReviewRow label="Lab Comments"    value={step2.labComments} />}
          </ReviewSection>
        )}

        {/* ── Additional / CSR (local only) ── */}
        {(step3.partnerOrganization || step3.story || step3.certification) && (
          <ReviewSection title="Additional Information (stored locally)">
            {step3.partnerOrganization && <ReviewRow label="Partner Organization" value={step3.partnerOrganization} />}
            {step3.story               && <ReviewRow label="Story"                value={step3.story} />}
            {step3.organizationUrl     && <ReviewRow label="Organization URL"     value={step3.organizationUrl} />}
            {step3.certification       && <ReviewRow label="Certification"        value={step3.certification} />}
          </ReviewSection>
        )}

        {/* ── Tracer Information ── */}
        <ReviewSection title="Tracer Information (stored locally)">
          <ReviewRow label="Tracer Used" value={step4.tracerUsed || "No"} />
          {step4.tracerType            && <ReviewRow label="Type of Tracer"  value={step4.tracerType} />}
          {step4.tracerReferenceNumber && <ReviewRow label="Reference Number" value={step4.tracerReferenceNumber} />}
        </ReviewSection>

      </div>

      <div style={{ marginTop: "var(--space-6)" }}>
        <WizardFooterActions
          onCancel={() => { clearStoneDraft(); navigate("/stones"); }}
          onPrevious={() => navigate("/stones/new/tracer")}
          nextLabel="Submit to GemChain"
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
  heroBadge: {
    marginTop: "var(--space-1)",
    padding: "var(--space-1) var(--space-3)",
    backgroundColor: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-full)",
    fontSize: "var(--text-xs)",
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
  },
};
