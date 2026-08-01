import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gemstoneApi } from "../../api/endpoints";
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

const CFG = ROLE_CONFIGS.GEM_LAB;

const MOCK_QUEUE = [
  { id: "q1", gemType: "Ruby", origin: "Mogok, Myanmar", weight: 3.42, status: "PENDING", createdAt: "2026-07-28T10:00:00Z" },
  { id: "q2", gemType: "Sapphire", origin: "Kashmir, India", weight: 7.1, status: "PENDING", createdAt: "2026-07-29T09:00:00Z" },
  { id: "q3", gemType: "Emerald", origin: "Muzo, Colombia", weight: 5.8, status: "PENDING", createdAt: "2026-07-30T14:30:00Z" },
];

export default function GemLabDashboard() {
  const navigate = useNavigate();
  const { approvedRoles } = useApprovedRoles();
  const [stones, setStones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    gemstoneApi
      .getAll()
      .then((res) => setStones(res.data ?? []))
      .catch(() => setStones([]))
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    { label: "Awaiting Analysis", value: MOCK_QUEUE.length, icon: "⏳", trend: "Stones in queue" },
    { label: "Reports Issued", value: 18, icon: "📄", trend: "All time" },
    { label: "Certified This Month", value: 6, icon: "✅", trend: "July 2026" },
    { label: "Avg Turnaround", value: "3.2d", icon: "⚡", trend: "Days per stone" },
  ];

  return (
    <RoleDashboardLayout roleKey="GEM_LAB" approvedRoles={approvedRoles}>
      <HeroBanner
        gradient={CFG.gradient}
        icon={CFG.icon}
        label="Gem Lab Dashboard"
        greeting="Certification & Analysis Center"
        description="Perform scientific analysis on submitted stones, issue trusted lab reports, and certify gemstone origins using spectroscopic fingerprinting."
        primaryAction={
          <ActionButton
            id="issue-report-btn"
            label="Issue Lab Report"
            icon="📄"
            color="#FFFFFF"
            onClick={() => toast("Lab report issuance coming soon!", { icon: "🚧" })}
            size="lg"
          />
        }
      />

      <div style={{ padding: "32px 40px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 36 }}>
          {stats.map((s) => (
            <StatCard key={s.label} {...s} color={CFG.color} colorHex={CFG.colorHex} />
          ))}
        </div>

        <div style={{ marginBottom: 32 }}>
          <ProvenanceTimeline currentRole="GEM_LAB" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}>
          <div>
            <SectionHeader
              title="Certification Queue"
              subtitle="Stones awaiting lab analysis"
              action={<ComingSoonBadge />}
            />
            {MOCK_QUEUE.map((stone) => (
              <StoneRow
                key={stone.id}
                stone={stone}
                accentColor={CFG.color}
                onClick={() => toast("Lab analysis workflow coming soon!", { icon: "🔬" })}
              />
            ))}

            <div style={{ marginTop: 24 }}>
              <SectionHeader title="All Registered Stones" subtitle="Stones available for analysis" />
              {loading ? (
                <p style={{ color: "#9CA3AF", fontFamily: "var(--font-sans)", fontSize: 14 }}>Loading...</p>
              ) : (
                stones.slice(0, 5).map((stone) => (
                  <StoneRow key={stone.id} stone={stone} accentColor={CFG.color} onClick={() => navigate(`/stones/${stone.id}`)} />
                ))
              )}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ background: "#FFFFFF", border: "1px solid #EBEBEB", borderRadius: 12, padding: "20px" }}>
              <SectionHeader title="Analysis Tools" />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <ActionButton label="Spectroscopic Analysis" icon="🔭" color={CFG.color} onClick={() => toast("Coming soon!", { icon: "🚧" })} />
                <ActionButton label="Upload Lab Report" icon="📤" color="#374151" onClick={() => toast("Coming soon!", { icon: "🚧" })} />
                <ActionButton label="View All Stones" icon="💎" color="#6B7280" onClick={() => navigate("/stones")} />
              </div>
            </div>

            <div style={{ background: CFG.colorLight, border: `1px solid ${CFG.colorBorder}`, borderRadius: 12, padding: "20px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: CFG.color, textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "var(--font-sans)", marginBottom: 10 }}>
                Your Role
              </div>
              <p style={{ fontSize: 13, color: "#374151", fontFamily: "var(--font-sans)", lineHeight: 1.6, margin: 0 }}>
                As a <strong>Gem Lab</strong>, you provide the trusted third-party verification that gives buyers confidence. Your lab reports are cryptographically linked to each stone's permanent blockchain record.
              </p>
            </div>
          </div>
        </div>
      </div>
    </RoleDashboardLayout>
  );
}
