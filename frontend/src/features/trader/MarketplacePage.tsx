import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gemstoneApi, messageApi } from "../../api/endpoints";
import {
  useActiveRole,
  RoleDashboardLayout,
} from "../shared-dashboard";
import { Gem, Store, Search, MessageSquare, X, Send } from "lucide-react";
import toast from "react-hot-toast";

const FILTERS = ["All", "Ruby", "Sapphire", "Emerald", "Diamond", "Tanzanite"];

export default function MarketplacePage() {
  const navigate = useNavigate();
  const { activeRole, approvedRoles } = useActiveRole();
  const [stones, setStones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  // Contact Owner Modal State
  const [contactStone, setContactStone] = useState<any | null>(null);
  const [messageContent, setMessageContent] = useState("");
  const [offerAmount, setOfferAmount] = useState<string>("");
  const [offerCurrency, setOfferCurrency] = useState<string>("USD");
  const [sendingMessage, setSendingMessage] = useState(false);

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

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactStone || !messageContent.trim()) {
      toast.error("Please type a message");
      return;
    }

    try {
      setSendingMessage(true);
      await messageApi.send({
        gemstoneId: contactStone.id,
        senderRole: activeRole,
        content: messageContent.trim(),
        offerAmount: offerAmount ? Number(offerAmount) : undefined,
        offerCurrency,
      });
      toast.success(`Message / Offer sent to owner of ${contactStone.gemSpecies || 'Gemstone'}!`, { icon: "💬" });
      setContactStone(null);
      setMessageContent("");
      setOfferAmount("");
    } catch (err: any) {
      console.error("Failed to send message:", err);
      toast.error(err?.response?.data?.error || "Failed to send message to owner.");
    } finally {
      setSendingMessage(false);
    }
  };

  return (
    <RoleDashboardLayout roleKey={activeRole} approvedRoles={approvedRoles}>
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
              Authentic gemstones directly listed by miners & participants. Contact owners directly for inquiries.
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
                style={{
                  background: "#FFFFFF",
                  borderRadius: 12,
                  border: "1px solid #E4E4E7",
                  padding: 20,
                  transition: "all 150ms ease",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: 14,
                    }}
                  >
                    <div
                      onClick={() => navigate(`/stones/${stone.id}`)}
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
                        cursor: "pointer",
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
                    onClick={() => navigate(`/stones/${stone.id}`)}
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: "#09090B",
                      fontFamily: "var(--font-serif)",
                      marginBottom: 4,
                      cursor: "pointer",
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
                  <button
                    onClick={() => setContactStone(stone)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "6px 12px",
                      background: "#18181B",
                      color: "#FFFFFF",
                      border: "none",
                      borderRadius: 6,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                      fontFamily: "var(--font-sans)",
                    }}
                  >
                    <MessageSquare size={13} /> Contact Owner
                  </button>

                  <span
                    onClick={() => navigate(`/stones/${stone.id}`)}
                    style={{ color: "#18181B", textDecoration: "underline", cursor: "pointer" }}
                  >
                    Details →
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contact Owner Modal */}
      {contactStone && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: 20,
          }}
        >
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 12,
              width: "100%",
              maxWidth: 420,
              padding: 24,
              border: "1px solid #E4E4E7",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <MessageSquare size={18} color="#18181B" />
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Contact Gemstone Owner</h3>
              </div>
              <button onClick={() => setContactStone(null)} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={16} /></button>
            </div>

            <div
              style={{
                padding: "10px 12px",
                background: "#F4F4F5",
                borderRadius: 8,
                marginBottom: 16,
                fontSize: 12.5,
                color: "#374151",
              }}
            >
              Inquiry regarding: <strong>{contactStone.gemSpecies || contactStone.gemType || 'Gemstone'}</strong> ({contactStone.locationOfMine || contactStone.origin || 'Mine'})
            </div>

            <form onSubmit={handleSendMessage}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Formal Purchase / Price Offer (Optional)</label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 4500"
                    value={offerAmount}
                    onChange={(e) => setOfferAmount(e.target.value)}
                    style={{ flex: 1, padding: "9px 12px", borderRadius: 6, border: "1px solid #D4D4D8", outline: "none", fontSize: 13 }}
                  />
                  <select
                    value={offerCurrency}
                    onChange={(e) => setOfferCurrency(e.target.value)}
                    style={{ padding: "9px 12px", borderRadius: 6, border: "1px solid #D4D4D8", background: "#F4F4F5", fontSize: 13 }}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="ETH">ETH (Ξ)</option>
                    <option value="APT">APT (₳)</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Your Inquiry / Message *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Ask about purchase price, trade terms, delivery, or certification reports..."
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: 6,
                    border: "1px solid #D4D4D8",
                    outline: "none",
                    fontSize: 13,
                    fontFamily: "var(--font-sans)",
                    resize: "vertical",
                  }}
                />
              </div>

              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button type="button" onClick={() => setContactStone(null)} style={{ padding: "8px 14px", borderRadius: 6, border: "1px solid #D4D4D8", background: "none" }}>Cancel</button>
                <button
                  type="submit"
                  disabled={sendingMessage}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "8px 16px",
                    borderRadius: 6,
                    background: "#18181B",
                    color: "#FFF",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  <Send size={13} /> Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </RoleDashboardLayout>
  );
}
