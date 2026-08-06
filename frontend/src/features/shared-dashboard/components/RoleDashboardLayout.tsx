import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../auth/AuthContext";
import { ROLE_CONFIGS, ROLE_ROUTE_MAP } from "../config/roleConfig";
import {
  Gem,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface Props {
  roleKey: string;
  approvedRoles: string[];
  children: React.ReactNode;
}

export default function RoleDashboardLayout({ roleKey, approvedRoles, children }: Props) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    if (roleKey) {
      localStorage.setItem("activeRole", roleKey);
    }
  }, [roleKey]);

  const config = ROLE_CONFIGS[roleKey];
  if (!config) return null;

  const RoleIcon = config.icon;
  const otherRoles = approvedRoles.filter((r) => r !== roleKey);

  const sidebarWidth = isCollapsed ? 68 : 240;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F8F9FA" }}>
      {/* ── Light Collapsible Sidebar ── */}
      <aside
        style={{
          width: sidebarWidth,
          background: "#FFFFFF",
          borderRight: "1px solid #E5E7EB",
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
          position: "sticky",
          top: 0,
          height: "100vh",
          overflowY: "auto",
          overflowX: "hidden",
          scrollbarWidth: "none",
          transition: "width 200ms ease",
          boxShadow: "1px 0 3px rgba(0,0,0,0.02)",
        }}
      >
        {/* Logo & Collapse Toggle */}
        <div
          style={{
            padding: isCollapsed ? "18px 12px" : "18px 16px",
            borderBottom: "1px solid #F3F4F6",
            display: "flex",
            alignItems: "center",
            justifyContent: isCollapsed ? "center" : "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: "#111827",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                flexShrink: 0,
              }}
            >
              <Gem size={17} />
            </div>

            {!isCollapsed && (
              <span
                style={{
                  color: "#111827",
                  fontSize: 17,
                  fontWeight: 700,
                  fontFamily: "var(--font-serif)",
                  letterSpacing: "-0.01em",
                  whiteSpace: "nowrap",
                }}
              >
                GemTrace
              </span>
            )}
          </div>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 26,
              height: 26,
              borderRadius: 6,
              background: "#F3F4F6",
              border: "1px solid #E5E7EB",
              color: "#374151",
              cursor: "pointer",
              transition: "all 150ms ease",
            }}
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Active Role Badge */}
        <div
          style={{
            padding: isCollapsed ? "12px 10px" : "12px 14px",
            borderBottom: "1px solid #F3F4F6",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: isCollapsed ? "center" : "flex-start",
              gap: 10,
              padding: isCollapsed ? "8px" : "8px 10px",
              background: "#F9FAFB",
              borderRadius: 8,
              border: "1px solid #F3F4F6",
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 6,
                background: "#111827",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <RoleIcon size={15} />
            </div>

            {!isCollapsed && (
              <div style={{ minWidth: 0, overflow: "hidden" }}>
                <div
                  style={{
                    color: "#9CA3AF",
                    fontSize: 9,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    fontFamily: "var(--font-sans)",
                  }}
                >
                  Active Role
                </div>
                <div
                  style={{
                    color: "#111827",
                    fontSize: 13,
                    fontWeight: 600,
                    fontFamily: "var(--font-sans)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {config.label}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <nav style={{ padding: "10px 8px", flex: 1 }}>
          {config.navItems.map((item) => {
            const isStonesNew = location.pathname.startsWith("/stones/new");
            let isActive = false;

            if (item.path === "/stones/new/info") {
              isActive = isStonesNew;
            } else if (item.path === "/stones") {
              isActive =
                (location.pathname === "/stones" || (location.pathname.startsWith("/stones/") && !isStonesNew));
            } else if (item.path === "/marketplace") {
              isActive = location.pathname.startsWith("/marketplace");
            } else if (item.path === "/messages") {
              isActive = location.pathname.startsWith("/messages");
            } else {
              isActive = location.pathname === item.path && item.path !== "#";
            }

            const ItemIcon = item.icon;

            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                title={isCollapsed ? item.label : undefined}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: isCollapsed ? "center" : "flex-start",
                  gap: 10,
                  width: "100%",
                  padding: isCollapsed ? "10px" : "9px 12px",
                  background: isActive ? "#F3F4F6" : "transparent",
                  border: "none",
                  borderRadius: 7,
                  color: isActive ? "#111827" : "#4B5563",
                  fontSize: 13.5,
                  fontWeight: isActive ? 600 : 400,
                  cursor: "pointer",
                  textAlign: "left",
                  marginBottom: 2,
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
                      borderRadius: "0 2px 2px 0",
                      background: "#111827",
                    }}
                  />
                )}
                <ItemIcon size={17} style={{ flexShrink: 0 }} />
                {!isCollapsed && <span style={{ whiteSpace: "nowrap" }}>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Role Switcher */}
        {otherRoles.length > 0 && !isCollapsed && (
          <div
            style={{
              padding: "12px 14px",
              borderTop: "1px solid #F3F4F6",
            }}
          >
            <div
              style={{
                color: "#9CA3AF",
                fontSize: 9.5,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                fontWeight: 700,
                marginBottom: 6,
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
                  onClick={() => {
                    localStorage.setItem("activeRole", role);
                    navigate(ROLE_ROUTE_MAP[role] || "/dashboard");
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    width: "100%",
                    padding: "7px 10px",
                    background: "#F9FAFB",
                    border: "1px solid #E5E7EB",
                    borderRadius: 6,
                    color: "#374151",
                    fontSize: 12.5,
                    fontWeight: 500,
                    cursor: "pointer",
                    textAlign: "left",
                    marginBottom: 4,
                    fontFamily: "var(--font-sans)",
                    transition: "all 150ms ease",
                  }}
                >
                  <SwitcherIcon size={13} />
                  <span style={{ whiteSpace: "nowrap" }}>{rc.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* User Info & Logout */}
        <div
          style={{
            padding: isCollapsed ? "12px 8px" : "14px 14px",
            borderTop: "1px solid #F3F4F6",
          }}
        >
          {!isCollapsed ? (
            <>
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
                    background: "#111827",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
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
                      color: "#111827",
                      fontSize: 13,
                      fontWeight: 600,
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
                      color: "#6B7280",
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
                  background: "#F9FAFB",
                  border: "1px solid #E5E7EB",
                  borderRadius: 6,
                  color: "#374151",
                  fontSize: 12.5,
                  fontWeight: 500,
                  cursor: "pointer",
                  fontFamily: "var(--font-sans)",
                  transition: "all 150ms ease",
                }}
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </>
          ) : (
            <button
              onClick={logout}
              title="Sign Out"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                padding: "10px 0",
                background: "#F9FAFB",
                border: "1px solid #E5E7EB",
                borderRadius: 6,
                color: "#374151",
                cursor: "pointer",
              }}
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>

      {/* ── Main Content Area ── */}
      <main style={{ flex: 1, overflowY: "auto", minHeight: "100vh" }}>
        {children}
      </main>
    </div>
  );
}
