import React from "react";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

/** Reusable label + field + error wrapper in Provenance Proof style */
export function FormField({ id, label, required, error, hint, children }: FormFieldProps) {
  return (
    <div style={styles.wrapper}>
      <label htmlFor={id} style={styles.label}>
        {label}
        {required && <span style={styles.required} aria-hidden>*</span>}
      </label>
      {hint && <span style={styles.hint}>{hint}</span>}
      {children}
      {error && (
        <span role="alert" style={styles.error}>
          {error}
        </span>
      )}
    </div>
  );
}

/** Standard text / email / tel / date input styled PP */
export const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  fontSize: "var(--text-sm)",
  fontFamily: "var(--font-sans)",
  color: "var(--color-text-primary)",
  backgroundColor: "var(--color-surface)",
  border: "1px solid var(--color-border-input)",
  borderRadius: "var(--radius-base)",
  outline: "none",
  transition: "border-color var(--transition-fast)",
  boxSizing: "border-box" as const,
};

/** Select dropdown styled PP */
export const selectStyle: React.CSSProperties = {
  ...inputStyle,
  appearance: "none" as const,
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M2.56 5.94a.67.67 0 0 1 .94 0L8 10.44l4.5-4.5a.67.67 0 0 1 .94.94l-5 5a.67.67 0 0 1-.94 0l-5-5a.67.67 0 0 1 0-.94z' fill='%23666'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 12px center",
  paddingRight: 36,
  cursor: "pointer",
};

/** Two-column row for paired fields */
export function FieldRow({ children }: { children: React.ReactNode }) {
  return (
    <div style={styles.row}>
      {children}
    </div>
  );
}

/** Primary CTA button */
export function PrimaryButton({
  children,
  onClick,
  type = "button",
  disabled,
  loading,
  style,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  loading?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        ...styles.btnPrimary,
        ...(disabled || loading ? styles.btnDisabled : {}),
        ...style,
      }}
    >
      {loading ? (
        <span style={styles.spinner} />
      ) : null}
      {children}
    </button>
  );
}

/** Secondary / outline button */
export function SecondaryButton({
  children,
  onClick,
  type = "button",
  disabled,
  style,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{ ...styles.btnSecondary, ...style }}
    >
      {children}
    </button>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-1)",
  },
  label: {
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-medium)" as any,
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-sans)",
    display: "flex",
    gap: "var(--space-1)",
  },
  required: {
    color: "var(--color-error)",
  },
  hint: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-secondary)",
    marginTop: -2,
  },
  error: {
    fontSize: "var(--text-xs)",
    color: "var(--color-error)",
    marginTop: "var(--space-1)",
  },
  row: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "var(--space-4)",
  },
  btnPrimary: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "var(--space-2)",
    backgroundColor: "var(--color-accent)",
    color: "var(--color-text-inverse)",
    border: "none",
    borderRadius: "var(--radius-base)",
    padding: "12px var(--space-8)",
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-medium)" as any,
    fontFamily: "var(--font-sans)",
    cursor: "pointer",
    transition: "background-color var(--transition-fast)",
    letterSpacing: "0.01em",
  },
  btnSecondary: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "var(--space-2)",
    backgroundColor: "transparent",
    color: "var(--color-text-primary)",
    border: "1px solid var(--color-border-input)",
    borderRadius: "var(--radius-base)",
    padding: "12px var(--space-8)",
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-medium)" as any,
    fontFamily: "var(--font-sans)",
    cursor: "pointer",
    transition: "border-color var(--transition-fast)",
  },
  btnDisabled: {
    opacity: 0.5,
    cursor: "not-allowed",
  },
  spinner: {
    width: 14,
    height: 14,
    border: "2px solid rgba(255,255,255,0.3)",
    borderTopColor: "white",
    borderRadius: "50%",
    animation: "spin 0.6s linear infinite",
    display: "inline-block",
  },
};
