import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./auth/AuthContext";
import { ProtectedRoute } from "./guards/ProtectedRoute";

// Auth pages
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import AccessDeniedPage from "./pages/auth/AccessDeniedPage";
import LandingPage from "./pages/LandingPage";

// Participant pages
import CompleteProfilePage from "./pages/participant/CompleteProfilePage";
import ApplicationStatusPage from "./pages/participant/ApplicationStatusPage";
import DashboardPage from "./pages/participant/DashboardPage";

// Onboarding multi-step wizard
import Step1PersonalDetails from "./pages/onboarding/Step1PersonalDetails";
import Step2Organization from "./pages/onboarding/Step2Organization";
import Step3Roles from "./pages/onboarding/Step3Roles";
import Step4Evidence from "./pages/onboarding/Step4Evidence";
import Step5Agreements from "./pages/onboarding/Step5Agreements";
import Step6Review from "./pages/onboarding/Step6Review";

// Admin pages
import AdminParticipantsPage from "./pages/admin/AdminParticipantsPage";
import AdminParticipantDetailPage from "./pages/admin/AdminParticipantDetailPage";
import AdminRoleRequestsPage from "./pages/admin/AdminRoleRequestsPage";

// Stones (Add Gemstone wizard)
import StonesListPage from "./pages/stones/StonesListPage";
import AddStoneStep1Info from "./pages/stones/AddStoneStep1Info";
import AddStoneStep2Lab from "./pages/stones/AddStoneStep2Lab";
import AddStoneStep3Additional from "./pages/stones/AddStoneStep3Additional";
import AddStoneStep4Tracer from "./pages/stones/AddStoneStep4Tracer";
import AddStoneStep5Preview from "./pages/stones/AddStoneStep5Preview";
import StoneSuccessPage from "./pages/stones/StoneSuccessPage";
import StoneDetailPage from "./pages/stones/StoneDetailPage";

// Modular Role Dashboards & Feature Domains
import { MinerDashboard } from "./features/miner";
import { GemLabDashboard } from "./features/gem-lab";
import { TraderDashboard, MarketplacePage } from "./features/trader";
import { JewellerDashboard } from "./features/jeweller";
import { CutterDashboard } from "./features/cutter";
import { RetailerDashboard } from "./features/retailer";
import { TreaterDashboard } from "./features/treater";
import { WatchmakerDashboard } from "./features/watchmaker";
import { NoRoleDashboard } from "./features/no-role";
import MessagesPage from "./pages/MessagesPage";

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
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/access-denied" element={<AccessDeniedPage />} />

          {/* Participant — authenticated */}
          <Route path="/complete-profile" element={<ProtectedRoute><CompleteProfilePage /></ProtectedRoute>} />
          <Route path="/application-status" element={<ProtectedRoute><ApplicationStatusPage /></ProtectedRoute>} />

          {/* Smart dashboard router → redirects to role-specific dashboard */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

          {/* Role-specific dashboards */}
          <Route path="/dashboard/miner"      element={<ProtectedRoute><MinerDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/gem-lab"    element={<ProtectedRoute><GemLabDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/trader"     element={<ProtectedRoute><TraderDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/jeweller"   element={<ProtectedRoute><JewellerDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/cutter"     element={<ProtectedRoute><CutterDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/retailer"   element={<ProtectedRoute><RetailerDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/treater"    element={<ProtectedRoute><TreaterDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/watchmaker" element={<ProtectedRoute><WatchmakerDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/no-role"    element={<ProtectedRoute><NoRoleDashboard /></ProtectedRoute>} />

          {/* Trader marketplace */}
          <Route path="/marketplace" element={<ProtectedRoute><MarketplacePage /></ProtectedRoute>} />

          {/* Messages hub */}
          <Route path="/messages" element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />

          {/* Onboarding steps */}
          <Route path="/onboarding/profile"      element={<ProtectedRoute><Step1PersonalDetails /></ProtectedRoute>} />
          <Route path="/onboarding/organization" element={<ProtectedRoute><Step2Organization /></ProtectedRoute>} />
          <Route path="/onboarding/roles"        element={<ProtectedRoute><Step3Roles /></ProtectedRoute>} />
          <Route path="/onboarding/documents"    element={<ProtectedRoute><Step4Evidence /></ProtectedRoute>} />
          <Route path="/onboarding/agreements"   element={<ProtectedRoute><Step5Agreements /></ProtectedRoute>} />
          <Route path="/onboarding/review"       element={<ProtectedRoute><Step6Review /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin/participants"     element={<ProtectedRoute requireAdmin><AdminParticipantsPage /></ProtectedRoute>} />
          <Route path="/admin/participants/:id" element={<ProtectedRoute requireAdmin><AdminParticipantDetailPage /></ProtectedRoute>} />
          <Route path="/admin/role-requests"    element={<ProtectedRoute requireAdmin><AdminRoleRequestsPage /></ProtectedRoute>} />

          {/* Stones — Add Gemstone wizard */}
          <Route path="/stones"               element={<ProtectedRoute><StonesListPage /></ProtectedRoute>} />
          <Route path="/stones/new/info"      element={<ProtectedRoute><AddStoneStep1Info /></ProtectedRoute>} />
          <Route path="/stones/new/lab"       element={<ProtectedRoute><AddStoneStep2Lab /></ProtectedRoute>} />
          <Route path="/stones/new/additional" element={<ProtectedRoute><AddStoneStep3Additional /></ProtectedRoute>} />
          <Route path="/stones/new/tracer"    element={<ProtectedRoute><AddStoneStep4Tracer /></ProtectedRoute>} />
          <Route path="/stones/new/preview"   element={<ProtectedRoute><AddStoneStep5Preview /></ProtectedRoute>} />
          <Route path="/stones/success"       element={<ProtectedRoute><StoneSuccessPage /></ProtectedRoute>} />
          <Route path="/stones/:id"           element={<ProtectedRoute><StoneDetailPage /></ProtectedRoute>} />

          {/* Default */}
          <Route path="/" element={<LandingPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
