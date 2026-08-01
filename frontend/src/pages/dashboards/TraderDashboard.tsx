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
    { label: "In Portfolio", value: stones.length, icon: "💼", trend: "Stones in possession" },
    { label: "Marketplace", value: "Live", icon: "🏪", trend: "Gem store active" },
    { label: "Transfers This Month", value: 3, icon: "↔️", trend: "Completed transfers" },
    { label: "Pending Transfers", value: 1, icon: "⏳", trend: "Awaiting confirmation" },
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
            icon="🏪"
            color="#FFFFFF"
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
            <StatCard key={s.label} {...s} color={CFG.color} colorHex={CFG.colorHex} />
          ))}
        </div>

        <div style={{ marginBottom: 32 }}>
          <ProvenanceTimeline currentRole="TRADER" />
        </div>

        {/* Gem Store CTA Banner */}
        <div
          style={{
            background: `linear-gradient(135deg, ${CFG.colorLight} 0%, #FFFFFF 100%)`,
            border: `1px solid ${CFG.colorBorder}`,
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
                color: "#111827",
                fontFamily: "var(--font-sans)",
                marginBottom: 4,
              }}
            >
              🏪 Gem Store Marketplace
            </div>
            <p
              style={{
                fontSize: 13,
                color: "#6B7280",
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
            icon="→"
            color={CFG.color}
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
          {/* Portfolio */}
          <div>
            <SectionHeader
              title="My Portfolio"
              subtitle={`${stones.length} stone${stones.length !== 1 ? "s" : ""} in possession`}
              action={
                <ActionButton
                  label="Browse Market"
                  icon="🏪"
                  color={CFG.color}
                  onClick={() => navigate("/marketplace")}
                  size="sm"
                />
              }
            />
            {loading ? (
              <p style={{ color: "#9CA3AF", fontFamily: "var(--font-sans)", fontSize: 14 }}>
                Loading portfolio...
              </p>
            ) : stones.length === 0 ? (
              <EmptyState
                icon="💼"
                title="Portfolio is empty"
                description="Head to the Gem Store to browse available gemstones and start building your portfolio."
                action={
                  <ActionButton
                    label="Open Gem Store"
                    icon="🏪"
                    color={CFG.color}
                    onClick={() => navigate("/marketplace")}
                  />
                }
              />
            ) : (
              stones.map((stone) => (
                <StoneRow
                  key={stone.id}
                  stone={stone}
                  accentColor={CFG.color}
                  onClick={() => navigate(`/stones/${stone.id}`)}
                />
              ))
            )}
          </div>

          {/* Right panel */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                background: "#FFFFFF",
                border: "1px solid #EBEBEB",
                borderRadius: 12,
                padding: "20px",
              }}
            >
              <SectionHeader title="Quick Actions" />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <ActionButton
                  label="Browse Gem Store"
                  icon="🏪"
                  color={CFG.color}
                  onClick={() => navigate("/marketplace")}
                />
                <ActionButton
                  label="My Portfolio"
                  icon="💼"
                  color="#374151"
                  onClick={() => navigate("/stones")}
                />
                <ActionButton
                  label="Transfer History"
                  icon="↔️"
                  color="#6B7280"
                  onClick={() => toast("Transfer history coming soon!", { icon: "🚧" })}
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
