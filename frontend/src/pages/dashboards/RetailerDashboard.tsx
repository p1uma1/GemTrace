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
import {
  Store,
  Smartphone,
  Eye,
  TrendingUp,
  Plus,
} from "lucide-react";
import toast from "react-hot-toast";

const CFG = ROLE_CONFIGS.RETAILER;

const MOCK_LISTINGS = [
  { id: "l1", name: "Sapphire & Diamond Ring", price: "$12,500", qrGenerated: true, scans: 42 },
  { id: "l2", name: "Emerald Pendant Necklace", price: "$8,200", qrGenerated: true, scans: 17 },
  { id: "l3", name: "Ruby Earrings", price: "$5,600", qrGenerated: false, scans: 0 },
];

export default function RetailerDashboard() {
  const { approvedRoles } = useApprovedRoles();

  const totalScans = MOCK_LISTINGS.reduce((acc, l) => acc + l.scans, 0);

  const stats = [
    { label: "Listed Items", value: MOCK_LISTINGS.length, icon: Store, trend: "Active listings" },
    { label: "QR Codes Generated", value: MOCK_LISTINGS.filter((l) => l.qrGenerated).length, icon: Smartphone, trend: "Consumer QR codes" },
    { label: "Consumer Scans", value: totalScans, icon: Eye, trend: "Total provenance views" },
    { label: "Conversion Rate", value: "14%", icon: TrendingUp, trend: "Scans to inquiries" },
  ];

  return (
    <RoleDashboardLayout roleKey="RETAILER" approvedRoles={approvedRoles}>
      <HeroBanner
        gradient={CFG.gradient}
        icon={CFG.icon}
        label="Retailer Dashboard"
        greeting="Retail & Consumer Experience"
        description="List finished pieces, generate consumer QR codes for provenance storytelling, and let buyers verify authenticity with a single scan."
        primaryAction={
          <ActionButton
            id="generate-qr-btn"
            label="Generate QR Code"
            icon={Smartphone}
            onClick={() => toast("QR code generation coming soon!", { icon: "🚧" })}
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
          <ProvenanceTimeline currentRole="RETAILER" />
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}
        >
          <div>
            <SectionHeader
              title="Listed Items"
              subtitle={`${MOCK_LISTINGS.length} product${MOCK_LISTINGS.length !== 1 ? "s" : ""} listed`}
              action={<ComingSoonBadge />}
            />
            {MOCK_LISTINGS.map((listing) => (
              <div
                key={listing.id}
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
                  <Store size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#09090B", fontFamily: "var(--font-sans)" }}>
                    {listing.name}
                  </div>
                  <div style={{ fontSize: 12, color: "#71717A", fontFamily: "var(--font-sans)" }}>
                    {listing.price} · {listing.scans} consumer scan{listing.scans !== 1 ? "s" : ""}
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                  <span
                    style={{
                      padding: "4px 10px",
                      background: listing.qrGenerated ? "#18181B" : "#F4F4F5",
                      color: listing.qrGenerated ? "#FFFFFF" : "#52525B",
                      border: "1px solid #E4E4E7",
                      borderRadius: 20,
                      fontSize: 11,
                      fontWeight: 700,
                      fontFamily: "var(--font-sans)",
                    }}
                  >
                    {listing.qrGenerated ? "QR Ready" : "No QR"}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{ background: "#FFFFFF", border: "1px solid #E4E4E7", borderRadius: 12, padding: "20px" }}
            >
              <SectionHeader title="Quick Actions" />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <ActionButton
                  label="Generate QR Code"
                  icon={Smartphone}
                  onClick={() => toast("Coming soon!", { icon: "🚧" })}
                />
                <ActionButton
                  label="Preview Consumer View"
                  icon={Eye}
                  onClick={() => toast("Coming soon!", { icon: "🚧" })}
                />
                <ActionButton
                  label="Add Listing"
                  icon={Plus}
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
                As a <strong>Retailer</strong>, you're the final link in the
                chain. Generate QR codes that give consumers a beautiful,
                verified provenance story — from mine to their hands.
              </p>
            </div>
          </div>
        </div>
      </div>
    </RoleDashboardLayout>
  );
}
