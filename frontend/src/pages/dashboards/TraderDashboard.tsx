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
  EmptyState,
  StoneRow,
  ProvenanceTimeline,
  HeroBanner,
} from "./DashboardComponents";
import {
  Briefcase,
  Store,
  ArrowLeftRight,
  Clock,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";

const CFG = ROLE_CONFIGS.TRADER;

export default function TraderDashboard() {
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
    { label: "In Portfolio", value: stones.length, icon: Briefcase, trend: "Stones in possession" },
    { label: "Marketplace", value: "Live", icon: Store, trend: "Gem store active" },
    { label: "Transfers This Month", value: 3, icon: ArrowLeftRight, trend: "Completed transfers" },
    { label: "Pending Transfers", value: 1, icon: Clock, trend: "Awaiting confirmation" },
  ];

  return (
    <RoleDashboardLayout roleKey="TRADER" approvedRoles={approvedRoles}>
      <HeroBanner
        gradient={CFG.gradient}
        icon={CFG.icon}
        label="Trader Dashboard"
        greeting="Trade & Chain of Custody"
        description="Browse the gem marketplace, manage your portfolio, and record ownership transfers to maintain a verifiable chain of custody on the blockchain."
        primaryAction={
          <ActionButton
            id="gem-store-btn"
            label="Open Gem Store"
            icon={Store}
            onClick={() => navigate("/marketplace")}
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
          <ProvenanceTimeline currentRole="TRADER" />
        </div>

        {/* Gem Store CTA Banner */}
        <div
          style={{
            background: "#F4F4F5",
            border: "1px solid #E4E4E7",
            borderRadius: 12,
            padding: "24px 28px",
            marginBottom: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: "#09090B",
                fontFamily: "var(--font-sans)",
                marginBottom: 4,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Store size={18} /> Gem Store Marketplace
            </div>
            <p
              style={{
                fontSize: 13,
                color: "#71717A",
                fontFamily: "var(--font-sans)",
                margin: 0,
              }}
            >
              Browse gemstones listed by miners and other participants. Every
              stone comes with a full provenance trail.
            </p>
          </div>
          <ActionButton
            label="Browse Marketplace"
            icon={ArrowRight}
            onClick={() => navigate("/marketplace")}
          />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 340px",
            gap: 24,
            alignItems: "start",
          }}
        >
          <div>
            <SectionHeader
              title="My Portfolio"
              subtitle={`${stones.length} stone${stones.length !== 1 ? "s" : ""} in possession`}
              action={
                <ActionButton
                  label="Browse Market"
                  icon={Store}
                  onClick={() => navigate("/marketplace")}
                  size="sm"
                />
              }
            />
            {loading ? (
              <p style={{ color: "#71717A", fontFamily: "var(--font-sans)", fontSize: 14 }}>
                Loading portfolio...
              </p>
            ) : stones.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="Portfolio is empty"
                description="Head to the Gem Store to browse available gemstones and start building your portfolio."
                action={
                  <ActionButton
                    label="Open Gem Store"
                    icon={Store}
                    onClick={() => navigate("/marketplace")}
                  />
                }
              />
            ) : (
              stones.map((stone) => (
                <StoneRow
                  key={stone.id}
                  stone={stone}
                  onClick={() => navigate(`/stones/${stone.id}`)}
                />
              ))
            )}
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
                  label="Browse Gem Store"
                  icon={Store}
                  onClick={() => navigate("/marketplace")}
                />
                <ActionButton
                  label="My Portfolio"
                  icon={Briefcase}
                  onClick={() => navigate("/stones")}
                />
                <ActionButton
                  label="Transfer History"
                  icon={ArrowLeftRight}
                  onClick={() => toast("Transfer history coming soon!", { icon: "🚧" })}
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
                As a <strong>Trader</strong>, you maintain the chain of custody.
                Every transfer you record is cryptographically secured, ensuring
                buyers can verify a stone's complete history.
              </p>
            </div>
          </div>
        </div>
      </div>
    </RoleDashboardLayout>
  );
}
