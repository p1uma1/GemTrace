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
import {
  Scissors,
  ClipboardList,
  Zap,
  Calendar,
} from "lucide-react";
import toast from "react-hot-toast";

const CFG = ROLE_CONFIGS.CUTTER;

const MOCK_EVENTS = [
  {
    id: "e1",
    gemType: "Sapphire",
    origin: "Sri Lanka",
    weight: 8.4,
    status: "PENDING",
    createdAt: "2026-07-25T09:00:00Z",
    note: "Oval brilliant cut requested",
  },
  {
    id: "e2",
    gemType: "Ruby",
    origin: "Mozambique",
    weight: 12.1,
    status: "PENDING",
    createdAt: "2026-07-30T11:00:00Z",
    note: "Cushion cut — client spec",
  },
];

const MOCK_COMPLETED = [
  { id: "c1", gemType: "Emerald", origin: "Colombia", weight: 4.2, status: "CERTIFIED", createdAt: "2026-07-10T09:00:00Z" },
  { id: "c2", gemType: "Alexandrite", origin: "Russia", weight: 2.8, status: "CERTIFIED", createdAt: "2026-07-18T14:00:00Z" },
];

export default function CutterDashboard() {
  const { approvedRoles } = useApprovedRoles();

  const stats = [
    { label: "Stones Processed", value: 14, icon: Scissors, trend: "All time" },
    { label: "In Queue", value: MOCK_EVENTS.length, icon: ClipboardList, trend: "Pending processing" },
    { label: "Splits Performed", value: 3, icon: Zap, trend: "Parent stones split" },
    { label: "This Month", value: 5, icon: Calendar, trend: "July 2026" },
  ];

  return (
    <RoleDashboardLayout roleKey="CUTTER" approvedRoles={approvedRoles}>
      <HeroBanner
        gradient={CFG.gradient}
        icon={CFG.icon}
        label="Cutter Dashboard"
        greeting="Cutting & Processing Lab"
        description="Record cutting and polishing events, document new weights and dimensions, and split parent stones while maintaining full traceability."
        primaryAction={
          <ActionButton
            id="record-cut-btn"
            label="Record Cutting Event"
            icon={Scissors}
            onClick={() => toast("Cutting event recording coming soon!", { icon: "🚧" })}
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
            <StatCard key={s.label} {...s} />
          ))}
        </div>

        <div style={{ marginBottom: 32 }}>
          <ProvenanceTimeline currentRole="CUTTER" />
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}
        >
          <div>
            <SectionHeader
              title="Processing Queue"
              subtitle="Rough stones awaiting cutting"
              action={<ComingSoonBadge />}
            />
            {MOCK_EVENTS.map((stone) => (
              <div
                key={stone.id}
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #E4E4E7",
                  borderRadius: 8,
                  padding: "14px 16px",
                  marginBottom: 6,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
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
                    }}
                  >
                    <Scissors size={18} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#09090B", fontFamily: "var(--font-sans)" }}>
                      {stone.gemType} — {stone.origin}
                    </div>
                    <div style={{ fontSize: 12, color: "#71717A", fontFamily: "var(--font-sans)" }}>
                      {stone.weight} ct rough · {new Date(stone.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <span
                    style={{
                      padding: "4px 10px",
                      background: "#F4F4F5",
                      color: "#52525B",
                      border: "1px solid #E4E4E7",
                      borderRadius: 20,
                      fontSize: 11,
                      fontWeight: 700,
                      fontFamily: "var(--font-sans)",
                    }}
                  >
                    PENDING
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "#71717A",
                    fontFamily: "var(--font-sans)",
                    paddingLeft: 50,
                    fontStyle: "italic",
                  }}
                >
                  Note: {stone.note}
                </div>
              </div>
            ))}

            <div style={{ marginTop: 24 }}>
              <SectionHeader title="Recently Completed" subtitle="Processed stones" />
              {MOCK_COMPLETED.map((stone) => (
                <StoneRow
                  key={stone.id}
                  stone={stone}
                  onClick={() => toast("Cutting event detail coming soon!", { icon: "✂️" })}
                />
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                background: "#FFFFFF",
                border: "1px solid #E4E4E7",
                borderRadius: 12,
                padding: "20px",
              }}
            >
              <SectionHeader title="Quick Actions" />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <ActionButton
                  label="Record Cut Event"
                  icon={Scissors}
                  onClick={() => toast("Coming soon!", { icon: "🚧" })}
                />
                <ActionButton
                  label="Split Stone"
                  icon={Zap}
                  onClick={() => toast("Coming soon!", { icon: "🚧" })}
                />
              </div>
            </div>
            <div
              style={{
                background: "#F4F4F5",
                border: "1px solid #E4E4E7",
                borderRadius: 12,
                padding: "20px",
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#18181B",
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
                As a <strong>Cutter</strong>, you transform rough stones into
                faceted gems. Each cutting event records the new dimensions,
                weight loss, and cut style — maintaining full traceability.
              </p>
            </div>
          </div>
        </div>
      </div>
    </RoleDashboardLayout>
  );
}
