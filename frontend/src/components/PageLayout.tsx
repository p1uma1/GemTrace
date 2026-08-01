import React from "react";
import RoleDashboardLayout from "../pages/dashboards/RoleDashboardLayout";
import { useApprovedRoles } from "../pages/dashboards/useApprovedRoles";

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
  const { approvedRoles, loading } = useApprovedRoles();
  const primaryRole = approvedRoles[0] || "MINER";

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
