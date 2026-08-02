import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gemstoneApi } from "../../api/endpoints";
import { useAuth } from "../../auth/AuthContext";
import {
  useApprovedRoles,
  RoleDashboardLayout,
} from "../shared-dashboard";
import { Gem, Store, Search } from "lucide-react";
import toast from "react-hot-toast";

const FILTERS = ["All", "Ruby", "Sapphire", "Emerald", "Diamond", "Tanzanite"];

export default function MarketplacePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { approvedRoles } = useApprovedRoles();
  const [stones, setStones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    gemstoneApi
      .getAll()
      .then((res) => setStones(res.data ?? []))
      .catch(() => setStones([]))
      .finally(() => setLoading(false));
  }, []);

  const MOCK_STONES = [
    { id: "m1", gemType: "Ruby", origin: "Mogok, Myanmar", weight: 3.42, status: "CERTIFIED", certificationStatus: "CERTIFIED", createdAt: "2026-07-15T10:00:00Z", price: "$4,200" },
    { id: "m2", gemType: "Sapphire", origin: "Kashmir, India", weight: 7.1, status: "CERTIFIED", certificationStatus: "CERTIFIED", createdAt: "2026-07-18T09:00:00Z", price: "$9,800" },
    { id: "m3", gemType: "Emerald", origin: "Muzo, Colombia", weight: 5.8, status: "CERTIFIED", certificationStatus: "CERTIFIED", createdAt: "2026-07-20T14:30:00Z", price: "$6,500" },
    { id: "m4", gemType: "Tanzanite", origin: "Merelani, Tanzania", weight: 12.3, status: "CERTIFIED", certificationStatus: "CERTIFIED", createdAt: "2026-07-22T11:00:00Z", price: "$3,600" },
    { id: "m5", gemType: "Alexandrite", origin: "Ural, Russia", weight: 2.8, status: "CERTIFIED", certificationStatus: "CERTIFIED", createdAt: "2026-07-24T08:00:00Z", price: "$18,000" },
    { id: "m6", gemType: "Spinel", origin: "Mahenge, Tanzania", weight: 4.5, status: "CERTIFIED", certificationStatus: "CERTIFIED", createdAt: "2026-07-26T13:00:00Z", price: "$2,100" },
  ];

  const displayStones = stones.length > 0 ? stones : MOCK_STONES;

  const filtered = displayStones.filter((s) => {
    const gemName = s.gemSpecies || s.gemType || "";
    const originName = s.locationOfMine || s.origin || "";
    const matchesFilter =
      activeFilter === "All" ||
      gemName.toLowerCase().includes(activeFilter.toLowerCase());
    const matchesSearch =
      !search ||
      gemName.toLowerCase().includes(search.toLowerCase()) ||
      originName.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <RoleDashboardLayout roleKey="TRADER" approvedRoles={approvedRoles}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 28px" }}>
        {/* Top Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 28,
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
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <Store size={22} /> Gem Store Marketplace
            </h1>
            <p
              style={{
                fontSize: 13,
                color: "#71717A",
                margin: "4px 0 0",
                fontFamily: "var(--font-sans)",
              }}
            >
              Authentic gemstones directly listed by miners & participants with verified provenance.
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div
          style={{
            display: "flex",
            gap: 12,
            alignItems: "center",
            flexWrap: "wrap",
            marginBottom: 28,
          }}
        >
          <div
            style={{
              position: "relative",
              flex: 1,
              minWidth: 260,
            }}
          >
            <Search
              size={16}
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#71717A",
              }}
            />
            <input
              type="text"
              placeholder="Search gemstone species, origin, or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "9px 12px 9px 36px",
                borderRadius: 8,
                border: "1px solid #D4D4D8",
                background: "#FFFFFF",
                fontSize: 13.5,
                color: "#09090B",
                outline: "none",
                fontFamily: "var(--font-sans)",
              }}
            />
          </div>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                style={{
                  padding: "8px 14px",
                  borderRadius: 6,
                  border: activeFilter === f ? "1px solid #18181B" : "1px solid #E4E4E7",
                  background: activeFilter === f ? "#18181B" : "#FFFFFF",
                  color: activeFilter === f ? "#FFFFFF" : "#374151",
                  fontSize: 12.5,
                  fontWeight: activeFilter === f ? 600 : 400,
                  cursor: "pointer",
                  fontFamily: "var(--font-sans)",
                  transition: "all 150ms ease",
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Grid of Listed Gemstones */}
        {loading ? (
          <p style={{ color: "#71717A", fontFamily: "var(--font-sans)", fontSize: 14 }}>
            Loading marketplace gems...
          </p>
        ) : filtered.length === 0 ? (
          <div
            style={{
              padding: "48px 24px",
              textAlign: "center",
              background: "#FFFFFF",
              borderRadius: 12,
              border: "1px dashed #D4D4D8",
            }}
          >
            <Gem size={32} style={{ color: "#A1A1AA", marginBottom: 12 }} />
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#09090B" }}>
              No gemstones match your filter
            </h3>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#71717A" }}>
              Try searching for a different gem species or origin location.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: 20,
            }}
          >
            {filtered.map((stone) => (
              <div
                key={stone.id}
                onClick={() => navigate(`/stones/${stone.id}`)}
                style={{
                  background: "#FFFFFF",
                  borderRadius: 12,
                  border: "1px solid #E4E4E7",
                  padding: 20,
                  cursor: "pointer",
                  transition: "all 150ms ease",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 14,
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 10,
                      background: "#F4F4F5",
                      border: "1px solid #E4E4E7",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#18181B",
                    }}
                  >
                    <Gem size={22} />
                  </div>

                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: "4px 10px",
                      background: "#18181B",
                      color: "#FFFFFF",
                      borderRadius: 12,
                    }}
                  >
                    {stone.priceAmount
                      ? `${stone.priceCurrency === "USD" ? "$" : ""}${stone.priceAmount} ${stone.priceCurrency || "USD"}`
                      : stone.price || "Contact"}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#09090B",
                    fontFamily: "var(--font-serif)",
                    marginBottom: 4,
                  }}
                >
                  {stone.gemSpecies || stone.gemType || "Gemstone"}
                </div>

                <div
                  style={{
                    fontSize: 12.5,
                    color: "#71717A",
                    fontFamily: "var(--font-sans)",
                    marginBottom: 14,
                  }}
                >
                  {stone.locationOfMine || stone.origin || "Origin Unknown"} · {stone.weight ? `${stone.weight} ct` : "N/A"}
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingTop: 12,
                    borderTop: "1px solid #F4F4F5",
                    fontSize: 12,
                    color: "#09090B",
                    fontWeight: 600,
                  }}
                >
                  <span>Code: {stone.gemstoneCode || stone.stoneReferenceNumber || stone.id.slice(0, 8)}</span>
                  <span style={{ color: "#18181B", textDecoration: "underline" }}>View Provenance →</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </RoleDashboardLayout>
  );
}
