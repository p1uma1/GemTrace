import React from "react";
import toast from "react-hot-toast";

// ── Stat Card ──────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  color: string;
  colorHex: string;
  trend?: string;
}

export function StatCard({ label, value, icon, color, colorHex, trend }: StatCardProps) {
  const rgb = hexToRgb(colorHex);
  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #EBEBEB",
        borderRadius: 12,
        padding: "20px 22px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        position: "relative",
        overflow: "hidden",
        transition: "box-shadow 200ms ease",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: color,
          borderRadius: "12px 12px 0 0",
        }}
      />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: "#6B7280",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            fontFamily: "var(--font-sans)",
          }}
        >
          {label}
        </span>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: `rgba(${rgb}, 0.1)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 17,
          }}
        >
          {icon}
        </div>
      </div>
      <div
        style={{
          fontSize: 28,
          fontWeight: 700,
          color: "#111827",
          fontFamily: "var(--font-serif)",
          letterSpacing: "-0.02em",
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      {trend && (
        <div
          style={{
            fontSize: 12,
            color: "#9CA3AF",
            fontFamily: "var(--font-sans)",
          }}
        >
          {trend}
        </div>
      )}
    </div>
  );
}

// ── Primary Action Button ──────────────────────────────────────────────────
interface ActionButtonProps {
  label: string;
  icon?: string;
  color: string;
  onClick?: () => void;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  id?: string;
}

export function ActionButton({
  label,
  icon,
  color,
  onClick,
  disabled = false,
  size = "md",
  id,
}: ActionButtonProps) {
  const pad = size === "lg" ? "14px 28px" : size === "sm" ? "7px 14px" : "11px 22px";
  const fs = size === "lg" ? 15 : size === "sm" ? 12 : 13.5;

  return (
    <button
      id={id}
      onClick={disabled ? () => toast("Coming soon!", { icon: "🚧" }) : onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: pad,
        background: disabled ? "#E5E7EB" : color,
        border: "none",
        borderRadius: 8,
        color: disabled ? "#9CA3AF" : "#FFFFFF",
        fontSize: fs,
        fontWeight: 600,
        cursor: "pointer",
        fontFamily: "var(--font-sans)",
        transition: "opacity 150ms ease, transform 150ms ease",
        boxShadow: disabled ? "none" : `0 2px 8px rgba(0,0,0,0.2)`,
      }}
    >
      {icon && <span style={{ fontSize: fs + 2 }}>{icon}</span>}
      {label}
    </button>
  );
}

// ── Section Header ─────────────────────────────────────────────────────────
interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function SectionHeader({ title, subtitle, action }: SectionHeaderProps) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        marginBottom: 16,
      }}
    >
      <div>
        <h2
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: "#111827",
            fontFamily: "var(--font-sans)",
            margin: 0,
          }}
        >
          {title}
        </h2>
        {subtitle && (
          <p style={{ fontSize: 13, color: "#6B7280", margin: "3px 0 0", fontFamily: "var(--font-sans)" }}>
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

// ── Empty State ────────────────────────────────────────────────────────────
interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "48px 24px",
        background: "#FFFFFF",
        borderRadius: 12,
        border: "1px solid #EBEBEB",
      }}
    >
      <div style={{ fontSize: 40, marginBottom: 14 }}>{icon}</div>
      <h3
        style={{
          fontSize: 15,
          fontWeight: 600,
          color: "#374151",
          margin: "0 0 8px",
          fontFamily: "var(--font-sans)",
        }}
      >
        {title}
      </h3>
      <p
        style={{
          fontSize: 13,
          color: "#6B7280",
          margin: "0 0 20px",
          fontFamily: "var(--font-sans)",
          maxWidth: 320,
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        {description}
      </p>
      {action}
    </div>
  );
}

// ── Coming Soon Banner ─────────────────────────────────────────────────────
export function ComingSoonBadge() {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "3px 8px",
        background: "#FEF3C7",
        border: "1px solid #FDE68A",
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 600,
        color: "#92400E",
        fontFamily: "var(--font-sans)",
        letterSpacing: "0.04em",
      }}
    >
      🚧 Coming Soon
    </span>
  );
}

// ── Stone List Row ─────────────────────────────────────────────────────────
interface StoneRowProps {
  stone: {
    id?: string;
    gemType?: string;
    origin?: string;
    weight?: number;
    status?: string;
    certificationStatus?: string;
    createdAt?: string;
  };
  accentColor?: string;
  onClick?: () => void;
}

export function StoneRow({ stone, accentColor: _accentColor, onClick }: StoneRowProps) {
  const statusColors: Record<string, { bg: string; text: string }> = {
    PENDING:    { bg: "#FFFBEB", text: "#B45309" },
    CERTIFIED:  { bg: "#ECFDF5", text: "#065F46" },
    REGISTERED: { bg: "#EFF6FF", text: "#1E40AF" },
    REJECTED:   { bg: "#FEF2F2", text: "#991B1B" },
    ACTIVE:     { bg: "#F0FDF4", text: "#166534" },
  };
  const statusKey = (stone.status || stone.certificationStatus || "REGISTERED").toUpperCase();
  const sc = statusColors[statusKey] ?? { bg: "#F3F4F6", text: "#374151" };

  return (
    <div
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "13px 16px",
        background: "#FFFFFF",
        border: "1px solid #EBEBEB",
        borderRadius: 8,
        cursor: onClick ? "pointer" : "default",
        transition: "box-shadow 150ms ease",
        marginBottom: 6,
      }}
    >
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: 8,
          background: "#F8F8F6",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 20,
          flexShrink: 0,
        }}
      >
        💎
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: "#111827",
            fontFamily: "var(--font-sans)",
            marginBottom: 2,
          }}
        >
          {stone.gemType ?? "Gemstone"} — {stone.origin ?? "Unknown Origin"}
        </div>
        <div style={{ fontSize: 12, color: "#6B7280", fontFamily: "var(--font-sans)" }}>
          {stone.weight ? `${stone.weight} ct` : "—"} ·{" "}
          {stone.createdAt ? new Date(stone.createdAt).toLocaleDateString() : "—"}
        </div>
      </div>
      <span
        style={{
          padding: "4px 10px",
          background: sc.bg,
          color: sc.text,
          borderRadius: 20,
          fontSize: 11,
          fontWeight: 700,
          fontFamily: "var(--font-sans)",
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
        }}
      >
        {statusKey}
      </span>
    </div>
  );
}

// ── Supply Chain Timeline ──────────────────────────────────────────────────
interface TimelineStep {
  role: string;
  icon: string;
  label: string;
  active: boolean;
  color: string;
}

interface ProvenanceTimelineProps {
  currentRole: string;
}

const SUPPLY_CHAIN_STEPS: TimelineStep[] = [
  { role: "MINER",      icon: "⛏️",  label: "Mined",       active: false, color: "#B45309" },
  { role: "CUTTER",     icon: "✂️",  label: "Cut",          active: false, color: "#1D4ED8" },
  { role: "TREATER",    icon: "🧪",  label: "Treated",      active: false, color: "#6D28D9" },
  { role: "GEM_LAB",   icon: "🔬",  label: "Certified",    active: false, color: "#0891B2" },
  { role: "TRADER",    icon: "🤝",  label: "Traded",       active: false, color: "#7C3AED" },
  { role: "JEWELLER",  icon: "💍",  label: "Set",          active: false, color: "#BE185D" },
  { role: "RETAILER",  icon: "🏪",  label: "Retail",       active: false, color: "#059669" },
];

export function ProvenanceTimeline({ currentRole }: ProvenanceTimelineProps) {
  const currentIdx = SUPPLY_CHAIN_STEPS.findIndex((s) => s.role === currentRole);

  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #EBEBEB",
        borderRadius: 12,
        padding: "20px 24px",
      }}
    >
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: "#6B7280",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          fontFamily: "var(--font-sans)",
          marginBottom: 16,
        }}
      >
        Supply Chain Position
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 0, overflowX: "auto" }}>
        {SUPPLY_CHAIN_STEPS.map((step, idx) => {
          const isCurrent = step.role === currentRole;
          const isPast = idx < currentIdx;
          return (
            <React.Fragment key={step.role}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, minWidth: 60 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: "50%",
                    background: isCurrent ? step.color : isPast ? "#E5E7EB" : "#F3F4F6",
                    border: isCurrent ? `2px solid ${step.color}` : "2px solid #E5E7EB",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: isCurrent ? 18 : 14,
                    transition: "all 200ms ease",
                    boxShadow: isCurrent ? `0 0 0 4px rgba(${hexToRgb(step.color.slice(1))}, 0.15)` : "none",
                  }}
                >
                  {step.icon}
                </div>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: isCurrent ? 700 : 400,
                    color: isCurrent ? step.color : "#9CA3AF",
                    fontFamily: "var(--font-sans)",
                    textAlign: "center",
                    whiteSpace: "nowrap",
                  }}
                >
                  {step.label}
                </span>
              </div>
              {idx < SUPPLY_CHAIN_STEPS.length - 1 && (
                <div
                  style={{
                    flex: 1,
                    height: 2,
                    background: idx < currentIdx ? "#D1D5DB" : "#F3F4F6",
                    margin: "0 4px",
                    marginBottom: 22,
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

// ── Hero Banner ────────────────────────────────────────────────────────────
interface HeroBannerProps {
  gradient: string;
  icon: string;
  label: string;
  description: string;
  greeting: string;
  primaryAction: React.ReactNode;
}

export function HeroBanner({ gradient, icon, label, description, greeting, primaryAction }: HeroBannerProps) {
  return (
    <div
      style={{
        background: gradient,
        padding: "36px 40px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative orbs */}
      <div
        style={{
          position: "absolute",
          top: -40,
          right: -40,
          width: 200,
          height: 200,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.06)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -60,
          right: 100,
          width: 140,
          height: 140,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.04)",
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative", zIndex: 1 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 12,
          }}
        >
          <span style={{ fontSize: 28 }}>{icon}</span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "rgba(255,255,255,0.7)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              fontFamily: "var(--font-sans)",
            }}
          >
            {label}
          </span>
        </div>
        <h1
          style={{
            fontSize: 26,
            fontWeight: 700,
            color: "#FFFFFF",
            fontFamily: "var(--font-serif)",
            margin: "0 0 6px",
            letterSpacing: "-0.02em",
          }}
        >
          {greeting}
        </h1>
        <p
          style={{
            fontSize: 14,
            color: "rgba(255,255,255,0.72)",
            margin: "0 0 22px",
            fontFamily: "var(--font-sans)",
            maxWidth: 500,
          }}
        >
          {description}
        </p>
        {primaryAction}
      </div>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────
function hexToRgb(hex: string): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

export { hexToRgb };
