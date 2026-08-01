import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { useAuth } from "../../auth/AuthContext";
import OnboardingLayout from "./OnboardingLayout";
import { FormField, FieldRow, inputStyle, selectStyle, PrimaryButton } from "../../components/FormField";

const schema = z.object({
  firstName:       z.string().min(1, "First name is required"),
  lastName:        z.string().min(1, "Last name is required"),
  phone:           z.string().min(5, "Phone number is required"),
  dateOfBirth:     z.string().min(1, "Date of birth is required"),
  residenceCountry:z.string().min(1, "Residence country is required"),
  placeOfBirth:    z.string().min(1, "Place of birth is required"),
  gender:          z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const COUNTRIES = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Argentina","Armenia","Australia","Austria",
  "Azerbaijan","Bahrain","Bangladesh","Belgium","Bolivia","Bosnia and Herzegovina","Botswana","Brazil",
  "Bulgaria","Cambodia","Cameroon","Canada","Chile","China","Colombia","Congo","Costa Rica","Croatia",
  "Cuba","Cyprus","Czech Republic","Denmark","Ecuador","Egypt","Estonia","Ethiopia","Finland","France",
  "Georgia","Germany","Ghana","Greece","Guatemala","Honduras","Hungary","India","Indonesia","Iran",
  "Iraq","Ireland","Israel","Italy","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Kuwait","Kyrgyzstan",
  "Laos","Latvia","Lebanon","Libya","Lithuania","Luxembourg","Madagascar","Malaysia","Mali","Malta",
  "Mexico","Moldova","Mongolia","Morocco","Mozambique","Myanmar","Namibia","Nepal","Netherlands",
  "New Zealand","Nicaragua","Nigeria","North Korea","Norway","Oman","Pakistan","Panama","Paraguay",
  "Peru","Philippines","Poland","Portugal","Qatar","Romania","Russia","Rwanda","Saudi Arabia","Senegal",
  "Serbia","Singapore","Slovakia","Slovenia","Somalia","South Africa","South Korea","South Sudan",
  "Spain","Sri Lanka","Sudan","Sweden","Switzerland","Syria","Taiwan","Tajikistan","Tanzania","Thailand",
  "Tunisia","Turkey","Turkmenistan","Uganda","Ukraine","United Arab Emirates","United Kingdom",
  "United States","Uruguay","Uzbekistan","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe",
];

export default function Step1PersonalDetails() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  // Pre-populate from localStorage draft or Keycloak token
  const draft = JSON.parse(localStorage.getItem("onboarding_step1") || "{}");

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName:  user?.lastName || "",
      ...draft,
    },
  });

  const onSubmit = (data: FormData) => {
    setLoading(true);
    try {
      localStorage.setItem("onboarding_step1", JSON.stringify({ ...data, email: user?.email }));
      navigate("/onboarding/organization");
    } catch {
      toast.error("Failed to save. Please try again.");
      setLoading(false);
    }
  };

  return (
    <OnboardingLayout
      currentStep={1}
      title="Personal Details"
      subtitle="Please provide your personal information. This will be used for identity verification."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>

          <FieldRow>
            <FormField id="firstName" label="First Name" required error={errors.firstName?.message}>
              <input id="firstName" type="text" style={inputStyle} {...register("firstName")} />
            </FormField>
            <FormField id="lastName" label="Last Name" required error={errors.lastName?.message}>
              <input id="lastName" type="text" style={inputStyle} {...register("lastName")} />
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="phone" label="Phone Number" required error={errors.phone?.message}>
              <input id="phone" type="tel" style={inputStyle} placeholder="+1 555 000 0000" {...register("phone")} />
            </FormField>
            <FormField id="dateOfBirth" label="Date of Birth" required error={errors.dateOfBirth?.message}
              hint="Format: DD/MM/YYYY">
              <input id="dateOfBirth" type="text" style={inputStyle} placeholder="01/01/1990" {...register("dateOfBirth")} />
            </FormField>
          </FieldRow>

          <FieldRow>
            <FormField id="residenceCountry" label="Residence Country" required error={errors.residenceCountry?.message}>
              <select id="residenceCountry" style={selectStyle} {...register("residenceCountry")}>
                <option value="">Select country...</option>
                {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField id="placeOfBirth" label="Place of Birth" required error={errors.placeOfBirth?.message}>
              <input id="placeOfBirth" type="text" style={inputStyle} {...register("placeOfBirth")} />
            </FormField>
          </FieldRow>

          <FormField id="gender" label="Gender" hint="Optional">
            <select id="gender" style={selectStyle} {...register("gender")}>
              <option value="">Prefer not to say</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="NON_BINARY">Non-binary</option>
              <option value="OTHER">Other</option>
            </select>
          </FormField>

          <div style={styles.required}>
            <span style={styles.requiredText}>* Required field</span>
          </div>

          <div style={styles.actions}>
            <PrimaryButton type="submit" loading={loading}>
              Save & Continue →
            </PrimaryButton>
          </div>

        </div>
      </form>
    </OnboardingLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  required: {
    borderTop: "1px solid var(--color-border)",
    paddingTop: "var(--space-4)",
  },
  requiredText: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-tertiary)",
    fontFamily: "var(--font-sans)",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    paddingTop: "var(--space-2)",
  },
};
