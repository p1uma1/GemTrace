import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../auth/AuthContext";
import { ROLE_CONFIGS, ROLE_ROUTE_MAP } from "../config/roleConfig";
import { Gem, LogOut } from "lucide-react";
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

  const RoleIcon = config.icon;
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
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Gem size={18} color="#FFFFFF" />
          <span
            style={{
              color: "#FFFFFF",
              fontSize: 17,
              fontWeight: 700,
              fontFamily: "var(--font-serif)",
              letterSpacing: "-0.01em",
            }}
          >
            GemTrace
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
              background: "rgba(255,255,255,0.06)",
              borderRadius: 8,
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 6,
                background: "rgba(255,255,255,0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <RoleIcon size={16} color="#FFFFFF" />
            </div>
            <div>
              <div
                style={{
                  color: "rgba(255,255,255,0.45)",
                  fontSize: 9,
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
                  fontSize: 13.5,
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
            const isActive =
              (location.pathname === item.path && item.path !== "#") ||
              (item.path === "/stones" && location.pathname.startsWith("/stones"));
            const isDisabled = item.disabled;
            const ItemIcon = item.icon;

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
                  gap: 10,
                  width: "100%",
                  padding: "9px 10px",
                  background: isActive
                    ? "rgba(255,255,255,0.12)"
                    : "transparent",
                  border: "none",
                  borderRadius: 6,
                  color: isActive
                    ? "#FFFFFF"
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
                      background: "#FFFFFF",
                    }}
                  />
                )}
                <ItemIcon size={16} style={{ flexShrink: 0 }} />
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
              const SwitcherIcon = rc.icon;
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
                  <SwitcherIcon size={14} />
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
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.18)",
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
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              width: "100%",
              padding: "8px 0",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.09)",
              borderRadius: 6,
              color: "rgba(255,255,255,0.52)",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
              transition: "all 150ms ease",
            }}
          >
            <LogOut size={14} />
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
