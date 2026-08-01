import React from "react";
import toast from "react-hot-toast";
import {
  Gem,
  Pickaxe,
  Scissors,
  FlaskConical,
  Microscope,
  Handshake,
  Sparkles,
  Store,
  Clock,
  LucideIcon,
} from "lucide-react";

/** Safe helper to render Lucide component, forwardRef object, or JSX element */
function renderLucideIcon(Icon: LucideIcon | React.ReactNode, size: number) {
  if (!Icon) return null;
  if (React.isValidElement(Icon)) return Icon;
  if (typeof Icon === "function" || (typeof Icon === "object" && Icon !== null && "render" in (Icon as any))) {
    const Component = Icon as React.ComponentType<{ size?: number }>;
    return <Component size={size} />;
  }
  return null;
}

// ── Stat Card ──────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon | React.ReactNode;
  color?: string;
  colorHex?: string;
  trend?: string;
}

export function StatCard({ label, value, icon: Icon, trend }: StatCardProps) {
  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #E4E4E7",
        borderRadius: 12,
        padding: "20px 22px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        position: "relative",
        overflow: "hidden",
        boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: "#18181B",
          borderRadius: "12px 12px 0 0",
        }}
      />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: "#71717A",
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
            background: "#F4F4F5",
            border: "1px solid #E4E4E7",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#18181B",
          }}
        >
          {renderLucideIcon(Icon, 16)}
        </div>
      </div>
      <div
        style={{
          fontSize: 28,
          fontWeight: 700,
          color: "#09090B",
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
            color: "#71717A",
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
  icon?: LucideIcon | React.ReactNode;
  color?: string;
  onClick?: () => void;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  id?: string;
}

export function ActionButton({
  label,
  icon: Icon,
  onClick,
  disabled = false,
  size = "md",
  id,
}: ActionButtonProps) {
  const pad = size === "lg" ? "14px 28px" : size === "sm" ? "7px 14px" : "11px 22px";
  const fs = size === "lg" ? 15 : size === "sm" ? 12 : 13.5;
  const iconSize = size === "lg" ? 18 : size === "sm" ? 13 : 15;

  return (
    <button
      id={id}
      onClick={disabled ? () => toast("Feature coming soon!", { icon: "🚧" }) : onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: pad,
        background: disabled ? "#E4E4E7" : "#18181B",
        border: "1px solid #18181B",
        borderRadius: 8,
        color: disabled ? "#A1A1AA" : "#FFFFFF",
        fontSize: fs,
        fontWeight: 600,
        cursor: disabled ? "not-allowed" : "pointer",
        fontFamily: "var(--font-sans)",
        transition: "all 150ms ease",
        boxShadow: disabled ? "none" : "0 2px 6px rgba(0,0,0,0.15)",
      }}
    >
      {Icon && (
        <span style={{ display: "inline-flex", alignItems: "center" }}>
          {renderLucideIcon(Icon, iconSize)}
        </span>
      )}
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
            color: "#09090B",
            fontFamily: "var(--font-sans)",
            margin: 0,
          }}
        >
          {title}
        </h2>
        {subtitle && (
          <p style={{ fontSize: 13, color: "#71717A", margin: "3px 0 0", fontFamily: "var(--font-sans)" }}>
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
  icon: LucideIcon | React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "48px 24px",
        background: "#FFFFFF",
        borderRadius: 12,
        border: "1px solid #E4E4E7",
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 12,
          background: "#F4F4F5",
          border: "1px solid #E4E4E7",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 16px",
          color: "#71717A",
        }}
      >
        {renderLucideIcon(Icon, 28)}
      </div>
      <h3
        style={{
          fontSize: 15,
          fontWeight: 600,
          color: "#18181B",
          margin: "0 0 8px",
          fontFamily: "var(--font-sans)",
        }}
      >
        {title}
      </h3>
      <p
        style={{
          fontSize: 13,
          color: "#71717A",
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

// ── Coming Soon Badge ─────────────────────────────────────────────────────
export function ComingSoonBadge() {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "3px 9px",
        background: "#F4F4F5",
        border: "1px solid #E4E4E7",
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 600,
        color: "#52525B",
        fontFamily: "var(--font-sans)",
        letterSpacing: "0.04em",
      }}
    >
      <Clock size={12} /> Coming Soon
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

export function StoneRow({ stone, onClick }: StoneRowProps) {
  const statusColors: Record<string, { bg: string; text: string; border: string }> = {
    PENDING:    { bg: "#F4F4F5", text: "#52525B", border: "#E4E4E7" },
    CERTIFIED:  { bg: "#18181B", text: "#FFFFFF", border: "#18181B" },
    REGISTERED: { bg: "#F4F4F5", text: "#18181B", border: "#D4D4D8" },
    REJECTED:   { bg: "#F4F4F5", text: "#71717A", border: "#E4E4E7" },
    ACTIVE:     { bg: "#18181B", text: "#FFFFFF", border: "#18181B" },
  };
  const statusKey = (stone.status || stone.certificationStatus || "REGISTERED").toUpperCase();
  const sc = statusColors[statusKey] ?? { bg: "#F4F4F5", text: "#27272A", border: "#E4E4E7" };

  return (
    <div
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "13px 16px",
        background: "#FFFFFF",
        border: "1px solid #E4E4E7",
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
          background: "#F4F4F5",
          border: "1px solid #E4E4E7",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#18181B",
          flexShrink: 0,
        }}
      >
        <Gem size={18} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: "#09090B",
            fontFamily: "var(--font-sans)",
            marginBottom: 2,
          }}
        >
          {stone.gemType ?? "Gemstone"} — {stone.origin ?? "Unknown Origin"}
        </div>
        <div style={{ fontSize: 12, color: "#71717A", fontFamily: "var(--font-sans)" }}>
          {stone.weight ? `${stone.weight} ct` : "—"} ·{" "}
          {stone.createdAt ? new Date(stone.createdAt).toLocaleDateString() : "—"}
        </div>
      </div>
      <span
        style={{
          padding: "4px 10px",
          background: sc.bg,
          color: sc.text,
          border: `1px solid ${sc.border}`,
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

// ── Supply Chain Timeline (Monochrome Lucide Icons) ─────────────────────────
interface TimelineStep {
  role: string;
  icon: LucideIcon;
  label: string;
}

interface ProvenanceTimelineProps {
  currentRole: string;
}

const SUPPLY_CHAIN_STEPS: TimelineStep[] = [
  { role: "MINER",      icon: Pickaxe,      label: "Mined" },
  { role: "CUTTER",     icon: Scissors,     label: "Cut" },
  { role: "TREATER",    icon: FlaskConical, label: "Treated" },
  { role: "GEM_LAB",   icon: Microscope,   label: "Certified" },
  { role: "TRADER",    icon: Handshake,    label: "Traded" },
  { role: "JEWELLER",  icon: Sparkles,     label: "Set" },
  { role: "RETAILER",  icon: Store,        label: "Retail" },
];

export function ProvenanceTimeline({ currentRole }: ProvenanceTimelineProps) {
  const currentIdx = SUPPLY_CHAIN_STEPS.findIndex((s) => s.role === currentRole);

  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #E4E4E7",
        borderRadius: 12,
        padding: "20px 24px",
      }}
    >
      <div
        style={{
          fontSize: 11,
          fontWeight: 700,
          color: "#71717A",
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
                    background: isCurrent ? "#18181B" : isPast ? "#27272A" : "#F4F4F5",
                    border: isCurrent ? "2px solid #09090B" : "2px solid #E4E4E7",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: isCurrent || isPast ? "#FFFFFF" : "#71717A",
                    transition: "all 200ms ease",
                    boxShadow: isCurrent ? "0 0 0 4px rgba(24, 24, 27, 0.15)" : "none",
                  }}
                >
                  {renderLucideIcon(step.icon, 16)}
                </div>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: isCurrent ? 700 : 500,
                    color: isCurrent ? "#09090B" : isPast ? "#27272A" : "#A1A1AA",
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
                    background: idx < currentIdx ? "#27272A" : "#E4E4E7",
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

// ── Hero Banner (Luxury Greyscale with Lucide Icon) ─────────────────────────
interface HeroBannerProps {
  gradient?: string;
  icon: LucideIcon | React.ReactNode;
  label: string;
  description: string;
  greeting: string;
  primaryAction: React.ReactNode;
}

export function HeroBanner({ icon: Icon, label, description, greeting, primaryAction }: HeroBannerProps) {
  return (
    <div
      style={{
        background: "linear-gradient(135deg, #09090B 0%, #18181B 50%, #27272A 100%)",
        padding: "36px 40px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -40,
          right: -40,
          width: 200,
          height: 200,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.04)",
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
          background: "rgba(255,255,255,0.02)",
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
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
            }}
          >
            {renderLucideIcon(Icon, 18)}
          </div>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "rgba(255,255,255,0.6)",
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
            color: "rgba(255,255,255,0.7)",
            margin: "0 0 22px",
            fontFamily: "var(--font-sans)",
            maxWidth: 500,
            lineHeight: 1.5,
          }}
        >
          {description}
        </p>
        {primaryAction}
      </div>
    </div>
  );
}
