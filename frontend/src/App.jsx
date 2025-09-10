import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./features/auth/LoginPage";
import RegisterPage from "./features/auth/RegisterPage";
import Dashboard from "./features/dashboard/DashboardPage";
import AuthProvider from "./features/auth/AuthProvider";
import CorporateProvider from "./features/corporate/CorporateProvider";
import QuickMessageProvider from "./features/quickMessage/QuickMessageProvider";
import DashboardProvider from "./features/dashboard/providers/DashboardProvider";
import NotFoundPage from "./404Page";
import { useDataSync } from "./useDataSync";

function AppContent() {
  useDataSync();
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<PrivateRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

import PrivateRoute from "./features/auth/PrivateRoute";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CorporateProvider>
          <DashboardProvider>
            <QuickMessageProvider>
              <AppContent />
              </QuickMessageProvider>
          </DashboardProvider>
        </CorporateProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
