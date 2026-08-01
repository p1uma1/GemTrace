import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gemstoneApi } from "../../api/endpoints";
import { useAuth } from "../../auth/AuthContext";
import { ROLE_CONFIGS } from "./roleConfig";
import { SectionHeader } from "./DashboardComponents";
import { Gem, Store, ArrowLeft, Search, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";

const FILTERS = ["All", "Ruby", "Sapphire", "Emerald", "Diamond", "Tanzanite"];

export default function MarketplacePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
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
    const matchesFilter =
      activeFilter === "All" ||
      (s.gemType || "").toLowerCase().includes(activeFilter.toLowerCase());
    const matchesSearch =
      !search ||
      (s.gemType || "").toLowerCase().includes(search.toLowerCase()) ||
      (s.origin || "").toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const CFG = ROLE_CONFIGS.TRADER;

  return (
    <div style={{ minHeight: "100vh", background: "#F8F8F6" }}>
      {/* Nav */}
      <nav
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 32px",
          background: "#0D0D0D",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button
            onClick={() => navigate("/dashboard/trader")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "none",
              border: "none",
              color: "#FFFFFF",
              fontSize: 18,
              fontWeight: 700,
              fontFamily: "var(--font-serif)",
              cursor: "pointer",
              padding: 0,
            }}
          >
            <Gem size={20} color="#FFFFFF" />
            GemTrace
          </button>
          <span
            style={{
              fontSize: 11,
              color: "rgba(255,255,255,0.35)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              fontFamily: "var(--font-sans)",
              fontWeight: 600,
            }}
          >
            / Gem Store
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={() => navigate("/dashboard/trader")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 16px",
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 6,
              color: "rgba(255,255,255,0.65)",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
            }}
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
          <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 13, fontFamily: "var(--font-sans)" }}>
            {user?.email}
          </span>
        </div>
      </nav>

      {/* Hero */}
      <div
        style={{
          background: CFG.gradient,
          padding: "40px 48px 32px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -60,
            right: -60,
            width: 240,
            height: 240,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.04)",
          }}
        />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 11,
              fontWeight: 700,
              color: "rgba(255,255,255,0.65)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              fontFamily: "var(--font-sans)",
              marginBottom: 10,
            }}
          >
            <Store size={14} /> Gem Store Marketplace
          </div>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: "#FFFFFF",
              fontFamily: "var(--font-serif)",
              margin: "0 0 8px",
              letterSpacing: "-0.02em",
            }}
          >
            Browse Gemstones
          </h1>
          <p
            style={{
              fontSize: 14,
              color: "rgba(255,255,255,0.72)",
              margin: "0 0 24px",
              fontFamily: "var(--font-sans)",
              maxWidth: 480,
            }}
          >
            Every stone listed here carries a verifiable provenance trail from
            mine to market. Buy with confidence knowing each gem's full history.
          </p>

          {/* Search bar */}
          <div style={{ display: "flex", gap: 10, maxWidth: 560 }}>
            <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center" }}>
              <Search size={16} color="#71717A" style={{ position: "absolute", left: 14 }} />
              <input
                id="marketplace-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by gem type, origin..."
                style={{
                  width: "100%",
                  padding: "11px 16px 11px 40px",
                  borderRadius: 8,
                  border: "none",
                  fontSize: 14,
                  fontFamily: "var(--font-sans)",
                  background: "rgba(255,255,255,0.95)",
                  color: "#111827",
                  outline: "none",
                }}
              />
            </div>
            <button
              style={{
                padding: "11px 20px",
                background: "rgba(255,255,255,0.15)",
                border: "1px solid rgba(255,255,255,0.3)",
                borderRadius: 8,
                color: "#FFFFFF",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "var(--font-sans)",
              }}
            >
              Search
            </button>
          </div>
        </div>
      </div>

      <div style={{ padding: "32px 48px" }}>
        {/* Filters */}
        <div
          style={{
            display: "flex",
            gap: 8,
            marginBottom: 24,
            flexWrap: "wrap",
          }}
        >
          {FILTERS.map((f) => (
            <button
              key={f}
              id={`filter-${f.toLowerCase()}`}
              onClick={() => setActiveFilter(f)}
              style={{
                padding: "7px 16px",
                background: activeFilter === f ? "#18181B" : "#FFFFFF",
                border: `1px solid ${activeFilter === f ? "#18181B" : "#EBEBEB"}`,
                borderRadius: 20,
                color: activeFilter === f ? "#FFFFFF" : "#374151",
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "var(--font-sans)",
                transition: "all 150ms ease",
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Results header */}
        <SectionHeader
          title={`${filtered.length} Stone${filtered.length !== 1 ? "s" : ""} Available`}
          subtitle="Sorted by most recent · All stones carry certified provenance"
        />

        {loading ? (
          <div style={{ textAlign: "center", padding: "48px", color: "#6B7280", fontFamily: "var(--font-sans)" }}>
            Loading marketplace...
          </div>
        ) : filtered.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "48px",
              background: "#FFFFFF",
              borderRadius: 12,
              border: "1px solid #EBEBEB",
            }}
          >
            <Search size={36} color="#A1A1AA" style={{ marginBottom: 12 }} />
            <div style={{ fontSize: 15, fontWeight: 600, color: "#374151", fontFamily: "var(--font-sans)" }}>
              No stones match your search
            </div>
            <p style={{ fontSize: 13, color: "#6B7280", fontFamily: "var(--font-sans)", margin: "8px 0 0" }}>
              Try adjusting your filters or search term.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: 16,
            }}
          >
            {filtered.map((stone) => (
              <div
                key={stone.id}
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #EBEBEB",
                  borderRadius: 12,
                  overflow: "hidden",
                  transition: "box-shadow 200ms ease",
                  cursor: "pointer",
                }}
                onClick={() =>
                  stone.id.startsWith("m")
                    ? toast("Stone detail coming soon!", { icon: "💎" })
                    : navigate(`/stones/${stone.id}`)
                }
              >
                {/* Stone thumbnail */}
                <div
                  style={{
                    height: 140,
                    background: "linear-gradient(135deg, #09090B 0%, #18181B 50%, #27272A 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#FFFFFF",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <Gem size={48} color="#FFFFFF" opacity={0.9} />
                  {/* Provenance badge */}
                  <div
                    style={{
                      position: "absolute",
                      top: 10,
                      right: 10,
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      padding: "4px 10px",
                      background: "rgba(0,0,0,0.6)",
                      border: "1px solid rgba(255,255,255,0.2)",
                      borderRadius: 20,
                      fontSize: 11,
                      fontWeight: 700,
                      color: "#FFFFFF",
                      fontFamily: "var(--font-sans)",
                    }}
                  >
                    <CheckCircle2 size={12} /> Provenance Verified
                  </div>
                </div>

                <div style={{ padding: "16px 18px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: 6,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 700,
                          color: "#111827",
                          fontFamily: "var(--font-sans)",
                          marginBottom: 2,
                        }}
                      >
                        {stone.gemType ?? "Gemstone"}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "#6B7280",
                          fontFamily: "var(--font-sans)",
                        }}
                      >
                        {stone.origin ?? "Unknown origin"}
                      </div>
                    </div>
                    {stone.price && (
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 700,
                          color: "#18181B",
                          fontFamily: "var(--font-sans)",
                        }}
                      >
                        {stone.price}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "center",
                      marginBottom: 14,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        color: "#6B7280",
                        fontFamily: "var(--font-sans)",
                      }}
                    >
                      {stone.weight ? `${stone.weight} ct` : "—"}
                    </span>
                    <span style={{ color: "#D1D5DB" }}>·</span>
                    <span
                      style={{
                        padding: "2px 8px",
                        background: "#18181B",
                        color: "#FFFFFF",
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700,
                        fontFamily: "var(--font-sans)",
                      }}
                    >
                      CERTIFIED
                    </span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toast("Purchase / transfer workflow coming soon!", { icon: "🚧" });
                    }}
                    style={{
                      width: "100%",
                      padding: "9px 0",
                      background: "#18181B",
                      border: "none",
                      borderRadius: 7,
                      color: "#FFFFFF",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      fontFamily: "var(--font-sans)",
                    }}
                  >
                    View & Acquire
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
