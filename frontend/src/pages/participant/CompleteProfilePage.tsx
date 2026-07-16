import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { participantApi } from "../../api/endpoints";
import toast from "react-hot-toast";

const schema = z.object({
  firstName: z.string().min(1, "Required"),
  lastName: z.string().min(1, "Required"),
  email: z.string().email("Valid email required"),
  phone: z.string().optional(),
  country: z.string().min(1, "Required"),
  accountType: z.enum(["INDIVIDUAL", "ORGANIZATION"]),
  requestedRole: z.enum([
    "MINER","TRADER","TRANSPORTER","CUTTER","LAB","AUDITOR","MANUFACTURER","RETAILER",
  ]),
});

type FormData = z.infer<typeof schema>;

export default function CompleteProfilePage() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await participantApi.registerProfile(data);
      toast.success("Profile created! Submitting for review...");
      await participantApi.submitForReview();
      navigate("/application-status");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Complete Your Profile</h1>
        <p style={styles.sub}>Fill in your details to apply for platform access.</p>
        <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
          <div style={styles.row}>
            <Field label="First Name" error={errors.firstName?.message}>
              <input id="firstName" style={styles.input} {...register("firstName")} />
            </Field>
            <Field label="Last Name" error={errors.lastName?.message}>
              <input id="lastName" style={styles.input} {...register("lastName")} />
            </Field>
          </div>
          <Field label="Email" error={errors.email?.message}>
            <input id="email" type="email" style={styles.input} {...register("email")} />
          </Field>
          <div style={styles.row}>
            <Field label="Phone (optional)" error={errors.phone?.message}>
              <input id="phone" style={styles.input} {...register("phone")} />
            </Field>
            <Field label="Country" error={errors.country?.message}>
              <input id="country" style={styles.input} {...register("country")} />
            </Field>
          </div>
          <Field label="Account Type" error={errors.accountType?.message}>
            <select id="accountType" style={styles.input} {...register("accountType")}>
              <option value="">Select...</option>
              <option value="INDIVIDUAL">Individual</option>
              <option value="ORGANIZATION">Organization</option>
            </select>
          </Field>
          <Field label="Requested Industry Role" error={errors.requestedRole?.message}>
            <select id="requestedRole" style={styles.input} {...register("requestedRole")}>
              <option value="">Select...</option>
              {["MINER","TRADER","TRANSPORTER","CUTTER","LAB","AUDITOR","MANUFACTURER","RETAILER"].map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </Field>
          <button id="submit-profile" type="submit" style={styles.btn} disabled={loading}>
            {loading ? "Submitting..." : "Submit Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      <label style={{ color: "#94a3b8", fontSize: 13, marginBottom: 6 }}>{label}</label>
      {children}
      {error && <span style={{ color: "#f87171", fontSize: 12, marginTop: 4 }}>{error}</span>}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    background: "rgba(255,255,255,0.05)",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 16,
    padding: "40px 48px",
    width: "100%",
    maxWidth: 640,
  },
  title: { color: "#e2e8f0", fontSize: 26, marginBottom: 8 },
  sub: { color: "#64748b", marginBottom: 32 },
  form: { display: "flex", flexDirection: "column", gap: 20 },
  row: { display: "flex", gap: 16 },
  input: {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.15)",
    borderRadius: 8,
    padding: "10px 14px",
    color: "#e2e8f0",
    fontSize: 14,
    width: "100%",
    boxSizing: "border-box",
  },
  btn: {
    background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "14px",
    fontSize: 16,
    fontWeight: 600,
    cursor: "pointer",
    marginTop: 8,
  },
};
