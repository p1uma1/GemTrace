import React from "react";

export interface RoleOption {
  id: string;
  label: string;
  description: string;
  icon: string; // emoji or SVG string
}

export const INDUSTRY_ROLES: RoleOption[] = [
  { id: "MINER",      label: "Miner",      icon: "⛏",  description: "Register newly mined rough gemstones and create origin records." },
  { id: "GEM_LAB",    label: "Gem Lab",    icon: "🔬",  description: "Examine gemstones, upload lab reports and certify characteristics." },
  { id: "TRADER",     label: "Trader",     icon: "🤝",  description: "Buy, sell, and transfer gemstones between industry participants." },
  { id: "JEWELLER",   label: "Jeweller",   icon: "💍",  description: "Create jewellery items and link gemstones as components." },
  { id: "CUTTER",     label: "Cutter",     icon: "✂",   description: "Record cutting and polishing events and split parent stones." },
  { id: "RETAILER",   label: "Retailer",   icon: "🏪",  description: "Present finished pieces and generate consumer QR codes." },
  { id: "TREATER",    label: "Treater",    icon: "🧪",  description: "Declare heat, oil, irradiation and other gemstone treatments." },
  { id: "WATCHMAKER", label: "Watchmaker", icon: "⌚",  description: "Assemble watches and link gemstone and component records." },
];

interface RoleCardProps {
  role: RoleOption;
  selected: boolean;
  onToggle: (id: string) => void;
}

export function RoleCard({ role, selected, onToggle }: RoleCardProps) {
  return (
    <button
      type="button"
      id={`role-${role.id}`}
      onClick={() => onToggle(role.id)}
      aria-pressed={selected}
      style={{
        ...styles.card,
        ...(selected ? styles.cardSelected : {}),
      }}
    >
      {/* Check mark */}
      <div style={{ ...styles.check, ...(selected ? styles.checkSelected : {}) }}>
        {selected && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M2 5L4 7.5L8 2.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>

      {/* Icon */}
      <span style={styles.icon} aria-hidden="true">{role.icon}</span>

      {/* Text */}
      <div style={styles.text}>
        <span style={styles.label}>{role.label}</span>
        <span style={styles.desc}>{role.description}</span>
      </div>
    </button>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "var(--space-3)",
    padding: "var(--space-5)",
    backgroundColor: "var(--color-surface)",
    border: "1.5px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    cursor: "pointer",
    textAlign: "left" as const,
    transition: "border-color var(--transition-base), box-shadow var(--transition-base)",
    fontFamily: "var(--font-sans)",
    width: "100%",
  },
  cardSelected: {
    borderColor: "var(--color-text-primary)",
    boxShadow: "0 0 0 1px var(--color-text-primary)",
  },
  check: {
    position: "absolute",
    top: "var(--space-3)",
    right: "var(--space-3)",
    width: 20,
    height: 20,
    borderRadius: "50%",
    border: "1.5px solid var(--color-border-input)",
    backgroundColor: "var(--color-surface)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all var(--transition-fast)",
  },
  checkSelected: {
    backgroundColor: "var(--color-text-primary)",
    border: "1.5px solid var(--color-text-primary)",
  },
  icon: {
    fontSize: "1.5rem",
    lineHeight: 1,
  },
  text: {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-1)",
  },
  label: {
    fontSize: "var(--text-sm)",
    fontWeight: "var(--weight-semibold)" as any,
    color: "var(--color-text-primary)",
  },
  desc: {
    fontSize: "var(--text-xs)",
    color: "var(--color-text-secondary)",
    lineHeight: "var(--leading-relaxed)",
  },
};
