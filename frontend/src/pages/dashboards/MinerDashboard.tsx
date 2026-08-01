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
  Gem,
  Clock,
  CheckCircle2,
  Calendar,
  Pickaxe,
  ClipboardList,
  Plus,
} from "lucide-react";

const CFG = ROLE_CONFIGS.MINER;

export default function MinerDashboard() {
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
    {
      label: "Stones Registered",
      value: stones.length,
      icon: Gem,
      trend: "Total origin records",
    },
    {
      label: "Pending Lab Cert",
      value: stones.filter(
        (s) => !s.certificationStatus || s.certificationStatus === "PENDING"
      ).length,
      icon: Clock,
      trend: "Awaiting analysis",
    },
    {
      label: "Certified",
      value: stones.filter((s) => s.certificationStatus === "CERTIFIED").length,
      icon: CheckCircle2,
      trend: "Lab verified",
    },
    {
      label: "This Month",
      value: stones.filter(
        (s) =>
          s.createdAt &&
          new Date(s.createdAt).getMonth() === new Date().getMonth()
      ).length,
      icon: Calendar,
      trend: "Registered this month",
    },
  ];

  return (
    <RoleDashboardLayout roleKey="MINER" approvedRoles={approvedRoles}>
      <HeroBanner
        gradient={CFG.gradient}
        icon={CFG.icon}
        label="Miner Dashboard"
        greeting="Origin & Registration Hub"
        description="Register rough gemstones from the mine, declare origin details, and create immutable provenance records on the blockchain."
        primaryAction={
          <ActionButton
            id="register-stone-btn"
            label="Register New Stone"
            icon={Plus}
            color="#FFFFFF"
            onClick={() => navigate("/stones/new/info")}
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
          <ProvenanceTimeline currentRole="MINER" />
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
              title="My Registered Stones"
              subtitle={`${stones.length} origin record${stones.length !== 1 ? "s" : ""}`}
              action={
                <ActionButton
                  label="Register Stone"
                  icon={Plus}
                  onClick={() => navigate("/stones/new/info")}
                  size="sm"
                />
              }
            />
            {loading ? (
              <p
                style={{
                  color: "#71717A",
                  fontFamily: "var(--font-sans)",
                  fontSize: 14,
                }}
              >
                Loading stones...
              </p>
            ) : stones.length === 0 ? (
              <EmptyState
                icon={Pickaxe}
                title="No stones registered yet"
                description="Register your first gemstone to start building provenance records on the GemTrace blockchain."
                action={
                  <ActionButton
                    label="Register First Stone"
                    icon={Plus}
                    onClick={() => navigate("/stones/new/info")}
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
                  label="Register New Stone"
                  icon={Pickaxe}
                  onClick={() => navigate("/stones/new/info")}
                />
                <ActionButton
                  label="View All Stones"
                  icon={ClipboardList}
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
                As a <strong>Miner</strong>, you initiate the gemstone's
                journey. Each stone you register creates an immutable origin
                record, including mine location, extraction date, and ethical
                labour declarations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </RoleDashboardLayout>
  );
}
