import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./auth/AuthContext";
import { ProtectedRoute } from "./guards/ProtectedRoute";

// Pages
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import AccessDeniedPage from "./pages/auth/AccessDeniedPage";
import CompleteProfilePage from "./pages/participant/CompleteProfilePage";
import ApplicationStatusPage from "./pages/participant/ApplicationStatusPage";
import DashboardPage from "./pages/participant/DashboardPage";
import AdminParticipantsPage from "./pages/admin/AdminParticipantsPage";
import AdminParticipantDetailPage from "./pages/admin/AdminParticipantDetailPage";
import AdminRoleRequestsPage from "./pages/admin/AdminRoleRequestsPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ style: { background: "#1e293b", color: "#e2e8f0", border: "1px solid rgba(255,255,255,0.1)" } }} />
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/access-denied" element={<AccessDeniedPage />} />

          {/* Authenticated participant routes */}
          <Route path="/complete-profile" element={<ProtectedRoute><CompleteProfilePage /></ProtectedRoute>} />
          <Route path="/application-status" element={<ProtectedRoute><ApplicationStatusPage /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

          {/* Admin routes */}
          <Route path="/admin/participants" element={<ProtectedRoute requireAdmin><AdminParticipantsPage /></ProtectedRoute>} />
          <Route path="/admin/participants/:id" element={<ProtectedRoute requireAdmin><AdminParticipantDetailPage /></ProtectedRoute>} />
          <Route path="/admin/role-requests" element={<ProtectedRoute requireAdmin><AdminRoleRequestsPage /></ProtectedRoute>} />

          {/* Default */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
