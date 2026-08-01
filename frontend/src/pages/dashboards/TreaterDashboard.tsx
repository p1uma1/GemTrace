import { useNavigate } from "react-router-dom";

import { useApprovedRoles } from "./useApprovedRoles";
import { ROLE_CONFIGS } from "./roleConfig";
import RoleDashboardLayout from "./RoleDashboardLayout";
import {
  StatCard,
  ActionButton,
  SectionHeader,
  StoneRow,
  ProvenanceTimeline,
  HeroBanner,
  ComingSoonBadge,
} from "./DashboardComponents";
import toast from "react-hot-toast";

const CFG = ROLE_CONFIGS.TREATER;

const TREATMENT_TYPES = [
  { id: "heat", label: "Heat Treatment", icon: "🔥", count: 8 },
  { id: "oiling", label: "Cedar Oil", icon: "💧", count: 5 },
  { id: "irradiation", label: "Irradiation", icon: "☢️", count: 2 },
  { id: "coating", label: "Surface Coating", icon: "🎨", count: 1 },
];

const MOCK_QUEUE = [
  { id: "t1", gemType: "Ruby", origin: "Mozambique", weight: 5.6, status: "PENDING", createdAt: "2026-07-28T09:00:00Z" },
  { id: "t2", gemType: "Corundum", origin: "Sri Lanka", weight: 9.2, status: "PENDING", createdAt: "2026-07-30T11:00:00Z" },
];

export default function TreaterDashboard() {
  const navigate = useNavigate();
  const { approvedRoles } = useApprovedRoles();

  const stats = [
    { label: "Stones Treated", value: 16, icon: "🧪", trend: "All time" },
    { label: "In Queue", value: MOCK_QUEUE.length, icon: "📋", trend: "Awaiting treatment" },
    { label: "Declarations Filed", value: 16, icon: "📄", trend: "Blockchain records" },
    { label: "This Month", value: 4, icon: "📅", trend: "July 2026" },
  ];

  return (
    <RoleDashboardLayout roleKey="TREATER" approvedRoles={approvedRoles}>
      <HeroBanner
        gradient={CFG.gradient}
        icon={CFG.icon}
        label="Treater Dashboard"
        greeting="Treatment Declaration Center"
        description="Declare heat treatments, oiling, irradiation, and other enhancements. Transparent treatment disclosure is essential for gem market integrity."
        primaryAction={
          <ActionButton
            id="declare-treatment-btn"
            label="Declare Treatment"
            icon="🧪"
            color="#FFFFFF"
            onClick={() => toast("Treatment declaration coming soon!", { icon: "🚧" })}
            size="lg"
          />
        }
      />

      <div style={{ padding: "32px 40px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 16,
            marginBottom: 36,
          }}
        >
          {stats.map((s) => (
            <StatCard key={s.label} {...s} color={CFG.color} colorHex={CFG.colorHex} />
          ))}
        </div>

        <div style={{ marginBottom: 32 }}>
          <ProvenanceTimeline currentRole="TREATER" />
        </div>

        {/* Treatment type breakdown */}
        <div style={{ marginBottom: 32 }}>
          <SectionHeader title="Treatment Types Applied" subtitle="Historical breakdown by enhancement category" />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
              gap: 12,
            }}
          >
            {TREATMENT_TYPES.map((t) => (
              <div
                key={t.id}
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #EBEBEB",
                  borderRadius: 10,
                  padding: "16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 24 }}>{t.icon}</span>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#374151",
                    fontFamily: "var(--font-sans)",
                  }}
                >
                  {t.label}
                </div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 700,
                    color: CFG.color,
                    fontFamily: "var(--font-serif)",
                  }}
                >
                  {t.count}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}
        >
          <div>
            <SectionHeader
              title="Treatment Queue"
              subtitle="Stones requiring treatment declaration"
              action={<ComingSoonBadge />}
            />
            {MOCK_QUEUE.map((stone) => (
              <StoneRow
                key={stone.id}
                stone={stone}
                accentColor={CFG.color}
                onClick={() => toast("Treatment declaration coming soon!", { icon: "🧪" })}
              />
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{ background: "#FFFFFF", border: "1px solid #EBEBEB", borderRadius: 12, padding: "20px" }}
            >
              <SectionHeader title="Quick Actions" />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <ActionButton
                  label="Declare Treatment"
                  icon="🧪"
                  color={CFG.color}
                  onClick={() => toast("Coming soon!", { icon: "🚧" })}
                />
                <ActionButton
                  label="View My Stones"
                  icon="💎"
                  color="#374151"
                  onClick={() => navigate("/stones")}
                />
              </div>
            </div>
            <div
              style={{
                background: CFG.colorLight,
                border: `1px solid ${CFG.colorBorder}`,
                borderRadius: 12,
                padding: "20px",
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: CFG.color,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  fontFamily: "var(--font-sans)",
                  marginBottom: 10,
                }}
              >
                Your Role
              </div>
              <p
                style={{
                  fontSize: 13,
                  color: "#374151",
                  fontFamily: "var(--font-sans)",
                  lineHeight: 1.6,
                  margin: 0,
                }}
              >
                As a <strong>Treater</strong>, you must declare all
                enhancements. Transparent treatment disclosure protects buyers
                and upholds market integrity — recorded permanently on the
                blockchain.
              </p>
            </div>
          </div>
        </div>
      </div>
    </RoleDashboardLayout>
  );
}
