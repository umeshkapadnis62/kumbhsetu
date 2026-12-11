import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterFamilyPage } from '../pages/RegisterFamilyPage';
import { QrVerificationPage } from '../pages/QrVerificationPage';
import { MapPage } from '../pages/MapPage';
import { SafetyGuidePage } from '../pages/SafetyGuidePage';
import { AnnouncementsPage } from '../pages/AnnouncementsPage';
import { LostAndFoundPage } from '../pages/LostAndFoundPage';
import { PrivacyPage } from '../pages/PrivacyPage';
import { TermsPage } from '../pages/TermsPage';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { FamilyHeadDashboard } from '../dashboards/FamilyHeadDashboard';
import { VisitorDashboard } from '../dashboards/VisitorDashboard';
import { SuperAdminDashboard } from '../dashboards/SuperAdminDashboard';
import { DepartmentAdminDashboard } from '../dashboards/DepartmentAdminDashboard';
import { OfficerDashboard } from '../dashboards/OfficerDashboard';

// Protected Route Guard
const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  allowedRoles?: string[];
}> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="text-center py-16 text-slate-400 text-xs">Authenticating session...</div>;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user.role !== 'SUPER_ADMIN' && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard/visitor" replace />;
  }

  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register-family" element={<RegisterFamilyPage />} />
      <Route path="/verify-qr/:token" element={<QrVerificationPage />} />
      <Route path="/verify/:token" element={<QrVerificationPage />} />
      <Route path="/map" element={<MapPage />} />
      <Route path="/lost-and-found" element={<LostAndFoundPage />} />
      <Route path="/safety-guide" element={<SafetyGuidePage />} />
      <Route path="/announcements" element={<AnnouncementsPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />

      {/* Role-Based Dashboards */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="super-admin"
          element={
            <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
              <SuperAdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="department"
          element={
            <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'DEPARTMENT_ADMIN']}>
              <DepartmentAdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="officer"
          element={
            <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'SECURITY_OFFICER', 'VOLUNTEER']}>
              <OfficerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="family-head"
          element={
            <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'FAMILY_HEAD']}>
              <FamilyHeadDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="visitor" element={<VisitorDashboard />} />
        <Route index element={<Navigate to="visitor" replace />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
