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
  EmptyState,
  HeroBanner,
  ComingSoonBadge,
} from "./DashboardComponents";
import {
  Watch,
  Wrench,
  Cog,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";

const CFG = ROLE_CONFIGS.WATCHMAKER;

const MOCK_WATCHES = [
  { id: "w1", name: "Sapphire Bezel Chronograph", components: 3, status: "COMPLETE", createdAt: "2026-07-10" },
  { id: "w2", name: "Diamond Paved Dress Watch", components: 5, status: "ASSEMBLY", createdAt: "2026-07-28" },
];

export default function WatchmakerDashboard() {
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
    { label: "Watches Assembled", value: MOCK_WATCHES.length, icon: Watch, trend: "All time" },
    { label: "Components Linked", value: stones.length + 8, icon: Wrench, trend: "Gems & parts" },
    { label: "In Assembly", value: MOCK_WATCHES.filter((w) => w.status === "ASSEMBLY").length, icon: Cog, trend: "In progress" },
    { label: "Complete", value: MOCK_WATCHES.filter((w) => w.status === "COMPLETE").length, icon: CheckCircle2, trend: "Finished" },
  ];

  return (
    <RoleDashboardLayout roleKey="WATCHMAKER" approvedRoles={approvedRoles}>
      <HeroBanner
        gradient={CFG.gradient}
        icon={CFG.icon}
        label="Watchmaker Dashboard"
        greeting="Watch Assembly Studio"
        description="Assemble timepieces with precision, link certified gemstone components, and create a complete provenance record for each finished watch."
        primaryAction={
          <ActionButton
            id="assemble-watch-btn"
            label="Assemble Watch"
            icon={Watch}
            onClick={() => toast("Watch assembly coming soon!", { icon: "🚧" })}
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

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}
        >
          <div>
            <SectionHeader
              title="Assembled Watches"
              subtitle={`${MOCK_WATCHES.length} timepiece${MOCK_WATCHES.length !== 1 ? "s" : ""}`}
              action={<ComingSoonBadge />}
            />
            {MOCK_WATCHES.map((watch) => (
              <div
                key={watch.id}
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #E4E4E7",
                  borderRadius: 8,
                  padding: "14px 16px",
                  marginBottom: 6,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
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
                  }}
                >
                  <Watch size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#09090B", fontFamily: "var(--font-sans)" }}>
                    {watch.name}
                  </div>
                  <div style={{ fontSize: 12, color: "#71717A", fontFamily: "var(--font-sans)" }}>
                    {watch.components} components linked · {watch.createdAt}
                  </div>
                </div>
                <span
                  style={{
                    padding: "4px 10px",
                    background: watch.status === "COMPLETE" ? "#18181B" : "#F4F4F5",
                    color: watch.status === "COMPLETE" ? "#FFFFFF" : "#52525B",
                    border: "1px solid #E4E4E7",
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 700,
                    fontFamily: "var(--font-sans)",
                  }}
                >
                  {watch.status}
                </span>
              </div>
            ))}

            <div style={{ marginTop: 24 }}>
              <SectionHeader
                title="Component Library"
                subtitle="Certified gemstones available for assembly"
              />
              {loading ? (
                <p style={{ color: "#71717A", fontFamily: "var(--font-sans)", fontSize: 14 }}>
                  Loading components...
                </p>
              ) : stones.length === 0 ? (
                <EmptyState
                  icon={Wrench}
                  title="No components available"
                  description="Components will appear here once gemstones are registered and certified."
                />
              ) : (
                stones
                  .slice(0, 5)
                  .map((stone) => (
                    <StoneRow
                      key={stone.id}
                      stone={stone}
                      onClick={() => navigate(`/stones/${stone.id}`)}
                    />
                  ))
              )}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{ background: "#FFFFFF", border: "1px solid #E4E4E7", borderRadius: 12, padding: "20px" }}
            >
              <SectionHeader title="Quick Actions" />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <ActionButton
                  label="Assemble Watch"
                  icon={Watch}
                  onClick={() => toast("Coming soon!", { icon: "🚧" })}
                />
                <ActionButton
                  label="Component Library"
                  icon={Wrench}
                  onClick={() => navigate("/stones")}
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
                As a <strong>Watchmaker</strong>, you create precision
                timepieces. Linking certified gemstone components to each watch
                creates a complete provenance story from mine to wrist.
              </p>
            </div>
          </div>
        </div>
      </div>
    </RoleDashboardLayout>
  );
}
