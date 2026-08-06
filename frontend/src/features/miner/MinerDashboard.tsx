import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gemstoneApi, messageApi } from "../../api/endpoints";
import {
  useApprovedRoles,
  RoleDashboardLayout,
  EmptyState,
} from "../shared-dashboard";
import {
  Gem,
  Pickaxe,
  Plus,
  Store,
  Send,
  X,
  RotateCcw,
  MessageSquare,
  CheckCircle,
} from "lucide-react";
import toast from "react-hot-toast";

export default function MinerDashboard() {
  const navigate = useNavigate();
  const { approvedRoles } = useApprovedRoles();
  const [stones, setStones] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Listing Modal State
  const [listModalStone, setListModalStone] = useState<any | null>(null);
  const [priceAmount, setPriceAmount] = useState<string>("");
  const [priceCurrency, setPriceCurrency] = useState<string>("USD");

  // Transfer Modal State
  const [transferModalStone, setTransferModalStone] = useState<any | null>(null);
  const [traderEmail, setTraderEmail] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchStones = () => {
    setLoading(true);
    gemstoneApi
      .getAll()
      .then((res) => setStones(res.data ?? []))
      .catch(() => setStones([]))
      .finally(() => setLoading(false));
  };

  const fetchMessages = () => {
    messageApi
      .getAll()
      .then((res) => setMessages(res.data ?? []))
      .catch(() => setMessages([]));
  };

  useEffect(() => {
    fetchStones();
    fetchMessages();
  }, []);

  const handleListForSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listModalStone || !priceAmount || isNaN(Number(priceAmount))) {
      toast.error("Please enter a valid asking price");
      return;
    }

    try {
      setIsSubmitting(true);
      await gemstoneApi.listForSale(listModalStone.id, {
        priceAmount: Number(priceAmount),
        priceCurrency,
      });
      toast.success(`Listed ${listModalStone.gemSpecies || 'Stone'} on Gem Store!`, { icon: "🛍️" });
      setListModalStone(null);
      setPriceAmount("");
      fetchStones();
    } catch (err: any) {
      console.error("Failed to list stone:", err);
      toast.error(err?.response?.data?.error || "Failed to list stone on Marketplace.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInitiateTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferModalStone || !traderEmail.trim()) {
      toast.error("Please enter a valid trader email address");
      return;
    }

    try {
      setIsSubmitting(true);
      await gemstoneApi.initiateTransfer(transferModalStone.id, traderEmail);
      toast.success(`Transfer initiated to ${traderEmail}`, { icon: "📦" });
      setTransferModalStone(null);
      setTraderEmail("");
      fetchStones();
    } catch (err: any) {
      console.error("Failed to initiate transfer:", err);
      toast.error(err?.response?.data?.error || "Failed to initiate transfer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelTransfer = async (stoneId: string) => {
    try {
      await gemstoneApi.cancelTransfer(stoneId);
      toast.success("Transfer cancelled. Ownership retained.", { icon: "↩️" });
      fetchStones();
    } catch (err: any) {
      console.error("Failed to cancel transfer:", err);
      toast.error(err?.response?.data?.error || "Failed to cancel transfer.");
    }
  };

  const handleMarkRead = async (messageId: string) => {
    try {
      await messageApi.markRead(messageId);
      fetchMessages();
    } catch (err) {
      console.error("Failed to mark message read:", err);
    }
  };

  const unreadCount = messages.filter((m) => m.status === "UNREAD").length;

  return (
    <RoleDashboardLayout roleKey="MINER" approvedRoles={approvedRoles}>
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
                letterSpacing: "-0.01em",
              }}
            >
              Miner Dashboard
            </h1>
            <p
              style={{
                fontSize: 13,
                color: "#71717A",
                margin: "4px 0 0",
                fontFamily: "var(--font-sans)",
              }}
            >
              Manage rough stone registrations, market listings, trader transfers, and inquiries.
            </p>
          </div>

          <button
            onClick={() => navigate("/stones/new/info")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 18px",
              background: "#18181B",
              border: "1px solid #18181B",
              borderRadius: 8,
              color: "#FFFFFF",
              fontSize: 13.5,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
            }}
          >
            <Plus size={16} /> Register New Stone
          </button>
        </div>

        {/* ── Messages & Inquiries Section ── */}
        {messages.length > 0 && (
          <div style={{ marginBottom: 36 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <MessageSquare size={18} color="#18181B" />
              <h2 style={{ fontSize: 15, fontWeight: 700, color: "#09090B", margin: 0, fontFamily: "var(--font-sans)" }}>
                Inquiries & Trader Messages ({messages.length})
              </h2>
              {unreadCount > 0 && (
                <span style={{ fontSize: 11, fontWeight: 700, background: "#18181B", color: "#FFF", padding: "2px 8px", borderRadius: 10 }}>
                  {unreadCount} New
                </span>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  style={{
                    padding: "14px 18px",
                    background: msg.status === "UNREAD" ? "#F4F4F5" : "#FFFFFF",
                    border: `1px solid ${msg.status === "UNREAD" ? "#18181B" : "#E4E4E7"}`,
                    borderRadius: 10,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#09090B" }}>
                      From: {msg.senderName || msg.senderEmail} {msg.gemstone ? `(Re: ${msg.gemstone.gemSpecies || 'Stone'})` : ""}
                    </div>
                    <div style={{ fontSize: 11, color: "#71717A" }}>
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <p style={{ fontSize: 13, color: "#374151", margin: "0 0 10px", lineHeight: 1.5 }}>
                    "{msg.content}"
                  </p>

                  {msg.status === "UNREAD" && (
                    <button
                      onClick={() => handleMarkRead(msg.id)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: 11.5,
                        fontWeight: 600,
                        color: "#18181B",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      <CheckCircle size={13} /> Mark as read
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Minimal Stone List */}
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <h2
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: "#09090B",
                margin: 0,
                fontFamily: "var(--font-sans)",
              }}
            >
              My Registered Stones ({stones.length})
            </h2>
          </div>

          {loading ? (
            <p style={{ color: "#71717A", fontFamily: "var(--font-sans)", fontSize: 14 }}>
              Loading stones...
            </p>
          ) : stones.length === 0 ? (
            <EmptyState
              icon={Pickaxe}
              title="No stones registered yet"
              description="Register your first gemstone to start tracking its origin."
              action={
                <button
                  onClick={() => navigate("/stones/new/info")}
                  style={{
                    padding: "9px 16px",
                    background: "#18181B",
                    color: "#FFF",
                    borderRadius: 6,
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Register Stone
                </button>
              }
            />
          ) : (
            stones.map((stone) => {
              const isPendingTransfer = stone.transferStatus === "PENDING_TRADER_ACCEPTANCE";

              return (
                <div
                  key={stone.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "14px 18px",
                    background: "#FFFFFF",
                    border: `1px solid ${isPendingTransfer ? "#09090B" : "#E4E4E7"}`,
                    borderRadius: 10,
                    marginBottom: 10,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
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
                      flexShrink: 0,
                    }}
                  >
                    <Gem size={18} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: "#09090B",
                        fontFamily: "var(--font-sans)",
                        marginBottom: 2,
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      {stone.gemSpecies || stone.gemType || "Rough Gemstone"} — {stone.locationOfMine || stone.origin || "Mine Origin"}
                      {stone.isListed && (
                        <span
                          style={{
                            fontSize: 10.5,
                            padding: "2px 8px",
                            background: "#18181B",
                            color: "#FFFFFF",
                            borderRadius: 12,
                            fontWeight: 700,
                          }}
                        >
                          Listed
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: "#71717A", fontFamily: "var(--font-sans)" }}>
                      {stone.weight ? `${stone.weight} ${stone.weightUnit || 'ct'}` : "—"} · Code: {stone.gemstoneCode || stone.stoneReferenceNumber}
                      {isPendingTransfer && (
                        <span style={{ marginLeft: 8, color: "#09090B", fontWeight: 600 }}>
                          · Pending transfer to: {stone.pendingTransferEmail}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {stone.isListed && stone.priceAmount && (
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: "#18181B",
                          padding: "4px 8px",
                          background: "#F4F4F5",
                          borderRadius: 6,
                          border: "1px solid #E4E4E7",
                        }}
                      >
                        {stone.priceCurrency === "USD" ? "$" : ""}{stone.priceAmount} {stone.priceCurrency}
                      </span>
                    )}

                    {isPendingTransfer ? (
                      <button
                        onClick={() => handleCancelTransfer(stone.id)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                          padding: "7px 12px",
                          background: "#09090B",
                          border: "1px solid #09090B",
                          borderRadius: 6,
                          color: "#FFFFFF",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                          fontFamily: "var(--font-sans)",
                        }}
                      >
                        <RotateCcw size={13} /> Cancel Transfer
                      </button>
                    ) : (
                      <>
                        {!stone.isListed && (
                          <button
                            onClick={() => {
                              setListModalStone(stone);
                              setPriceAmount("");
                              setPriceCurrency("USD");
                            }}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 5,
                              padding: "7px 12px",
                              background: "#F4F4F5",
                              border: "1px solid #D4D4D8",
                              borderRadius: 6,
                              color: "#18181B",
                              fontSize: 12,
                              fontWeight: 600,
                              cursor: "pointer",
                              fontFamily: "var(--font-sans)",
                            }}
                          >
                            <Store size={13} /> List
                          </button>
                        )}

                        <button
                          onClick={() => {
                            setTransferModalStone(stone);
                            setTraderEmail("");
                          }}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            padding: "7px 12px",
                            background: "#18181B",
                            border: "1px solid #18181B",
                            borderRadius: 6,
                            color: "#FFFFFF",
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: "pointer",
                            fontFamily: "var(--font-sans)",
                          }}
                        >
                          <Send size={13} /> Transfer
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* List Modal */}
      {listModalStone && (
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
              maxWidth: 400,
              padding: 24,
              border: "1px solid #E4E4E7",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>List Stone on Marketplace</h3>
              <button onClick={() => setListModalStone(null)} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={16} /></button>
            </div>
            <form onSubmit={handleListForSale}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Asking Price *</label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="e.g. 4500"
                    value={priceAmount}
                    onChange={(e) => setPriceAmount(e.target.value)}
                    style={{ flex: 1, padding: "9px 12px", borderRadius: 6, border: "1px solid #D4D4D8", outline: "none" }}
                  />
                  <select
                    value={priceCurrency}
                    onChange={(e) => setPriceCurrency(e.target.value)}
                    style={{ padding: "9px 12px", borderRadius: 6, border: "1px solid #D4D4D8", background: "#F4F4F5" }}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="ETH">ETH (Ξ)</option>
                    <option value="APT">APT (₳)</option>
                  </select>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button type="button" onClick={() => setListModalStone(null)} style={{ padding: "8px 14px", borderRadius: 6, border: "1px solid #D4D4D8", background: "none" }}>Cancel</button>
                <button type="submit" disabled={isSubmitting} style={{ padding: "8px 16px", borderRadius: 6, background: "#18181B", color: "#FFF", border: "none" }}>List Stone</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transfer Modal */}
      {transferModalStone && (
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
              maxWidth: 400,
              padding: 24,
              border: "1px solid #E4E4E7",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Transfer Stone to Trader</h3>
              <button onClick={() => setTransferModalStone(null)} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={16} /></button>
            </div>
            <form onSubmit={handleInitiateTransfer}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Trader Email *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. trader@gemtrace.io"
                  value={traderEmail}
                  onChange={(e) => setTraderEmail(e.target.value)}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: 6, border: "1px solid #D4D4D8", outline: "none" }}
                />
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button type="button" onClick={() => setTransferModalStone(null)} style={{ padding: "8px 14px", borderRadius: 6, border: "1px solid #D4D4D8", background: "none" }}>Cancel</button>
                <button type="submit" disabled={isSubmitting} style={{ padding: "8px 16px", borderRadius: 6, background: "#18181B", color: "#FFF", border: "none" }}>Transfer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </RoleDashboardLayout>
  );
}
