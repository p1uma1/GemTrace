import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { roleRequestApi, participantApi } from "../../api/endpoints";
import { ROLE_ROUTE_MAP } from "../../features/shared-dashboard";

/**
 * Smart dashboard router — detects the user's primary approved role
 * and redirects to the appropriate role-specific dashboard.
 * Displays explicit error details if any API request fails.
 */
export default function DashboardPage() {
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

        const approvedRoles = Array.from(
          new Set(
            combined
              .filter(
                (r) => (r.status || "").toUpperCase() === "APPROVED"
              )
              .map((r) => (r.requestedRole || "").toUpperCase())
          )
        );

        if (approvedRoles.length === 0) {
          navigate("/dashboard/no-role", { replace: true });
        } else {
          const primaryRole = approvedRoles[0];
          const target = ROLE_ROUTE_MAP[primaryRole] ?? "/dashboard/no-role";
          navigate(target, { replace: true });
        }
      })
      .catch((err: any) => {
        console.error("Dashboard router API error:", err);
        const message =
          err?.response?.data?.error?.message ||
          err?.message ||
          "Failed to fetch profile or role requests from backend.";
        setErrorMsg(message);
      });
  }, [navigate]);

  if (errorMsg) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          padding: 24,
          background: "#F8F8F6",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
        <h2
          style={{
            fontSize: 20,
            fontWeight: 700,
            color: "#DC2626",
            fontFamily: "var(--font-serif)",
            margin: "0 0 8px",
          }}
        >
          Backend API Error
        </h2>
        <p
          style={{
            fontSize: 14,
            color: "#374151",
            fontFamily: "var(--font-sans)",
            maxWidth: 480,
            margin: "0 0 20px",
            lineHeight: 1.5,
          }}
        >
          {errorMsg}
        </p>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: "10px 20px",
            background: "#111827",
            color: "#FFFFFF",
            border: "none",
            borderRadius: 6,
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "var(--font-sans)",
          }}
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        gap: 12,
        background: "#F8F8F6",
      }}
    >
      <span style={{ fontSize: 32 }}>💎</span>
      <p
        style={{
          color: "#6B7280",
          fontFamily: "var(--font-sans)",
          fontSize: 14,
        }}
      >
        Loading your dashboard…
      </p>
    </div>
  );
}
