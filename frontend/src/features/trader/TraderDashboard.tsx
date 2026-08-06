import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gemstoneApi } from "../../api/endpoints";
import { useAuth } from "../../auth/AuthContext";
import {
  useApprovedRoles,
  RoleDashboardLayout,
  EmptyState,
  StoneRow,
} from "../shared-dashboard";
import { Briefcase, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";

export default function TraderDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { approvedRoles } = useApprovedRoles();
  const [stones, setStones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStones = () => {
    setLoading(true);
    gemstoneApi
      .getAll()
      .then((res) => setStones(res.data ?? []))
      .catch(() => setStones([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStones();
  }, []);

  const handleConfirmTransfer = async (stoneId: string) => {
    try {
      await gemstoneApi.confirmTransfer(stoneId);
      toast.success("Transfer confirmed! Stone added to portfolio.", { icon: "🎉" });
      fetchStones();
    } catch (err: any) {
      console.error("Failed to confirm transfer:", err);
      toast.error(err?.response?.data?.error || "Failed to confirm transfer.");
    }
  };

  // Pending transfers targeted at this trader
  const pendingIncomingTransfers = stones.filter(
    (s) =>
      s.pendingTransferEmail &&
      s.pendingTransferEmail.toLowerCase() === user?.email?.toLowerCase() &&
      s.transferStatus === "PENDING_TRADER_ACCEPTANCE"
  );

  return (
    <RoleDashboardLayout roleKey="TRADER" approvedRoles={approvedRoles}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 24px" }}>
        {/* Minimal Header */}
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
              Trader Dashboard
            </h1>
            <p style={{ fontSize: 13, color: "#71717A", margin: "4px 0 0", fontFamily: "var(--font-sans)" }}>
              Portfolio & incoming stone transfer confirmations.
            </p>
          </div>
        </div>

        {/* Incoming Transfers Section */}
        {pendingIncomingTransfers.length > 0 && (
          <div style={{ marginBottom: 36 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: "#09090B", margin: "0 0 14px", fontFamily: "var(--font-sans)" }}>
              Pending Incoming Transfers ({pendingIncomingTransfers.length})
            </h2>

            {pendingIncomingTransfers.map((stone) => (
              <div
                key={stone.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "16px 20px",
                  background: "#F4F4F5",
                  border: "1px solid #09090B",
                  borderRadius: 10,
                  marginBottom: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#09090B" }}>
                    {stone.gemSpecies || stone.gemType || "Rough Stone"} — {stone.locationOfMine || stone.origin || "Origin Mine"}
                  </div>
                  <div style={{ fontSize: 12, color: "#52525B", marginTop: 2 }}>
                    Weight: {stone.weight} ct · Code: {stone.gemstoneCode || stone.stoneReferenceNumber}
                  </div>
                </div>

                <button
                  onClick={() => handleConfirmTransfer(stone.id)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "8px 16px",
                    background: "#18181B",
                    color: "#FFFFFF",
                    border: "none",
                    borderRadius: 6,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <CheckCircle2 size={14} /> Confirm & Accept Transfer
                </button>
              </div>
            ))}
          </div>
        )}

        {/* My Portfolio Section */}
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: "#09090B", margin: "0 0 16px", fontFamily: "var(--font-sans)" }}>
            My Portfolio ({stones.length})
          </h2>

          {loading ? (
            <p style={{ color: "#71717A", fontFamily: "var(--font-sans)", fontSize: 14 }}>Loading portfolio...</p>
          ) : stones.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="Portfolio is empty"
              description="Transferred stones will appear in your portfolio upon confirmation."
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
