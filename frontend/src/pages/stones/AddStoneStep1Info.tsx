import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import AddStoneLayout from "./AddStoneLayout";
import { FormField, FieldRow, inputStyle, selectStyle, PrimaryButton } from "../../components/FormField";
import { COUNTRIES } from "../../lib/countries";
import { SHAPES, GEM_SPECIES, COLOURS, TRANSPARENCY_OPTIONS } from "../../lib/gemstoneOptions";

/**
 * Field names align 1-to-1 with the GemChain /registration-requests body.
 *
 * GemChain required:  gemstoneType, originDescription
 * GemChain optional:  weightCarats (string), mineName, mineLocation, mineCountry,
 *                     miningPeriod, miningOrganization, shape, lengthMm, widthMm,
 *                     heightMm, color, transparency, notes
 */
const schema = z.object({
  imageFileName: z.string().optional(),

  // GemChain: gemstoneType (required)
  gemstoneType: z.string().min(1, "Gem species / type is required"),

  // GemChain: weightCarats (string — API accepts decimal string)
  weightCarats: z
    .string()
    .min(1, "Weight is required")
    .refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, {
      message: "Weight must be a positive number",
    }),

  // GemChain: shape
  shape: z.string().min(1, "Shape is required"),

  // GemChain: lengthMm / widthMm / heightMm (strings)
  lengthMm: z
    .string()
    .refine((v) => v === "" || (!isNaN(parseFloat(v)) && parseFloat(v) > 0), {
      message: "Must be a positive number",
    })
    .optional(),
  widthMm: z
    .string()
    .refine((v) => v === "" || (!isNaN(parseFloat(v)) && parseFloat(v) > 0), {
      message: "Must be a positive number",
    })
    .optional(),
  heightMm: z
    .string()
    .refine((v) => v === "" || (!isNaN(parseFloat(v)) && parseFloat(v) > 0), {
      message: "Must be a positive number",
    })
    .optional(),

  // GemChain: color
  color: z.string().min(1, "Colour is required"),

  // GemChain: transparency
  transparency: z.string().min(1, "Transparency/Clarity is required"),

  // GemChain: mineName, mineLocation, mineCountry
  mineName: z.string().min(1, "Name of the mine is required"),
  mineLocation: z.string().min(1, "Mine location is required"),
  mineCountry: z.string().min(1, "Mine country is required"),

  // GemChain: miningOrganization
  miningOrganization: z.string().min(1, "Mining organization is required"),

  // GemChain: miningPeriod (optional)
  miningPeriod: z.string().optional(),

  // GemChain: originDescription (required) — short provenance statement
  originDescription: z
    .string()
    .min(5, "Origin description is required (min 5 characters)"),

  // GemChain: notes (replaces 'description')
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function AddStoneStep1Info() {
  const navigate = useNavigate();

  const draft = JSON.parse(localStorage.getItem("stone_wizard_step1") || "{}");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { ...draft },
  });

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
      subtitle="Enter information about the stone you want to register (fields marked with * are mandatory)"
      backPath="/stones"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>

          {/* Image + Weight */}
          <FieldRow>
            <FormField id="image" label="Upload Image/Video" hint="Optional in this phase — no file is stored yet">
              <input id="image" type="file" accept="image/*,video/*" style={inputStyle} onChange={onFileChange} />
              {fileName && <span style={styles.fileChip}>{fileName}</span>}
            </FormField>

            <FormField id="weightCarats" label="Weight (carats)" required error={errors.weightCarats?.message}>
              <input
                id="weightCarats"
                type="number"
                step="0.01"
                style={inputStyle}
                placeholder="e.g. 2.45"
                {...register("weightCarats")}
              />
            </FormField>
          </FieldRow>

          {/* Gem Type + Shape */}
          <FieldRow>
            <FormField id="gemstoneType" label="Gem Species / Type" required error={errors.gemstoneType?.message}>
              <select id="gemstoneType" style={selectStyle} {...register("gemstoneType")}>
                <option value="">Please select</option>
                {GEM_SPECIES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </FormField>

            <FormField id="shape" label="Shape" required error={errors.shape?.message}>
              <select id="shape" style={selectStyle} {...register("shape")}>
                <option value="">Please select</option>
                {SHAPES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </FormField>
          </FieldRow>

          {/* Dimensions */}
          <FieldRow>
            <FormField id="lengthMm" label="Length (mm)" hint="Optional" error={errors.lengthMm?.message}>
              <input id="lengthMm" type="number" step="0.01" style={inputStyle} placeholder="Length of the stone" {...register("lengthMm")} />
            </FormField>
            <FormField id="widthMm" label="Width (mm)" hint="Optional" error={errors.widthMm?.message}>
              <input id="widthMm" type="number" step="0.01" style={inputStyle} placeholder="Width of the stone" {...register("widthMm")} />
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="heightMm" label="Height (mm)" hint="Optional" error={errors.heightMm?.message}>
              <input id="heightMm" type="number" step="0.01" style={inputStyle} placeholder="Height of the stone" {...register("heightMm")} />
            </FormField>
            <FormField id="color" label="Colour" required error={errors.color?.message}>
              <select id="color" style={selectStyle} {...register("color")}>
                <option value="">Please select</option>
                {COLOURS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </FormField>
          </FieldRow>

          {/* Transparency */}
          <FieldRow>
            <FormField id="transparency" label="Transparency / Clarity" required error={errors.transparency?.message}>
              <select id="transparency" style={selectStyle} {...register("transparency")}>
                <option value="">Please select</option>
                {TRANSPARENCY_OPTIONS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </FormField>
            <FormField id="miningOrganization" label="Mining Organization" required error={errors.miningOrganization?.message}>
              <input id="miningOrganization" type="text" style={inputStyle} {...register("miningOrganization")} />
            </FormField>
          </FieldRow>

          {/* Mine info */}
          <FieldRow>
            <FormField id="mineName" label="Name of the Mine" required error={errors.mineName?.message}>
              <input id="mineName" type="text" style={inputStyle} {...register("mineName")} />
            </FormField>
            <FormField id="mineLocation" label="Mine Location" required error={errors.mineLocation?.message}>
              <input id="mineLocation" type="text" style={inputStyle} placeholder="e.g. Ratnapura District" {...register("mineLocation")} />
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="mineCountry" label="Mine Country" required error={errors.mineCountry?.message}>
              <select id="mineCountry" style={selectStyle} {...register("mineCountry")}>
                <option value="">Select country...</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </FormField>
            <FormField id="miningPeriod" label="Mining Period" hint="Optional">
              <input id="miningPeriod" type="text" style={inputStyle} placeholder="e.g. 2024-Q1" {...register("miningPeriod")} />
            </FormField>
          </FieldRow>

          {/* Origin description (required by GemChain) */}
          <FormField
            id="originDescription"
            label="Origin Description"
            required
            hint="A brief provenance statement — this is stored on-chain as the gem's origin record"
            error={errors.originDescription?.message}
          >
            <textarea
              id="originDescription"
              style={{ ...inputStyle, minHeight: 80, resize: "vertical" as const }}
              placeholder='e.g. "Natural blue sapphire mined in Ratnapura, Sri Lanka by Ceylon Gem Mining Co."'
              {...register("originDescription")}
            />
          </FormField>

          {/* Notes (replaces description) */}
          <FormField id="notes" label="Additional Notes" hint="Optional">
            <textarea
              id="notes"
              style={{ ...inputStyle, minHeight: 70, resize: "vertical" as const }}
              {...register("notes")}
            />
          </FormField>

          <div style={styles.actions}>
            <PrimaryButton type="submit">Next →</PrimaryButton>
          </div>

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
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    paddingTop: "var(--space-2)",
  },
};
