import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { ROLE_CONFIGS, ROLE_ROUTE_MAP } from "../shared-dashboard";
import { roleRequestApi, participantApi } from "../../api/endpoints";
import { Gem, LogOut, CheckCircle2, Clock, ArrowRight, AlertTriangle } from "lucide-react";

export default function NoRoleDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [roleStatuses, setRoleStatuses] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      roleRequestApi.getMe(),
      participantApi.getMe(),
    ])
      .then(([rrRes, pRes]) => {
        const rrList: any[] = Array.isArray(rrRes.data) ? rrRes.data : [];
        const pList: any[] = Array.isArray(pRes.data?.roleRequests)
          ? pRes.data.roleRequests
          : [];
        const combined = [...rrList, ...pList];

        const statuses: Record<string, string> = {};
        combined.forEach((r) => {
          const roleKey = (r.requestedRole || "").toUpperCase();
          const st = (r.status || "REQUESTED").toUpperCase();
          if (statuses[roleKey] !== "APPROVED") {
            statuses[roleKey] = st;
          }
        });
        setRoleStatuses(statuses);
      })
      .catch((err: any) => {
        console.error("NoRoleDashboard API fetch error:", err);
        const msg =
          err?.response?.data?.error?.message ||
          err?.message ||
          "Failed to fetch profile or role requests.";
        setApiError(msg);
      })
      .finally(() => setLoading(false));
  }, []);

  const roles = Object.entries(ROLE_CONFIGS);
  const approvedRolesCount = Object.values(roleStatuses).filter(
    (st) => st === "APPROVED"
  ).length;

  return (
    <div style={{ minHeight: "100vh", background: "#F8F8F6" }}>
      {/* Simple nav */}
      <nav
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 32px",
          background: "#0D0D0D",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Gem size={18} color="#FFFFFF" />
          <span
            style={{
              color: "#FFFFFF",
              fontSize: 18,
              fontWeight: 700,
              fontFamily: "var(--font-serif)",
            }}
          >
            GemTrace
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span
            style={{
              color: "rgba(255,255,255,0.5)",
              fontSize: 13,
              fontFamily: "var(--font-sans)",
            }}
          >
            {user?.email}
          </span>
          <button
            id="logout-btn"
            onClick={logout}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 16px",
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 6,
              color: "rgba(255,255,255,0.6)",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
            }}
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 880, margin: "0 auto", padding: "60px 24px" }}>
        {apiError && (
          <div
            style={{
              background: "#FEF2F2",
              border: "1px solid #FCA5A5",
              borderRadius: 8,
              padding: "16px 20px",
              marginBottom: 32,
              color: "#991B1B",
              fontFamily: "var(--font-sans)",
              fontSize: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <AlertTriangle size={16} />
              <span><strong>API Warning:</strong> {apiError}</span>
            </div>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: "6px 12px",
                background: "#991B1B",
                color: "#FFF",
                border: "none",
                borderRadius: 4,
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "#18181B",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              color: "#FFFFFF",
            }}
          >
            {approvedRolesCount > 0 ? (
              <CheckCircle2 size={28} />
            ) : (
              <Clock size={28} />
            )}
          </div>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: "#111827",
              fontFamily: "var(--font-serif)",
              margin: "0 0 12px",
              letterSpacing: "-0.02em",
            }}
          >
            {approvedRolesCount > 0
              ? "Your Approved Roles"
              : "Your Account is Approved!"}
          </h1>
          <p
            style={{
              fontSize: 15,
              color: "#6B7280",
              fontFamily: "var(--font-sans)",
              margin: "0 auto",
              maxWidth: 520,
              lineHeight: 1.6,
            }}
          >
            {approvedRolesCount > 0
              ? `You have ${approvedRolesCount} approved role${
                  approvedRolesCount !== 1 ? "s" : ""
                }. Click any approved role card below to access your dashboard.`
              : "You're part of the GemTrace network. Your industry role requests are being reviewed by administrators."}
          </p>
        </div>

        {/* Role cards */}
        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: 40,
              color: "#6B7280",
              fontFamily: "var(--font-sans)",
            }}
          >
            Checking role statuses...
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: 16,
              marginBottom: 40,
            }}
          >
            {roles.map(([key, cfg]) => {
              const status = roleStatuses[key] || "REQUESTED";
              const isApproved = status === "APPROVED";
              const route = ROLE_ROUTE_MAP[key];
              const RoleIcon = cfg.icon;

              return (
                <div
                  key={key}
                  onClick={() => {
                    if (isApproved && route) navigate(route);
                  }}
                  style={{
                    background: "#FFFFFF",
                    border: `1px solid ${isApproved ? "#18181B" : "#EBEBEB"}`,
                    borderRadius: 12,
                    padding: "20px",
                    position: "relative",
                    overflow: "hidden",
                    cursor: isApproved ? "pointer" : "default",
                    boxShadow: isApproved
                      ? "0 4px 12px rgba(0,0,0,0.06)"
                      : "none",
                    transition: "all 150ms ease",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 4,
                      background: cfg.gradient,
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 12,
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
                      <RoleIcon size={20} />
                    </div>
                    {isApproved ? (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          padding: "4px 10px",
                          background: "#18181B",
                          border: "1px solid #18181B",
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 700,
                          color: "#FFFFFF",
                          fontFamily: "var(--font-sans)",
                        }}
                      >
                        <CheckCircle2 size={12} /> Approved
                      </span>
                    ) : (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          padding: "4px 10px",
                          background: "#F4F4F5",
                          border: "1px solid #E4E4E7",
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 700,
                          color: "#52525B",
                          fontFamily: "var(--font-sans)",
                        }}
                      >
                        <Clock size={12} /> Pending
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: "#111827",
                      fontFamily: "var(--font-sans)",
                      marginBottom: 4,
                    }}
                  >
                    {cfg.label}
                  </div>
                  <p
                    style={{
                      fontSize: 12,
                      color: "#6B7280",
                      fontFamily: "var(--font-sans)",
                      lineHeight: 1.5,
                      margin: "0 0 16px",
                    }}
                  >
                    {cfg.description}
                  </p>

                  {isApproved && route && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(route);
                      }}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        width: "100%",
                        padding: "8px 0",
                        background: "#18181B",
                        border: "none",
                        borderRadius: 6,
                        color: "#FFFFFF",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                        fontFamily: "var(--font-sans)",
                      }}
                    >
                      Open Dashboard <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Status info box */}
        <div
          style={{
            background: "#FFFFFF",
            border: "1px solid #EBEBEB",
            borderRadius: 12,
            padding: "24px 28px",
            textAlign: "center",
          }}
        >
          <p
            style={{
              fontSize: 14,
              color: "#374151",
              fontFamily: "var(--font-sans)",
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            Role requests are managed by the GemTrace admin panel. If you recently
            approved a role via the admin panel, refresh this page to access your role dashboard.
          </p>
        </div>
      </div>
    </div>
  );
}
