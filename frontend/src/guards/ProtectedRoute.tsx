import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { participantApi } from "../api/endpoints";

interface Props {
  children: React.ReactNode;
  requireAdmin?: boolean;
  /** If true, redirects to onboarding when the user has no Participant profile yet */
  requireProfile?: boolean;
}

export function ProtectedRoute({ children, requireAdmin: adminOnly = false, requireProfile = false }: Props) {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();
  const location = useLocation();
  const [profileChecked, setProfileChecked] = useState(!requireProfile);
  const [hasProfile, setHasProfile] = useState(true);

  useEffect(() => {
    if (!requireProfile || !isAuthenticated) return;
    let cancelled = false;
    participantApi
      .getMe()
      .then(() => { if (!cancelled) setHasProfile(true); })
      .catch(() => { if (!cancelled) setHasProfile(false); })
      .finally(() => { if (!cancelled) setProfileChecked(true); });
    return () => { cancelled = true; };
  }, [requireProfile, isAuthenticated]);

  if (isLoading || (requireProfile && isAuthenticated && !profileChecked)) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin()) return <Navigate to="/access-denied" replace />;
  if (requireProfile && !hasProfile) {
    return <Navigate to="/onboarding/profile" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}
