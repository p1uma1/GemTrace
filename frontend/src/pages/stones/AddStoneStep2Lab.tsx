import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import AddStoneLayout from "./AddStoneLayout";
import WizardFooterActions from "./WizardFooterActions";
import { FormField, FieldRow, inputStyle, selectStyle } from "../../components/FormField";
import { COUNTRIES } from "../../lib/countries";
import { GEM_SPECIES, COLOURS } from "../../lib/gemstoneOptions";
import { clearStoneDraft } from "../../lib/stoneWizardDraft";

interface FormData {
  labReportFileName?: string;
  labReportId?: string;
  labGemSpecies?: string;
  labSurfaceCondition?: string;
  labColours?: string;
  labCondition?: string;
  labTreatmentIdentified?: string;
  labComments?: string;
  labOriginCountry?: string;
  labMicroscopicDescription?: string;
}

export default function AddStoneStep2Lab() {
  const navigate = useNavigate();
  const draft = JSON.parse(localStorage.getItem("stone_wizard_step2") || "{}");

  const { register, handleSubmit, setValue } = useForm<FormData>({ defaultValues: draft });
  const [fileName, setFileName] = useState<string | undefined>(draft.labReportFileName);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileName(file?.name);
    setValue("labReportFileName", file?.name || "");
  };

  const onSubmit = (data: FormData) => {
    localStorage.setItem("stone_wizard_step2", JSON.stringify(data));
    navigate("/stones/new/additional");
  };

  return (
    <AddStoneLayout
      currentStep={2}
      title="Lab Information"
      subtitle="If a gemological lab has examined this stone, enter their findings here. All fields are optional."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>

          <FieldRow>
            <FormField id="labReportFileName" label="Upload Gem Reports" hint="Optional — no file is stored yet">
              <input id="labReportFileName" type="file" style={inputStyle} onChange={onFileChange} />
              {fileName && <span style={styles.fileChip}>{fileName}</span>}
            </FormField>
            <FormField id="labReportId" label="Gem Report Id" hint="Optional">
              <input id="labReportId" type="text" style={inputStyle} placeholder="Please add gem report id" {...register("labReportId")} />
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="labGemSpecies" label="Gem Species" hint="Optional">
              <select id="labGemSpecies" style={selectStyle} {...register("labGemSpecies")}>
                <option value="">Please select</option>
                {GEM_SPECIES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </FormField>
            <FormField id="labSurfaceCondition" label="Surface Condition" hint="Optional">
              <input id="labSurfaceCondition" type="text" style={inputStyle} placeholder="Please add surface condition" {...register("labSurfaceCondition")} />
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="labColours" label="Colours" hint="Optional">
              <select id="labColours" style={selectStyle} {...register("labColours")}>
                <option value="">Please select</option>
                {COLOURS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField id="labCondition" label="Condition" hint="Optional">
              <input id="labCondition" type="text" style={inputStyle} placeholder="Please add condition of GemStone" {...register("labCondition")} />
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="labTreatmentIdentified" label="Treatment Identified" hint="Optional">
              <input id="labTreatmentIdentified" type="text" style={inputStyle} placeholder="Please add treatment information" {...register("labTreatmentIdentified")} />
            </FormField>
            <FormField id="labComments" label="Lab Comments" hint="Optional">
              <textarea id="labComments" style={{ ...inputStyle, minHeight: 44, resize: "vertical" as const }} placeholder="Please add comment" {...register("labComments")} />
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="labOriginCountry" label="Origin Country" hint="Optional">
              <select id="labOriginCountry" style={selectStyle} {...register("labOriginCountry")}>
                <option value="">Select...</option>
                {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField id="labMicroscopicDescription" label="Microscopic Description" hint="Optional">
              <input id="labMicroscopicDescription" type="text" style={inputStyle} placeholder="Please add microscopic description" {...register("labMicroscopicDescription")} />
            </FormField>
          </FieldRow>

          <WizardFooterActions
            onCancel={() => { clearStoneDraft(); navigate("/stones"); }}
            onPrevious={() => navigate("/stones/new/info")}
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
