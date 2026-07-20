import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import OnboardingLayout from "./OnboardingLayout";
import { INDUSTRY_ROLES } from "../../components/RoleCard";
import { PrimaryButton, inputStyle, selectStyle, FormField } from "../../components/FormField";
import api from "../../api/client";

const DOC_TYPES = [
  { value: "NATIONAL_ID",            label: "National ID" },
  { value: "PASSPORT",               label: "Passport" },
  { value: "BUSINESS_REGISTRATION",  label: "Business Registration" },
  { value: "PROFESSIONAL_LICENSE",   label: "Professional License" },
  { value: "ROLE_EVIDENCE",          label: "Role Evidence" },
  { value: "ADDRESS_PROOF",          label: "Address Proof" },
  { value: "CERTIFICATION",          label: "Certification" },
  { value: "OTHER",                  label: "Other" },
];

const ROLE_EVIDENCE_HINTS: Record<string, string> = {
  MINER:      "Mining authorization, cooperative membership, or proof of mining activity",
  GEM_LAB:    "Laboratory registration, accreditation certificate, or professional qualifications",
  TRADER:     "Business registration or evidence of gemstone trading activity",
  JEWELLER:   "Business registration, workshop details, or professional portfolio",
  CUTTER:     "Workshop information, business registration, or cutting experience documents",
  RETAILER:   "Store or business registration certificate",
  TREATER:    "Treatment facility information and treatment process declaration",
  WATCHMAKER: "Business registration or evidence of watch manufacturing",
};

interface FileEntry {
  docType: string;
  file: File | null;
  uploading: boolean;
  uploaded: boolean;
  error: string;
}

