import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

interface Props {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export function ProtectedRoute({ children, requireAdmin: adminOnly = false }: Props) {
  const { isAuthenticated, isLoading, isAdmin, user,participantStatus, isParticipantLoading } = useAuth();
  const location = useLocation();
  
  if (isLoading || (isAuthenticated && isParticipantLoading)) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <p>Loading...</p>
      </div>
    );
  }
  console.log("user data",user)

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (adminOnly) {
    if (!isAdmin()) return <Navigate to="/access-denied" replace />;
    return <>{children}</>;
  }

  const path = location.pathname;
  const isOnboardingRoute = path.startsWith("/onboarding") || path === "/complete-profile";
  const isStatusRoute = path === "/application-status";

  const isIncomplete = !participantStatus || participantStatus === "NOT_FOUND" || participantStatus === "PROFILE_INCOMPLETE";
  const isNeedsInfo = participantStatus === "MORE_INFORMATION_REQUIRED";
  const isPendingReview = participantStatus === "REVIEW_PENDING";
  const isApproved = participantStatus === "APPROVED";

  // 1. If participant profile is incomplete:
  if (isIncomplete) {
    if (!isOnboardingRoute) {
      return <Navigate to="/onboarding/profile" replace />;
    }
    return <>{children}</>;
  }

  // 2. If application requires more information:
  if (isNeedsInfo) {
    if (!isOnboardingRoute && !isStatusRoute) {
      return <Navigate to="/application-status" replace />;
    }
    return <>{children}</>;
  }

  // 3. If application is under review:
  if (isPendingReview) {
    if (!isStatusRoute) {
      return <Navigate to="/application-status" replace />;
    }
    return <>{children}</>;
  }

  // 3. If application is rejected, suspended, or revoked:
  if (["REJECTED", "SUSPENDED", "REVOKED"].includes(participantStatus || "")) {
    if (!isStatusRoute) {
      return <Navigate to="/application-status" replace />;
    }
    return <>{children}</>;
  }

  // 4. If application is APPROVED:
  if (isApproved) {
    if (isOnboardingRoute) {
      return <Navigate to="/dashboard" replace />;
    }
    return <>{children}</>;
  }

  return <>{children}</>;
}
