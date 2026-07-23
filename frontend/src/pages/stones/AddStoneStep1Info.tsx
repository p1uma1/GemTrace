import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import AddStoneLayout from "./AddStoneLayout";
import { FormField, FieldRow, inputStyle, selectStyle, PrimaryButton } from "../../components/FormField";
import { COUNTRIES } from "../../lib/countries";
import { SHAPES, GEM_SPECIES, COLOURS, TRANSPARENCY_OPTIONS } from "../../lib/gemstoneOptions";

const schema = z.object({
  imageFileName: z.string().optional(),
  weight: z.coerce.number().positive("Weight must be greater than 0"),
  weightUnit: z.enum(["CT", "GRAM"]),
  stoneReferenceNumber: z.string().min(1, "Stone reference number is required"),
  shape: z.string().min(1, "Shape is required"),
  height: z.coerce.number().positive("Height must be greater than 0"),
  length: z.coerce.number().positive("Length must be greater than 0"),
  width: z.coerce.number().positive("Width must be greater than 0"),
  colour: z.string().min(1, "Colour is required"),
  gemSpecies: z.string().min(1, "Gem species is required"),
  transparency: z.string().min(1, "Transparency/Clarity is required"),
  nameOfMine: z.string().min(1, "Name of the mine is required"),
  locationOfMine: z.string().min(1, "Location of mine is required"),
  miningOrganization: z.string().min(1, "Mining organization is required"),
  treatment: z.string().optional(),
  description: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function AddStoneStep1Info() {
  const navigate = useNavigate();

  const draft = JSON.parse(localStorage.getItem("stone_wizard_step1") || "{}");

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { weightUnit: "CT", ...draft },
  });

  const weightUnit = watch("weightUnit");
  const [fileName, setFileName] = useState<string | undefined>(draft.imageFileName);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileName(file?.name);
    setValue("imageFileName", file?.name || "");
  };

  const onSubmit = (data: FormData) => {
    localStorage.setItem("stone_wizard_step1", JSON.stringify(data));
    navigate("/stones/new/lab");
  };

  return (
    <AddStoneLayout
      currentStep={1}
      title="Stone Information"
      subtitle="Enter information about the stone you want to upload (all fields marked with * are mandatory)"
      backPath="/stones"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>

          <FieldRow>
            <FormField id="image" label="Upload Image/Video" hint="Optional in this phase — no file is stored yet">
              <input id="image" type="file" accept="image/*,video/*" style={inputStyle} onChange={onFileChange} />
              {fileName && <span style={styles.fileChip}>{fileName}</span>}
            </FormField>

            <FormField id="weight" label="Weight" required error={errors.weight?.message}>
              <div style={styles.weightRow}>
                <input
                  id="weight"
                  type="number"
                  step="0.01"
                  style={{ ...inputStyle, flex: 1 }}
                  placeholder="Gem Stone weight in"
                  {...register("weight")}
                />
                <div style={styles.unitToggle}>
                  {(["CT", "GRAM"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setValue("weightUnit", u)}
                      style={{
                        ...styles.unitBtn,
                        ...(weightUnit === u ? styles.unitBtnActive : {}),
                      }}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="stoneReferenceNumber" label="Stone Reference Number" required error={errors.stoneReferenceNumber?.message}>
              <input id="stoneReferenceNumber" type="text" style={inputStyle} placeholder="Please add stone reference number" {...register("stoneReferenceNumber")} />
            </FormField>
            <FormField id="shape" label="Shape" required error={errors.shape?.message}>
              <select id="shape" style={selectStyle} {...register("shape")}>
                <option value="">Please select</option>
                {SHAPES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="height" label="Height (in mm)" required error={errors.height?.message}>
              <input id="height" type="number" step="0.01" style={inputStyle} placeholder="Height of the stone" {...register("height")} />
            </FormField>
            <FormField id="length" label="Length (in mm)" required error={errors.length?.message}>
              <input id="length" type="number" step="0.01" style={inputStyle} placeholder="Length of the stone" {...register("length")} />
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="width" label="Width (in mm)" required error={errors.width?.message}>
              <input id="width" type="number" step="0.01" style={inputStyle} placeholder="Width of the stone" {...register("width")} />
            </FormField>
            <FormField id="colour" label="Colour" required error={errors.colour?.message}>
              <select id="colour" style={selectStyle} {...register("colour")}>
                <option value="">Please select</option>
                {COLOURS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="gemSpecies" label="Gem Species" required error={errors.gemSpecies?.message}>
              <select id="gemSpecies" style={selectStyle} {...register("gemSpecies")}>
                <option value="">Please select</option>
                {GEM_SPECIES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </FormField>
            <FormField id="transparency" label="Transparency/Clarity" required error={errors.transparency?.message}>
              <select id="transparency" style={selectStyle} {...register("transparency")}>
                <option value="">Please select</option>
                {TRANSPARENCY_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="nameOfMine" label="Name of the Mine" required error={errors.nameOfMine?.message}>
              <input id="nameOfMine" type="text" style={inputStyle} {...register("nameOfMine")} />
            </FormField>
            <FormField id="locationOfMine" label="Location of Mine" required error={errors.locationOfMine?.message}>
              <select id="locationOfMine" style={selectStyle} {...register("locationOfMine")}>
                <option value="">Select...</option>
                {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="miningOrganization" label="Mining Organization" required error={errors.miningOrganization?.message}>
              <input id="miningOrganization" type="text" style={inputStyle} {...register("miningOrganization")} />
            </FormField>
            <FormField id="treatment" label="Treatment" hint="Optional">
              <input id="treatment" type="text" style={inputStyle} placeholder="e.g. No treatment" {...register("treatment")} />
            </FormField>
          </FieldRow>

          <FormField id="description" label="Description" hint="Optional">
            <textarea id="description" style={{ ...inputStyle, minHeight: 90, resize: "vertical" as const }} {...register("description")} />
          </FormField>

          <div style={styles.actions}>
            <PrimaryButton type="submit">
              Next →
            </PrimaryButton>
          </div>

        </div>
      </form>
    </AddStoneLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  weightRow: {
    display: "flex",
    gap: "var(--space-2)",
    alignItems: "stretch",
  },
  unitToggle: {
    display: "flex",
    border: "1px solid var(--color-border-input)",
    borderRadius: "var(--radius-base)",
    overflow: "hidden",
    flexShrink: 0,
  },
  unitBtn: {
    padding: "0 var(--space-3)",
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-medium)" as any,
    fontFamily: "var(--font-sans)",
    color: "var(--color-text-secondary)",
    backgroundColor: "var(--color-surface)",
    border: "none",
    cursor: "pointer",
  },
  unitBtnActive: {
    backgroundColor: "var(--color-text-primary)",
    color: "var(--color-text-inverse)",
  },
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
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    paddingTop: "var(--space-2)",
  },
};