export default function Step4Evidence() {
  const navigate = useNavigate();
  const selectedRoles: string[] = JSON.parse(localStorage.getItem("onboarding_step3_roles") || "[]");

  const initialEntries: Record<string, FileEntry> = {};
  selectedRoles.forEach(r => {
    initialEntries[r] = { docType: "ROLE_EVIDENCE", file: null, uploading: false, uploaded: false, error: "" };
  });

  const [entries, setEntries] = useState<Record<string, FileEntry>>(initialEntries);
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const setEntry = (role: string, patch: Partial<FileEntry>) => {
    setEntries(prev => ({ ...prev, [role]: { ...prev[role], ...patch } }));
  };

  const handleFileChange = (role: string, file: File | null) => {
    setEntry(role, { file, uploaded: false, error: "" });
  };

  const handleUpload = async (role: string) => {
    const entry = entries[role];
    if (!entry.file) {
      setEntry(role, { error: "Please select a file first." });
      return;
    }
    setEntry(role, { uploading: true, error: "" });
    try {
      const formData = new FormData();
      formData.append("file", entry.file);
      formData.append("documentType", entry.docType);
      formData.append("role", role);
      await api.post("/evidence", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setEntry(role, { uploading: false, uploaded: true });
      toast.success(`Document uploaded for ${role.replace(/_/g, " ")}`);
    } catch (e: any) {
      setEntry(role, { uploading: false, error: e?.response?.data?.message || "Upload failed. Try again." });
    }
  };

  const uploadedCount = Object.values(entries).filter(e => e.uploaded).length;
  const allUploaded = uploadedCount === selectedRoles.length;

  const onContinue = () => {
    if (!allUploaded) {
      toast.error(`Please upload at least one document per role (${uploadedCount}/${selectedRoles.length} done).`);
      return;
    }
    navigate("/onboarding/agreements");
  };

  if (selectedRoles.length === 0) {
    return (
      <OnboardingLayout currentStep={4} title="Supporting Documents" backPath="/onboarding/roles">
        <div style={styles.empty}>
          <p>No roles selected. Please <a href="/onboarding/roles" style={{ color: "var(--color-text-primary)" }}>go back and select your roles</a>.</p>
        </div>
      </OnboardingLayout>
    );
  }

  return (
    <OnboardingLayout
      currentStep={4}
      title="Supporting Documents"
      subtitle="Upload evidence for each selected role. Each role requires at least one document. Accepted formats: PDF, JPG, PNG (max 10 MB)."
      backPath="/onboarding/roles"
    >
      {selectedRoles.map(roleId => {
        const roleMeta = INDUSTRY_ROLES.find(r => r.id === roleId)!;
        const entry = entries[roleId];
        return (
          <div key={roleId} style={styles.roleSection}>
            {/* Role header */}
            <div style={styles.roleHeader}>
              <span style={styles.roleIcon}>{roleMeta.icon}</span>
              <div>
                <div style={styles.roleTitle}>{roleMeta.label}</div>
                <div style={styles.roleHint}>{ROLE_EVIDENCE_HINTS[roleId]}</div>
              </div>
              {entry.uploaded && (
                <span style={styles.uploadedBadge}>✓ Uploaded</span>
              )}
            </div>

            {/* Upload row */}
            <div style={styles.uploadRow}>
              {/* Document type */}
              <FormField id={`docType-${roleId}`} label="Document Type">
                <select
                  id={`docType-${roleId}`}
                  style={{ ...selectStyle, maxWidth: 220 }}
                  value={entry.docType}
                  onChange={e => setEntry(roleId, { docType: e.target.value })}
                >
                  {DOC_TYPES.map(d => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </FormField>

              {/* File picker */}
              <div style={{ flex: 1 }}>
                <FormField id={`file-${roleId}`} label="File" error={entry.error}>
                  <div style={styles.filePicker}>
                    <input
                      ref={el => { fileRefs.current[roleId] = el; }}
                      id={`file-${roleId}`}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      style={{ display: "none" }}
                      onChange={e => handleFileChange(roleId, e.target.files?.[0] ?? null)}
                    />
                    <button
                      type="button"
                      style={styles.fileBtn}
                      onClick={() => fileRefs.current[roleId]?.click()}
                    >
                      Choose file
                    </button>
                    <span style={styles.fileName}>
                      {entry.file ? entry.file.name : "No file chosen"}
                    </span>
                  </div>
                </FormField>
              </div>

              {/* Upload button */}
              <div style={styles.uploadBtnWrap}>
                <PrimaryButton
                  onClick={() => handleUpload(roleId)}
                  loading={entry.uploading}
                  disabled={entry.uploading || entry.uploaded}
                  style={{ whiteSpace: "nowrap" as const, marginTop: 22 }}
                >
                  {entry.uploaded ? "✓ Done" : "Upload"}
                </PrimaryButton>
              </div>
            </div>
          </div>
        );
      })}

      {/* Progress */}
      <div style={styles.progress}>
        <span style={styles.progressText}>{uploadedCount} of {selectedRoles.length} documents uploaded</span>
        <div style={styles.progressBar}>
          <div style={{ ...styles.progressFill, width: `${(uploadedCount / selectedRoles.length) * 100}%` }} />
        </div>
      </div>

      <div style={styles.actions}>
        <PrimaryButton onClick={onContinue}>
          Save & Continue →
        </PrimaryButton>
      </div>
    </OnboardingLayout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  empty: { padding: "var(--space-8)", textAlign: "center" as const, color: "var(--color-text-secondary)" },
  roleSection: {
    padding: "var(--space-6)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    backgroundColor: "var(--color-surface)",
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-4)",
  },
  roleHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: "var(--space-3)",
  },
  roleIcon: { fontSize: "1.25rem", flexShrink: 0, marginTop: 2 },
  roleTitle: {
    fontSize: "var(--text-base)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-sans)",
  },
  roleHint: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-secondary)",
    marginTop: "var(--space-1)",
    lineHeight: "var(--leading-relaxed)",
  },
  uploadedBadge: {
    marginLeft: "auto",
    fontSize: "var(--text-xs)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-success)",
    backgroundColor: "var(--color-success-bg)",
    padding: "var(--space-1) var(--space-3)",
    borderRadius: "var(--radius-full)",
    border: "1px solid var(--color-success)",
    flexShrink: 0,
  },
  uploadRow: {
    display: "flex",
    gap: "var(--space-3)",
    alignItems: "flex-end",
    flexWrap: "wrap" as const,
  },
  filePicker: {
    display: "flex",
    alignItems: "center",
    gap: "var(--space-2)",
    border: "1px solid var(--color-border-input)",
    borderRadius: "var(--radius-base)",
    overflow: "hidden",
  },
  fileBtn: {
    padding: "10px 14px",
    background: "var(--color-bg-alt)",
    border: "none",
    borderRight: "1px solid var(--color-border-input)",
    fontSize: "var(--text-sm)",
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-sans)",
    cursor: "pointer",
    whiteSpace: "nowrap" as const,
    fontWeight: "var(--weight-medium)" as any,
  },
  fileName: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    padding: "0 var(--space-3)",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
  },
  uploadBtnWrap: {
    flexShrink: 0,
  },
  progress: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-2)",
  },
  progressText: {
    fontSize: "var(--text-sm)",
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-sans)",
  },
  progressBar: {
    height: 4,
    backgroundColor: "var(--color-border)",
    borderRadius: "var(--radius-full)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "var(--color-text-primary)",
    borderRadius: "var(--radius-full)",
    transition: "width var(--transition-slow)",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    paddingTop: "var(--space-2)",
  },
};
