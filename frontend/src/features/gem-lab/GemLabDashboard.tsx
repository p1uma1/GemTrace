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

  return (
    <RoleDashboardLayout roleKey="GEM_LAB" approvedRoles={approvedRoles}>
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
            <h1
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: "#09090B",
                margin: 0,
                fontFamily: "var(--font-serif)",
              }}
            >
              Gem Lab Dashboard
            </h1>
            <p style={{ fontSize: 13, color: "#71717A", margin: "4px 0 0", fontFamily: "var(--font-sans)" }}>
              Scientific analysis & gemstone certification records.
            </p>
          </div>
        </div>

        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: "#09090B", margin: "0 0 16px", fontFamily: "var(--font-sans)" }}>
            Registered Gemstones ({stones.length})
          </h2>

          {loading ? (
            <p style={{ color: "#71717A", fontFamily: "var(--font-sans)", fontSize: 14 }}>Loading stones...</p>
          ) : stones.length === 0 ? (
            <EmptyState
              icon={Gem}
              title="No gemstones found"
              description="Registered gemstones will appear here for lab analysis."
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
