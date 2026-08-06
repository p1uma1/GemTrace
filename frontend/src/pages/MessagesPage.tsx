import { useEffect, useState, useRef } from "react";
import { messageApi } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";
import {
  useActiveRole,
  RoleDashboardLayout,
  EmptyState,
} from "../features/shared-dashboard";
import {
  MessageSquare,
  Send,
  CheckCircle,
  XCircle,
  Gem,
  Search,
  Tag,
} from "lucide-react";
import toast from "react-hot-toast";

export default function MessagesPage() {
  const { user } = useAuth();
  const { activeRole, approvedRoles } = useActiveRole();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Active Selected Contact Email
  const [selectedContactEmail, setSelectedContactEmail] = useState<string | null>(null);
  const [contactSearch, setContactSearch] = useState("");
  const [messageText, setMessageText] = useState("");

  // Optional Offer Attachment
  const [showOfferInput, setShowOfferInput] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const [offerCurrency, setOfferCurrency] = useState("USD");

  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchMessages = () => {
    setLoading(true);
    messageApi
      .getAll()
      .then((res) => setMessages(res.data ?? []))
      .catch(() => setMessages([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const currentUserId = user?.sub;

  // Group Messages into (useremail, role) Conversations
  const conversationGroups: Record<string, any[]> = {};
  messages.forEach((msg) => {
    const isMe = msg.senderId === currentUserId;
    const otherEmail = isMe
      ? msg.receiverEmail || "Stone Owner"
      : msg.senderEmail || "Trader / Buyer";
    const otherRole = isMe
      ? msg.receiverRole || "PARTICIPANT"
      : msg.senderRole || "PARTICIPANT";

    const key = `${otherEmail.toLowerCase()} (${otherRole.toUpperCase()})`;
    if (!conversationGroups[key]) conversationGroups[key] = [];
    conversationGroups[key].push(msg);
  });

  // Sort contact conversation keys by latest message
  const contactKeys = Object.keys(conversationGroups).sort((a, b) => {
    const lastA = new Date(conversationGroups[a][0]?.createdAt).getTime();
    const lastB = new Date(conversationGroups[b][0]?.createdAt).getTime();
    return lastB - lastA;
  });

  const filteredContacts = contactKeys.filter((keyStr) =>
    keyStr.toLowerCase().includes(contactSearch.toLowerCase())
  );

  const activeKey = selectedContactEmail || contactKeys[0];
  const activeThread = activeKey ? conversationGroups[activeKey] || [] : [];
  
  // Extract email and role from activeKey "email (ROLE)"
  const activeEmailMatch = activeKey ? activeKey.match(/^(.*)\s+\((.*)\)$/) : null;
  const activeEmail = activeEmailMatch ? activeEmailMatch[1] : activeKey;
  const activeTargetRole = activeEmailMatch ? activeEmailMatch[2] : undefined;

  // Sort thread chronologically (oldest to newest for chat box)
  const threadSorted = [...activeThread].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  // Auto-scroll chat box to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [threadSorted.length, activeKey]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() && !offerAmount) return;

    // Retrieve last message gemstoneId if present
    const lastGemstoneId = activeThread.find((m) => m.gemstoneId)?.gemstoneId;

    try {
      setSending(true);
      await messageApi.send({
        gemstoneId: lastGemstoneId,
        receiverEmail: activeEmail,
        receiverRole: activeTargetRole,
        senderRole: activeRole,
        content: messageText.trim() || `Submitted price offer of ${offerAmount} ${offerCurrency}`,
        offerAmount: offerAmount ? Number(offerAmount) : undefined,
        offerCurrency,
      });

      setMessageText("");
      setOfferAmount("");
      setShowOfferInput(false);
      fetchMessages();
    } catch (err: any) {
      console.error("Failed to send message:", err);
      toast.error(err?.response?.data?.error || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const handleAcceptOffer = async (id: string) => {
    try {
      await messageApi.acceptOffer(id);
      toast.success("Offer ACCEPTED! Gemstone ownership transferred.", { icon: "🎉" });
      fetchMessages();
    } catch (err: any) {
      console.error("Failed to accept offer:", err);
      toast.error(err?.response?.data?.error || "Failed to accept offer.");
    }
  };

  const handleDeclineOffer = async (id: string) => {
    try {
      await messageApi.declineOffer(id);
      toast.success("Offer declined.", { icon: "❌" });
      fetchMessages();
    } catch (err: any) {
      console.error("Failed to decline offer:", err);
      toast.error(err?.response?.data?.error || "Failed to decline offer.");
    }
  };

  return (
    <RoleDashboardLayout roleKey={activeRole} approvedRoles={approvedRoles}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
        {/* Page Header */}
        <div style={{ marginBottom: 20 }}>
          <h1
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "#111827",
              margin: 0,
              fontFamily: "var(--font-serif)",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <MessageSquare size={22} color="#111827" /> Direct Chat & Inquiries
          </h1>
          <p style={{ fontSize: 13, color: "#6B7280", margin: "4px 0 0", fontFamily: "var(--font-sans)" }}>
            Side-by-side real-time conversation workspace for trade inquiries, price negotiations, and offer acceptances.
          </p>
        </div>

        {/* ── Main Chat Application Box ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "320px 1fr",
            height: 640,
            background: "#FFFFFF",
            border: "1px solid #E5E7EB",
            borderRadius: 14,
            boxShadow: "0 4px 16px rgba(0,0,0,0.04)",
            overflow: "hidden",
          }}
        >
          {/* ── LEFT PANE: Contacts / Conversations List ── */}
          <div
            style={{
              borderRight: "1px solid #E5E7EB",
              display: "flex",
              flexDirection: "column",
              background: "#F9FAFB",
            }}
          >
            {/* Search Bar */}
            <div style={{ padding: "14px 16px", borderBottom: "1px solid #E5E7EB" }}>
              <div style={{ position: "relative" }}>
                <Search
                  size={15}
                  style={{
                    position: "absolute",
                    left: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#9CA3AF",
                  }}
                />
                <input
                  type="text"
                  placeholder="Search contacts..."
                  value={contactSearch}
                  onChange={(e) => setContactSearch(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 10px 8px 32px",
                    borderRadius: 7,
                    border: "1px solid #E5E7EB",
                    background: "#FFFFFF",
                    fontSize: 12.5,
                    color: "#111827",
                    outline: "none",
                    fontFamily: "var(--font-sans)",
                  }}
                />
              </div>
            </div>

            {/* Contacts List */}
            <div style={{ flex: 1, overflowY: "auto" }}>
              {loading ? (
                <p style={{ padding: 16, fontSize: 13, color: "#6B7280" }}>Loading contacts...</p>
              ) : filteredContacts.length === 0 ? (
                <div style={{ padding: "32px 16px", textAlign: "center", color: "#9CA3AF", fontSize: 13 }}>
                  No contacts found
                </div>
              ) : (
                filteredContacts.map((keyStr) => {
                  const isSelected = activeKey === keyStr;
                  const thread = conversationGroups[keyStr];
                  const lastMsg = thread[0];
                  const unread = thread.some(
                    (m) => (m.receiverId === currentUserId || m.receiverEmail === user?.email) && m.status === "UNREAD"
                  );
                  const timeStr = lastMsg
                    ? new Date(lastMsg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                    : "";

                  return (
                    <div
                      key={keyStr}
                      onClick={() => setSelectedContactEmail(keyStr)}
                      style={{
                        padding: "14px 16px",
                        borderBottom: "1px solid #F3F4F6",
                        background: isSelected ? "#FFFFFF" : "transparent",
                        borderLeft: isSelected ? "3.5px solid #111827" : "3.5px solid transparent",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        transition: "all 120ms ease",
                      }}
                    >
                      {/* Avatar */}
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: "50%",
                          background: isSelected ? "#111827" : "#E5E7EB",
                          color: isSelected ? "#FFFFFF" : "#374151",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 13,
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {keyStr[0]?.toUpperCase()}
                      </div>

                      {/* Info */}
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "baseline",
                            marginBottom: 2,
                          }}
                        >
                          <div
                            style={{
                              fontSize: 12.5,
                              fontWeight: isSelected || unread ? 700 : 600,
                              color: "#111827",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {keyStr}
                          </div>
                          <span style={{ fontSize: 10.5, color: "#9CA3AF", flexShrink: 0 }}>{timeStr}</span>
                        </div>

                        <div
                          style={{
                            fontSize: 12,
                            color: unread ? "#111827" : "#6B7280",
                            fontWeight: unread ? 600 : 400,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {lastMsg?.offerAmount ? `🏷️ Offer: $${lastMsg.offerAmount}` : lastMsg?.content}
                        </div>
                      </div>

                      {/* Unread Dot */}
                      {unread && (
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: "#EF4444",
                            flexShrink: 0,
                          }}
                        />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* ── RIGHT PANE: Chat Window & Speech Bubbles ── */}
          <div style={{ display: "flex", flexDirection: "column", background: "#FFFFFF" }}>
            {activeEmail ? (
              <>
                {/* Chat Top Header */}
                <div
                  style={{
                    padding: "14px 20px",
                    borderBottom: "1px solid #E5E7EB",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "#FFFFFF",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: "50%",
                        background: "#111827",
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 700,
                        fontSize: 13,
                      }}
                    >
                      {activeEmail[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>{activeEmail}</div>
                      <div style={{ fontSize: 11, color: "#10B981", fontWeight: 600 }}>Active Contact</div>
                    </div>
                  </div>

                  {/* Gemstone Reference Pill if present in thread */}
                  {activeThread.find((m) => m.gemstone)?.gemstone && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "5px 12px",
                        background: "#F3F4F6",
                        border: "1px solid #E5E7EB",
                        borderRadius: 20,
                        fontSize: 12,
                        color: "#111827",
                        fontWeight: 600,
                      }}
                    >
                      <Gem size={14} color="#111827" />
                      {activeThread.find((m) => m.gemstone).gemstone.gemSpecies || 'Gemstone'}
                    </div>
                  )}
                </div>

                {/* Chat Speech Bubbles Stream */}
                <div
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "20px 24px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                    background: "#F9FAFB",
                  }}
                >
                  {threadSorted.map((msg) => {
                    const isMe = msg.senderId === currentUserId;
                    const timeStr = new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    });

                    return (
                      <div
                        key={msg.id}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: isMe ? "flex-end" : "flex-start",
                        }}
                      >
                        {/* Sender Label */}
                        <span style={{ fontSize: 10.5, color: "#9CA3AF", marginBottom: 3, paddingLeft: 4, paddingRight: 4 }}>
                          {isMe ? "You" : msg.senderName || msg.senderEmail} · {timeStr}
                        </span>

                        {/* Speech Bubble */}
                        <div
                          style={{
                            maxWidth: "75%",
                            padding: "12px 16px",
                            borderRadius: isMe ? "16px 16px 2px 16px" : "16px 16px 16px 2px",
                            background: isMe ? "#111827" : "#FFFFFF",
                            color: isMe ? "#FFFFFF" : "#111827",
                            border: isMe ? "none" : "1px solid #E5E7EB",
                            fontSize: 13.5,
                            lineHeight: 1.5,
                            fontFamily: "var(--font-sans)",
                            boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                          }}
                        >
                          {msg.content}

                          {/* Inline Formal Trade Offer Card */}
                          {msg.offerAmount && (
                            <div
                              style={{
                                marginTop: 10,
                                paddingTop: 10,
                                borderTop: isMe ? "1px solid rgba(255,255,255,0.15)" : "1px solid #E5E7EB",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: 12.5,
                                  fontWeight: 700,
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 6,
                                  marginBottom: 8,
                                }}
                              >
                                <Tag size={14} /> Formal Price Offer: {msg.offerCurrency === "USD" ? "$" : ""}{msg.offerAmount} {msg.offerCurrency}
                              </div>

                              {/* Offer Status & Action Controls */}
                              {msg.offerStatus === "ACCEPTED" ? (
                                <span style={{ fontSize: 11.5, fontWeight: 700, color: isMe ? "#4ADE80" : "#16A34A", display: "inline-flex", alignItems: "center", gap: 4 }}>
                                  <CheckCircle size={13} /> OFFER ACCEPTED
                                </span>
                              ) : msg.offerStatus === "DECLINED" ? (
                                <span style={{ fontSize: 11.5, opacity: 0.7, display: "inline-flex", alignItems: "center", gap: 4 }}>
                                  <XCircle size={13} /> Offer Declined
                                </span>
                              ) : !isMe && msg.receiverId === currentUserId ? (
                                <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                                  <button
                                    onClick={() => handleAcceptOffer(msg.id)}
                                    style={{
                                      padding: "6px 12px",
                                      background: "#16A34A",
                                      color: "#FFFFFF",
                                      border: "none",
                                      borderRadius: 6,
                                      fontSize: 12,
                                      fontWeight: 600,
                                      cursor: "pointer",
                                    }}
                                  >
                                    Accept Offer
                                  </button>
                                  <button
                                    onClick={() => handleDeclineOffer(msg.id)}
                                    style={{
                                      padding: "6px 12px",
                                      background: "#EF4444",
                                      color: "#FFFFFF",
                                      border: "none",
                                      borderRadius: 6,
                                      fontSize: 12,
                                      fontWeight: 600,
                                      cursor: "pointer",
                                    }}
                                  >
                                    Decline
                                  </button>
                                </div>
                              ) : (
                                <span style={{ fontSize: 11.5, opacity: 0.7 }}>Pending response...</span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Chat Footer / Message Input Controls */}
                <div style={{ padding: "14px 18px", borderTop: "1px solid #E5E7EB", background: "#FFFFFF" }}>
                  {/* Optional Price Offer Bar */}
                  {showOfferInput && (
                    <div style={{ display: "flex", gap: 8, marginBottom: 10, padding: "8px 12px", background: "#F9FAFB", borderRadius: 8, border: "1px solid #E5E7EB" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#111827", display: "flex", alignItems: "center", gap: 4 }}>
                        <Tag size={13} /> Attach Price Offer:
                      </span>
                      <input
                        type="number"
                        step="any"
                        placeholder="Offer amount (e.g. 4500)"
                        value={offerAmount}
                        onChange={(e) => setOfferAmount(e.target.value)}
                        style={{ width: 140, padding: "5px 8px", borderRadius: 6, border: "1px solid #D1D5DB", fontSize: 12, outline: "none" }}
                      />
                      <select
                        value={offerCurrency}
                        onChange={(e) => setOfferCurrency(e.target.value)}
                        style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid #D1D5DB", fontSize: 12, background: "#FFFFFF" }}
                      >
                        <option value="USD">USD ($)</option>
                        <option value="ETH">ETH (Ξ)</option>
                        <option value="APT">APT (₳)</option>
                      </select>
                    </div>
                  )}

                  <form onSubmit={handleSendMessage} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <button
                      type="button"
                      onClick={() => setShowOfferInput(!showOfferInput)}
                      title="Attach Price Offer"
                      style={{
                        padding: "8px 12px",
                        background: showOfferInput ? "#111827" : "#F3F4F6",
                        color: showOfferInput ? "#FFFFFF" : "#374151",
                        border: "1px solid #E5E7EB",
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <Tag size={14} /> Offer
                    </button>

                    <input
                      type="text"
                      placeholder={`Message ${activeEmail}...`}
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      style={{
                        flex: 1,
                        padding: "10px 14px",
                        borderRadius: 8,
                        border: "1px solid #D1D5DB",
                        fontSize: 13.5,
                        outline: "none",
                        fontFamily: "var(--font-sans)",
                      }}
                    />

                    <button
                      type="submit"
                      disabled={sending || (!messageText.trim() && !offerAmount)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "10px 18px",
                        background: "#111827",
                        color: "#FFFFFF",
                        border: "none",
                        borderRadius: 8,
                        fontSize: 13.5,
                        fontWeight: 600,
                        cursor: "pointer",
                        fontFamily: "var(--font-sans)",
                      }}
                    >
                      <Send size={15} /> Send
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <EmptyState
                icon={MessageSquare}
                title="No active chat"
                description="Select a contact email from the left sidebar to start chatting."
              />
            )}
          </div>
        </div>
      </div>
    </RoleDashboardLayout>
  );
}
