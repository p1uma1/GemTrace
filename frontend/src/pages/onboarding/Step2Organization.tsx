import React from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import OnboardingLayout from "./OnboardingLayout";
import { FormField, FieldRow, inputStyle, selectStyle, PrimaryButton } from "../../components/FormField";

const baseSchema = z.object({
  accountType: z.enum(["INDIVIDUAL", "ORGANIZATION"], {
    required_error: "Please select an account type",
  }),
  serviceCountry: z.string().min(1, "Service country is required"),
  // Organization fields — optional at schema level, conditionally required in submit
  companyName:           z.string().optional(),
  businessRegNumber:     z.string().optional(),
  businessAddress:       z.string().optional(),
  companyWebsite:        z.string().optional(),
  businessEmail:         z.string().email("Invalid email").or(z.literal("")).optional(),
  businessDescription:   z.string().optional(),
});

type FormData = z.infer<typeof baseSchema>;

const COUNTRIES = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Argentina","Armenia","Australia","Austria",
  "Azerbaijan","Bahrain","Bangladesh","Belgium","Bolivia","Brazil","Bulgaria","Cambodia","Canada",
  "Chile","China","Colombia","Croatia","Cyprus","Czech Republic","Denmark","Ecuador","Egypt",
  "Ethiopia","Finland","France","Germany","Ghana","Greece","India","Indonesia","Iran","Iraq",
  "Ireland","Israel","Italy","Japan","Jordan","Kenya","Kuwait","Malaysia","Mexico","Morocco",
  "Myanmar","Nepal","Netherlands","New Zealand","Nigeria","Norway","Pakistan","Peru","Philippines",
  "Poland","Portugal","Qatar","Romania","Russia","Saudi Arabia","Senegal","Serbia","Singapore",
  "South Africa","South Korea","Spain","Sri Lanka","Sweden","Switzerland","Tanzania","Thailand",
  "Turkey","Uganda","Ukraine","United Arab Emirates","United Kingdom","United States","Vietnam",
  "Zambia","Zimbabwe",
];

export default function Step2Organization() {
  const navigate = useNavigate();
  const draft = JSON.parse(localStorage.getItem("onboarding_step2") || "{}");

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(baseSchema),
    defaultValues: { accountType: "INDIVIDUAL", ...draft },
  });

  const accountType = watch("accountType");
  const isOrg = accountType === "ORGANIZATION";

  const onSubmit = (data: FormData) => {
    if (isOrg && !data.companyName?.trim()) {
      return; // handled by UI
    }
    localStorage.setItem("onboarding_step2", JSON.stringify(data));
    navigate("/onboarding/roles");
  };

  return (
    <OnboardingLayout
      currentStep={2}
      title="Business or Organization"
      subtitle="Tell us about your professional context. Individual participants may skip the company fields."
      backPath="/onboarding/profile"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>

          {/* Account type toggle */}
          <FormField id="accountType" label="Account Type" required error={errors.accountType?.message}>
            <div style={styles.typeToggle}>
              {(["INDIVIDUAL", "ORGANIZATION"] as const).map(type => {
                const isComingSoon = type === "ORGANIZATION";
                return (
                  <label
                    key={type}
                    style={{ ...styles.typeOption, ...(isComingSoon ? { cursor: "not-allowed", opacity: 0.6 } : {}) }}
                    htmlFor={`accountType-${type}`}
                  >
                    <input
                      id={`accountType-${type}`}
                      type="radio"
                      value={type}
                      disabled={isComingSoon}
                      style={{ display: "none" }}
                      {...register("accountType")}
                    />
                    <div style={{
                      ...styles.typeCard,
                      ...(accountType === type ? styles.typeCardSelected : {}),
                      position: "relative",
                    }}>
                      {isComingSoon && (
                        <span style={styles.comingSoonBadge}>Coming Soon</span>
                      )}
                      <span style={styles.typeIcon}>{type === "INDIVIDUAL" ? "👤" : "🏢"}</span>
                      <span style={styles.typeLabel}>{type === "INDIVIDUAL" ? "Individual" : "Organization Representative"}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </FormField>

          <FormField id="serviceCountry" label="Service Country" required error={errors.serviceCountry?.message}
            hint="The primary country where you operate">
            <select id="serviceCountry" style={selectStyle} {...register("serviceCountry")}>
              <option value="">Select country...</option>
              {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </FormField>

          {/* Organization fields — only shown when ORGANIZATION selected */}
          {isOrg && (
            <>
              <div style={styles.sectionTitle}>Organization Details</div>

              <FieldRow>
                <FormField id="companyName" label="Company / Organization Name" required={isOrg} error={errors.companyName?.message}>
                  <input id="companyName" type="text" style={inputStyle} {...register("companyName")} />
                </FormField>
                <FormField id="businessRegNumber" label="Business Registration Number">
                  <input id="businessRegNumber" type="text" style={inputStyle} {...register("businessRegNumber")} />
                </FormField>
              </FieldRow>

              <FormField id="businessAddress" label="Business Address">
                <input id="businessAddress" type="text" style={inputStyle} placeholder="Street, City, Country" {...register("businessAddress")} />
              </FormField>

              <FieldRow>
                <FormField id="companyWebsite" label="Company Website">
                  <input id="companyWebsite" type="url" style={inputStyle} placeholder="https://" {...register("companyWebsite")} />
                </FormField>
                <FormField id="businessEmail" label="Business Email" error={errors.businessEmail?.message}>
                  <input id="businessEmail" type="email" style={inputStyle} {...register("businessEmail")} />
                </FormField>
              </FieldRow>

              <FormField id="businessDescription" label="Description of Business Activities">
                <textarea
                  id="businessDescription"
                  style={{ ...inputStyle, resize: "vertical", minHeight: 96, lineHeight: "var(--leading-relaxed)" }}
                  rows={4}
                  placeholder="Briefly describe your role in the gem, jewellery, or watch industry…"
                  {...register("businessDescription")}
                />
              </FormField>
            </>
          )}

          <div style={styles.actions}>
            <PrimaryButton type="submit">
              Save & Continue →
            </PrimaryButton>
          </div>

        </div>
      </form>
    </OnboardingLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  typeToggle: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "var(--space-3)",
    marginTop: "var(--space-1)",
  },
  typeOption: {
    cursor: "pointer",
  },
  typeCard: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "var(--space-2)",
    padding: "var(--space-5) var(--space-4)",
    border: "1.5px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    backgroundColor: "var(--color-surface)",
    transition: "border-color var(--transition-base)",
    textAlign: "center" as const,
  },
  typeCardSelected: {
    borderColor: "var(--color-text-primary)",
    boxShadow: "0 0 0 1px var(--color-text-primary)",
  },
  comingSoonBadge: {
    position: "absolute",
    top: "6px",
    right: "6px",
    backgroundColor: "#F3F4F6",
    color: "#6B7280",
    fontSize: "10px",
    fontWeight: 600,
    padding: "2px 6px",
    borderRadius: "4px",
    textTransform: "uppercase" as const,
    letterSpacing: "0.05em",
  },
  typeIcon: {
    fontSize: "1.5rem",
  },
  typeLabel: {
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-medium)" as any,
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-sans)",
  },
  sectionTitle: {
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-primary)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.06em",
    paddingTop: "var(--space-2)",
    paddingBottom: "var(--space-2)",
    borderBottom: "1px solid var(--color-border)",
    fontFamily: "var(--font-sans)",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    paddingTop: "var(--space-2)",
  },
};
