import React from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import AddStoneLayout from "./AddStoneLayout";
import WizardFooterActions from "./WizardFooterActions";
import { FormField, FieldRow, inputStyle, selectStyle } from "../../components/FormField";
import { clearStoneDraft } from "../../lib/stoneWizardDraft";

interface FormData {
  tracerUsed: "Yes" | "No";
  tracerType?: string;
  tracerReferenceNumber?: string;
  miningPeriod?: string;
}

export default function AddStoneStep4Tracer() {
  const navigate = useNavigate();
  const draft = JSON.parse(localStorage.getItem("stone_wizard_step4") || "{}");

  const { register, handleSubmit, watch } = useForm<FormData>({
    defaultValues: { tracerUsed: "No", ...draft },
  });

  const tracerUsed = watch("tracerUsed");

  const onSubmit = (data: FormData) => {
    localStorage.setItem("stone_wizard_step4", JSON.stringify(data));
    navigate("/stones/new/preview");
  };

  return (
    <AddStoneLayout
      currentStep={4}
      title="Tracer Information"
      subtitle="Enter tracer/tracking information for the stone/parcel, if you are using any tracer/tracking services (e.g. RoyalMail reference number, Barcode Number)."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>

          <FieldRow>
            <FormField id="tracerUsed" label="Is tracer used?" hint="Optional">
              <select id="tracerUsed" style={selectStyle} {...register("tracerUsed")}>
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </FormField>
            <FormField id="tracerType" label="Type of Tracer Used" hint="Optional">
              <input
                id="tracerType"
                type="text"
                style={inputStyle}
                placeholder="Please enter tracer type"
                disabled={tracerUsed === "No"}
                {...register("tracerType")}
              />
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="tracerReferenceNumber" label="Reference Number" hint="Optional">
              <input
                id="tracerReferenceNumber"
                type="text"
                style={inputStyle}
                placeholder="Please enter tracer reference number"
                disabled={tracerUsed === "No"}
                {...register("tracerReferenceNumber")}
              />
            </FormField>
            <FormField id="miningPeriod" label="Mining Period" hint="Optional">
              <input id="miningPeriod" type="text" style={inputStyle} placeholder="Please enter mining period" {...register("miningPeriod")} />
            </FormField>
          </FieldRow>

          <WizardFooterActions
            onCancel={() => { clearStoneDraft(); navigate("/stones"); }}
            onPrevious={() => navigate("/stones/new/additional")}
            nextLabel="Preview →"
          />
        </div>
      </form>
    </AddStoneLayout>
  );
}
