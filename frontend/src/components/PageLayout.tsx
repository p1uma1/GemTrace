import React from "react";
import { Link } from "react-router-dom";
import { RoleDashboardLayout, useActiveRole } from "../features/shared-dashboard";
import { useAuth } from "../auth/AuthContext";
import { Gem, LogOut } from "lucide-react";

interface PageLayoutProps {
  children: React.ReactNode;
  /** Max width of the content area. Defaults to container-lg (800px) */
  maxWidth?: string;
  /** If true, no top padding — useful for hero sections */
  flush?: boolean;
  /** If true, hides the sidebar & dashboard shell */
  hideSidebar?: boolean;
}

export default function PageLayout({
  children,
  maxWidth = "var(--container-lg)",
  hideSidebar = false,
}: PageLayoutProps) {
  const { isAuthenticated, user, logout } = useAuth();
  const { activeRole, approvedRoles, loading } = useActiveRole();

  // Pages with no sidebar (unauthenticated pages OR explicit hideSidebar pages like Onboarding & Application Status)
  if (!isAuthenticated || hideSidebar) {
    return (
      <div style={{ minHeight: "100vh", background: "#F8F8F6", display: "flex", flexDirection: "column" }}>
        {isAuthenticated && (
          <header
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "16px 32px",
              background: "#FFFFFF",
              borderBottom: "1px solid var(--color-border, #E5E5E5)",
            }}
          >
            <Link to="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
              <Gem size={20} color="#111827" />
              <span
                style={{
                  color: "#111827",
                  fontSize: 18,
                  fontWeight: 700,
                  fontFamily: "var(--font-serif)",
                }}
              >
                GemTrace
              </span>
            </Link>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              {user?.email && (
                <span
                  style={{
                    color: "#6B7280",
                    fontSize: 13,
                    fontFamily: "var(--font-sans)",
                  }}
                >
                  {user.email}
                </span>
              )}
              <button
                id="logout-btn"
                onClick={logout}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 14px",
                  background: "#F4F4F5",
                  border: "1px solid #E4E4E7",
                  borderRadius: 6,
                  color: "#374151",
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
          </header>
        )}
        <main style={{ flex: 1, padding: "40px 20px" }}>
          <div style={{ maxWidth, width: "100%", margin: "0 auto" }}>
            {children}
          </div>
        </main>
      </div>
    );
  }

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "#F8F8F6",
        }}
      >
        <span
          style={{
            color: "#6B7280",
            fontFamily: "var(--font-sans)",
            fontSize: 14,
          }}
        >
          Loading…
        </span>
      </div>
    );
  }

  // Authenticated pages — render inside RoleDashboardLayout with sidebar
  return (
    <RoleDashboardLayout
      roleKey={activeRole}
      approvedRoles={approvedRoles.length > 0 ? approvedRoles : [activeRole]}
    >
      <div
        style={{
          padding: "32px 40px",
          maxWidth,
          margin: "0 auto",
          width: "100%",
        }}
      >
        {children}
      </div>
    </RoleDashboardLayout>
  );
}
