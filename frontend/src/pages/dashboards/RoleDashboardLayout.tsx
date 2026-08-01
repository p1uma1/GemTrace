import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { ROLE_CONFIGS, ROLE_ROUTE_MAP } from "./roleConfig";
import toast from "react-hot-toast";

interface Props {
  roleKey: string;
  approvedRoles: string[];
  children: React.ReactNode;
}

export default function RoleDashboardLayout({ roleKey, approvedRoles, children }: Props) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const config = ROLE_CONFIGS[roleKey];

  if (!config) return null;

  const otherRoles = approvedRoles.filter((r) => r !== roleKey);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F8F8F6" }}>
      {/* ── Sidebar ── */}
      <aside
        style={{
          width: 248,
          background: "#0D0D0D",
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
          position: "sticky",
          top: 0,
          height: "100vh",
          overflowY: "auto",
          scrollbarWidth: "none",
        }}
      >
        {/* Logo */}
        <div
          style={{
            padding: "22px 20px 18px",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <span
            style={{
              color: "#FFFFFF",
              fontSize: 17,
              fontWeight: 700,
              fontFamily: "var(--font-serif)",
              letterSpacing: "-0.01em",
            }}
          >
            💎 GemTrace
          </span>
        </div>

        {/* Role badge */}
        <div
          style={{
            padding: "14px 16px",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 12px",
              background: `rgba(${hexToRgb(config.colorHex)}, 0.12)`,
              borderRadius: 8,
              border: `1px solid rgba(${hexToRgb(config.colorHex)}, 0.3)`,
            }}
          >
            <span style={{ fontSize: 22, lineHeight: 1 }}>{config.icon}</span>
            <div>
              <div
                style={{
                  color: config.color,
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  fontFamily: "var(--font-sans)",
                }}
              >
                Active Role
              </div>
              <div
                style={{
                  color: "#FFFFFF",
                  fontSize: 14,
                  fontWeight: 600,
                  fontFamily: "var(--font-sans)",
                }}
              >
                {config.label}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ padding: "10px 10px", flex: 1 }}>
          {config.navItems.map((item) => {
            const isActive = location.pathname === item.path && item.path !== "#";
            const isDisabled = item.disabled;

            return (
              <button
                key={item.label}
                onClick={() => {
                  if (isDisabled) {
                    toast("This feature is coming soon!", { icon: "🚧" });
                    return;
                  }
                  navigate(item.path);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                  width: "100%",
                  padding: "9px 10px",
                  background: isActive
                    ? `rgba(${hexToRgb(config.colorHex)}, 0.18)`
                    : "transparent",
                  border: "none",
                  borderRadius: 6,
                  color: isActive
                    ? config.color
                    : isDisabled
                    ? "rgba(255,255,255,0.22)"
                    : "rgba(255,255,255,0.62)",
                  fontSize: 13.5,
                  fontWeight: isActive ? 600 : 400,
                  cursor: isDisabled ? "not-allowed" : "pointer",
                  textAlign: "left",
                  marginBottom: 1,
                  transition: "all 150ms ease",
                  fontFamily: "var(--font-sans)",
                  position: "relative",
                }}
              >
                {isActive && (
                  <span
                    style={{
                      position: "absolute",
                      left: 0,
                      top: "50%",
                      transform: "translateY(-50%)",
                      width: 3,
                      height: 18,
                      borderRadius: 2,
                      background: config.color,
                    }}
                  />
                )}
                <span
                  style={{ fontSize: 15, width: 22, textAlign: "center", flexShrink: 0 }}
                >
                  {item.icon}
                </span>
                {item.label}
                {isDisabled && (
                  <span
                    style={{
                      marginLeft: "auto",
                      fontSize: 9,
                      color: "rgba(255,255,255,0.2)",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      fontWeight: 600,
                    }}
                  >
                    Soon
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Role switcher */}
        {otherRoles.length > 0 && (
          <div
            style={{
              padding: "14px 16px",
              borderTop: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div
              style={{
                color: "rgba(255,255,255,0.3)",
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                fontWeight: 600,
                marginBottom: 8,
                fontFamily: "var(--font-sans)",
              }}
            >
              Switch Role
            </div>
            {otherRoles.map((role) => {
              const rc = ROLE_CONFIGS[role];
              if (!rc) return null;
              return (
                <button
                  key={role}
                  onClick={() => navigate(ROLE_ROUTE_MAP[role] || "/dashboard")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    width: "100%",
                    padding: "8px 10px",
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 6,
                    color: "rgba(255,255,255,0.55)",
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: "pointer",
                    textAlign: "left",
                    marginBottom: 4,
                    fontFamily: "var(--font-sans)",
                    transition: "all 150ms ease",
                  }}
                >
                  <span style={{ fontSize: 14 }}>{rc.icon}</span>
                  <span>{rc.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* User info + logout */}
        <div
          style={{
            padding: "14px 16px",
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 10,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: config.color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFF",
                fontWeight: 700,
                fontSize: 13,
                flexShrink: 0,
              }}
            >
              {user?.email?.[0]?.toUpperCase() ?? "?"}
            </div>
            <div style={{ overflow: "hidden", minWidth: 0 }}>
              <div
                style={{
                  color: "#FFFFFF",
                  fontSize: 13,
                  fontWeight: 500,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontFamily: "var(--font-sans)",
                }}
              >
                {user?.firstName
                  ? `${user.firstName} ${user.lastName ?? ""}`
                  : user?.email?.split("@")[0] ?? "User"}
              </div>
              <div
                style={{
                  color: "rgba(255,255,255,0.35)",
                  fontSize: 11,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontFamily: "var(--font-sans)",
                }}
              >
                {user?.email}
              </div>
            </div>
          </div>
          <button
            id="logout-btn"
            onClick={logout}
            style={{
              width: "100%",
              padding: "8px 0",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.09)",
              borderRadius: 6,
              color: "rgba(255,255,255,0.42)",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
              transition: "all 150ms ease",
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main style={{ flex: 1, overflowY: "auto", minHeight: "100vh" }}>
        {children}
      </main>
    </div>
  );
}

/** Convert a 6-char hex string to "R, G, B" for use in rgba() */
function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}
