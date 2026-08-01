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
  ProvenanceTimeline,
  HeroBanner,
  ComingSoonBadge,
} from "./DashboardComponents";
import toast from "react-hot-toast";

const CFG = ROLE_CONFIGS.JEWELLER;

const MOCK_PIECES = [
  { id: "p1", name: "Ruby Solitaire Ring", stonesLinked: 1, status: "COMPLETE", createdAt: "2026-07-15" },
  { id: "p2", name: "Ceylon Sapphire Pendant", stonesLinked: 3, status: "DRAFT", createdAt: "2026-07-28" },
];

export default function JewellerDashboard() {
  const navigate = useNavigate();
  const { approvedRoles } = useApprovedRoles();
  const [stones, setStones] = useState<any[]>([]);

  useEffect(() => {
    gemstoneApi
      .getAll()
      .then((res) => setStones(res.data ?? []))
      .catch(() => setStones([]));
  }, []);


  const stats = [
    { label: "Pieces Created", value: MOCK_PIECES.length, icon: "💍", trend: "Jewellery items" },
    { label: "Stones Linked", value: stones.length, icon: "💎", trend: "In jewellery pieces" },
    { label: "Drafts", value: MOCK_PIECES.filter((p) => p.status === "DRAFT").length, icon: "📝", trend: "In progress" },
    { label: "Complete", value: MOCK_PIECES.filter((p) => p.status === "COMPLETE").length, icon: "✅", trend: "Finished pieces" },
  ];

  return (
    <RoleDashboardLayout roleKey="JEWELLER" approvedRoles={approvedRoles}>
      <HeroBanner
        gradient={CFG.gradient}
        icon={CFG.icon}
        label="Jeweller Dashboard"
        greeting="Jewellery Creation Studio"
        description="Create jewellery items, link certified gemstones as components, and generate authenticated provenance records for your finished pieces."
        primaryAction={
          <ActionButton
            id="create-piece-btn"
            label="Create Jewellery Piece"
            icon="💍"
            color="#FFFFFF"
            onClick={() => toast("Jewellery creation coming soon!", { icon: "🚧" })}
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
          <ProvenanceTimeline currentRole="JEWELLER" />
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}
        >
          <div>
            <SectionHeader
              title="My Jewellery Pieces"
              subtitle={`${MOCK_PIECES.length} piece${MOCK_PIECES.length !== 1 ? "s" : ""} created`}
              action={<ComingSoonBadge />}
            />
            {MOCK_PIECES.map((piece) => (
              <div
                key={piece.id}
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #EBEBEB",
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
                    background: CFG.colorLight,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 20,
                  }}
                >
                  💍
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: "#111827",
                      fontFamily: "var(--font-sans)",
                    }}
                  >
                    {piece.name}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "#6B7280",
                      fontFamily: "var(--font-sans)",
                    }}
                  >
                    {piece.stonesLinked} stone{piece.stonesLinked !== 1 ? "s" : ""} linked · {piece.createdAt}
                  </div>
                </div>
                <span
                  style={{
                    padding: "4px 10px",
                    background: piece.status === "COMPLETE" ? "#ECFDF5" : "#FEF3C7",
                    color: piece.status === "COMPLETE" ? "#065F46" : "#92400E",
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 700,
                    fontFamily: "var(--font-sans)",
                  }}
                >
                  {piece.status}
                </span>
              </div>
            ))}
          </div>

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
                  label="Create Piece"
                  icon="💍"
                  color={CFG.color}
                  onClick={() => toast("Coming soon!", { icon: "🚧" })}
                />
                <ActionButton
                  label="Link a Stone"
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
                As a <strong>Jeweller</strong>, you transform certified
                gemstones into finished jewellery. Linking stones to pieces
                creates a complete story from mine to masterpiece.
              </p>
            </div>
          </div>
        </div>
      </div>
    </RoleDashboardLayout>
  );
}
