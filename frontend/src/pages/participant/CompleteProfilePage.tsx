import React from "react";
import { Navigate } from "react-router-dom";

/**
 * CompleteProfilePage is replaced by the multi-step onboarding flow.
 * Redirect to Step 1 of onboarding.
 */
export default function CompleteProfilePage() {
  return <Navigate to="/onboarding/profile" replace />;
}
