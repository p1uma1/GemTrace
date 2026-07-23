import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./auth/AuthContext";
import { ProtectedRoute } from "./guards/ProtectedRoute";

// Auth pages
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import AccessDeniedPage from "./pages/auth/AccessDeniedPage";



// Participant pages
import CompleteProfilePage    from "./pages/participant/CompleteProfilePage";
import ApplicationStatusPage  from "./pages/participant/ApplicationStatusPage";
import DashboardPage          from "./pages/participant/DashboardPage";

// Admin pages
import AdminParticipantsPage       from "./pages/admin/AdminParticipantsPage";
import AdminParticipantDetailPage  from "./pages/admin/AdminParticipantDetailPage";
import AdminRoleRequestsPage       from "./pages/admin/AdminRoleRequestsPage";

// Stones (Add Gemstone wizard)
import StonesListPage        from "./pages/stones/StonesListPage";
import AddStoneStep1Info     from "./pages/stones/AddStoneStep1Info";
import AddStoneStep2Lab      from "./pages/stones/AddStoneStep2Lab";
import AddStoneStep3Additional from "./pages/stones/AddStoneStep3Additional";
import AddStoneStep4Tracer   from "./pages/stones/AddStoneStep4Tracer";
import AddStoneStep5Preview  from "./pages/stones/AddStoneStep5Preview";
import StoneSuccessPage      from "./pages/stones/StoneSuccessPage";
import StoneDetailPage       from "./pages/stones/StoneDetailPage";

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

      

          {/* Participant — authenticated */}
          <Route path="/complete-profile"    element={<ProtectedRoute><CompleteProfilePage /></ProtectedRoute>} />
          <Route path="/application-status"  element={<ProtectedRoute><ApplicationStatusPage /></ProtectedRoute>} />
          <Route path="/dashboard"           element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin/participants"     element={<ProtectedRoute requireAdmin><AdminParticipantsPage /></ProtectedRoute>} />
          <Route path="/admin/participants/:id" element={<ProtectedRoute requireAdmin><AdminParticipantDetailPage /></ProtectedRoute>} />
          <Route path="/admin/role-requests"    element={<ProtectedRoute requireAdmin><AdminRoleRequestsPage /></ProtectedRoute>} />

{/* Stones — Add Gemstone wizard */}
<Route path="/stones"                  element={<ProtectedRoute><StonesListPage /></ProtectedRoute>} />
<Route path="/stones/new/info"          element={<ProtectedRoute><AddStoneStep1Info /></ProtectedRoute>} />
<Route path="/stones/new/lab"           element={<ProtectedRoute><AddStoneStep2Lab /></ProtectedRoute>} />
<Route path="/stones/new/additional"    element={<ProtectedRoute><AddStoneStep3Additional /></ProtectedRoute>} />
<Route path="/stones/new/tracer"        element={<ProtectedRoute><AddStoneStep4Tracer /></ProtectedRoute>} />
<Route path="/stones/new/preview"       element={<ProtectedRoute><AddStoneStep5Preview /></ProtectedRoute>} />
<Route path="/stones/success"           element={<ProtectedRoute><StoneSuccessPage /></ProtectedRoute>} />
<Route path="/stones/:id"               element={<ProtectedRoute><StoneDetailPage /></ProtectedRoute>} />

          {/* Default */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
