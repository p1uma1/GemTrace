import React from "react";
import { RoleDashboardLayout, useApprovedRoles } from "../features/shared-dashboard";
import { useAuth } from "../auth/AuthContext";

interface PageLayoutProps {
  children: React.ReactNode;
  /** Max width of the content area. Defaults to container-lg (800px) */
  maxWidth?: string;
  /** If true, no top padding — useful for hero sections */
  flush?: boolean;
}

export default function PageLayout({
  children,
  maxWidth = "var(--container-lg)",
}: PageLayoutProps) {
  const { isAuthenticated } = useAuth();
  const { approvedRoles, loading } = useApprovedRoles();
  const primaryRole = approvedRoles[0] || "MINER";

  // Public / Unauthenticated pages (Landing, Login, Register, Access Denied) — NO SIDEBAR
  if (!isAuthenticated) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#F8F8F6",
          padding: "40px 20px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div style={{ maxWidth, width: "100%", margin: "0 auto" }}>
          {children}
        </div>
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
      roleKey={primaryRole}
      approvedRoles={approvedRoles.length > 0 ? approvedRoles : [primaryRole]}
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
