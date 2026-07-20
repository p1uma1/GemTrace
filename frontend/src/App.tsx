import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./auth/AuthContext";
import { ProtectedRoute } from "./guards/ProtectedRoute";

// Auth pages
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import AccessDeniedPage from "./pages/auth/AccessDeniedPage";

// Onboarding steps
import Step1PersonalDetails from "./pages/onboarding/Step1PersonalDetails";
import Step2Organization    from "./pages/onboarding/Step2Organization";
import Step3Roles           from "./pages/onboarding/Step3Roles";
import Step4Evidence        from "./pages/onboarding/Step4Evidence";
import Step5Agreements      from "./pages/onboarding/Step5Agreements";
import Step6Review          from "./pages/onboarding/Step6Review";

// Participant pages
import CompleteProfilePage    from "./pages/participant/CompleteProfilePage";
import ApplicationStatusPage  from "./pages/participant/ApplicationStatusPage";
import DashboardPage          from "./pages/participant/DashboardPage";

// Admin pages
import AdminParticipantsPage       from "./pages/admin/AdminParticipantsPage";
import AdminParticipantDetailPage  from "./pages/admin/AdminParticipantDetailPage";
import AdminRoleRequestsPage       from "./pages/admin/AdminRoleRequestsPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              fontFamily: "var(--font-sans)",
              fontSize: "14px",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--color-border)",
              backgroundColor: "var(--color-surface)",
              color: "var(--color-text-primary)",
              boxShadow: "var(--shadow-lg)",
            },
          }}
        />
        <Routes>
          {/* Public */}
          <Route path="/login"        element={<LoginPage />} />
          <Route path="/register"     element={<RegisterPage />} />
          <Route path="/access-denied" element={<AccessDeniedPage />} />

          {/* Onboarding — authenticated */}
          <Route path="/onboarding/profile"      element={<ProtectedRoute><Step1PersonalDetails /></ProtectedRoute>} />
          <Route path="/onboarding/organization" element={<ProtectedRoute><Step2Organization /></ProtectedRoute>} />
          <Route path="/onboarding/roles"        element={<ProtectedRoute><Step3Roles /></ProtectedRoute>} />
          <Route path="/onboarding/documents"    element={<ProtectedRoute><Step4Evidence /></ProtectedRoute>} />
          <Route path="/onboarding/agreements"   element={<ProtectedRoute><Step5Agreements /></ProtectedRoute>} />
          <Route path="/onboarding/review"       element={<ProtectedRoute><Step6Review /></ProtectedRoute>} />

          {/* Participant — authenticated */}
          <Route path="/complete-profile"    element={<ProtectedRoute><CompleteProfilePage /></ProtectedRoute>} />
          <Route path="/application-status"  element={<ProtectedRoute><ApplicationStatusPage /></ProtectedRoute>} />
          <Route path="/dashboard"           element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin/participants"     element={<ProtectedRoute requireAdmin><AdminParticipantsPage /></ProtectedRoute>} />
          <Route path="/admin/participants/:id" element={<ProtectedRoute requireAdmin><AdminParticipantDetailPage /></ProtectedRoute>} />
          <Route path="/admin/role-requests"    element={<ProtectedRoute requireAdmin><AdminRoleRequestsPage /></ProtectedRoute>} />

          {/* Default */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
