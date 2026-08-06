import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gemstoneApi } from "../../api/endpoints";
import {
  useApprovedRoles,
  RoleDashboardLayout,
  EmptyState,
  StoneRow,
} from "../shared-dashboard";
import { Gem } from "lucide-react";

export default function JewellerDashboard() {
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

  return (
    <RoleDashboardLayout roleKey="JEWELLER" approvedRoles={approvedRoles}>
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
              Jeweller Dashboard
            </h1>
            <p style={{ fontSize: 13, color: "#71717A", margin: "4px 0 0", fontFamily: "var(--font-sans)" }}>
              Jewellery design & certified gemstone components.
            </p>
          </div>
        </div>

        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: "#09090B", margin: "0 0 16px", fontFamily: "var(--font-sans)" }}>
            Inventory Gemstones ({stones.length})
          </h2>

          {loading ? (
            <p style={{ color: "#71717A", fontFamily: "var(--font-sans)", fontSize: 14 }}>Loading stones...</p>
          ) : stones.length === 0 ? (
            <EmptyState
              icon={Gem}
              title="No gemstones found"
              description="Inventory gemstones will appear here."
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
      </div>
    </RoleDashboardLayout>
  );
}
