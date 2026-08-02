import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gemstoneApi } from "../../api/endpoints";
import {
  useApprovedRoles,
  RoleDashboardLayout,
  EmptyState,
  StoneRow,
} from "../shared-dashboard";
import { Store } from "lucide-react";

export default function RetailerDashboard() {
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

  const listedStones = stones.filter((s) => s.isListed);

  return (
    <RoleDashboardLayout roleKey="RETAILER" approvedRoles={approvedRoles}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 24px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 32,
            paddingBottom: 20,
            borderBottom: "1px solid #E4E4E7",
          }}
        >
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#09090B", margin: 0, fontFamily: "var(--font-serif)" }}>
              Retailer Dashboard
            </h1>
            <p style={{ fontSize: 13, color: "#71717A", margin: "4px 0 0", fontFamily: "var(--font-sans)" }}>
              Marketplace listings & retail provenance storytelling.
            </p>
          </div>

          <button
            onClick={() => navigate("/marketplace")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 18px",
              background: "#18181B",
              borderRadius: 8,
              color: "#FFFFFF",
              fontSize: 13.5,
              fontWeight: 600,
              cursor: "pointer",
              border: "none",
            }}
          >
            <Store size={16} /> Open Gem Store
          </button>
        </div>

        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: "#09090B", margin: "0 0 16px", fontFamily: "var(--font-sans)" }}>
            Marketplace Listings ({listedStones.length})
          </h2>

          {loading ? (
            <p style={{ color: "#71717A", fontFamily: "var(--font-sans)", fontSize: 14 }}>Loading listings...</p>
          ) : listedStones.length === 0 ? (
            <EmptyState
              icon={Store}
              title="No active listings"
              description="Listings created by miners and traders will appear here."
            />
          ) : (
            listedStones.map((stone) => (
              <StoneRow
                key={stone.id}
                stone={stone}
                onClick={() => navigate(`/stones/${stone.id}`)}
              />
            ))
          )}
        </div>
      </div>
    </RoleDashboardLayout>
  );
}
