import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import AddStoneLayout from "./AddStoneLayout";
import WizardFooterActions from "./WizardFooterActions";
import { FormField, FieldRow, inputStyle } from "../../components/FormField";
import { clearStoneDraft } from "../../lib/stoneWizardDraft";

interface FormData {
  csrFileName?: string;
  csrMimeType?: string;
  csrDataBase64?: string;
  partnerOrganization?: string;
  story?: string;
  organizationInformation?: string;
  organizationUrl?: string;
  otherUrl?: string;
  certification?: string;
}

export default function AddStoneStep3Additional() {
  const navigate = useNavigate();
  const draft = JSON.parse(localStorage.getItem("stone_wizard_step3") || "{}");

  const { register, handleSubmit, setValue } = useForm<FormData>({ defaultValues: draft });
  const [fileName, setFileName] = useState<string | undefined>(draft.csrFileName);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setValue("csrFileName", file.name);
    setValue("csrMimeType", file.type || "application/octet-stream");

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      setValue("csrDataBase64", base64);
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = (data: FormData) => {
    localStorage.setItem("stone_wizard_step3", JSON.stringify(data));
    navigate("/stones/new/tracer");
  };

  return (
    <AddStoneLayout
      currentStep={3}
      title="Additional Information"
      subtitle="Enter information about your organisation and community; this will be displayed for all consumers."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>

          <FieldRow>
            <FormField id="csrFileName" label="Upload CSR Compliance Document" hint="Optional — uploaded to GemChain protocol">
              <input id="csrFileName" type="file" style={inputStyle} onChange={onFileChange} />
              {fileName && <span style={styles.fileChip}>📄 {fileName}</span>}
            </FormField>
            <FormField id="partnerOrganization" label="Partner Organization" hint="Optional">
              <input id="partnerOrganization" type="text" style={inputStyle} placeholder="Please add partner organisation" {...register("partnerOrganization")} />
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="story" label="Story" hint="Optional">
              <textarea id="story" style={{ ...inputStyle, minHeight: 90, resize: "vertical" as const }} placeholder="Please add story" {...register("story")} />
            </FormField>
            <FormField id="organizationInformation" label="Organisation Information" hint="Optional">
              <textarea id="organizationInformation" style={{ ...inputStyle, minHeight: 90, resize: "vertical" as const }} {...register("organizationInformation")} />
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="organizationUrl" label="Organization URL" hint="Optional">
              <input id="organizationUrl" type="text" style={inputStyle} placeholder="Please add organisation URL" {...register("organizationUrl")} />
            </FormField>
            <FormField id="otherUrl" label="Other URL" hint="Optional">
              <input id="otherUrl" type="text" style={inputStyle} placeholder="Please add other URL" {...register("otherUrl")} />
            </FormField>
          </FieldRow>

          <FormField id="certification" label="Certification" hint="Optional">
            <input id="certification" type="text" style={inputStyle} placeholder="Please enter if you have certification" {...register("certification")} />
          </FormField>

          <WizardFooterActions
            onCancel={() => { clearStoneDraft(); navigate("/stones"); }}
            onPrevious={() => navigate("/stones/new/lab")}
            nextLabel="Next →"
          />
        </div>
      </form>
    </AddStoneLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  fileChip: {
    display: "inline-block",
    marginTop: "var(--space-2)",
    padding: "var(--space-1) var(--space-3)",
    backgroundColor: "var(--color-bg-alt)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-full)",
    fontSize: "var(--text-xs)",
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
  },
};
