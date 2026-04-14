import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { SearchProvider } from './contexts/SearchContext';
import { ReservationProvider } from './contexts/ReservationContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { VehicleProvider } from './contexts/VehicleContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { CMSPage } from './pages/CMSPage';
import { ReservationsPage } from './pages/ReservationsPage';
import { HistoryPage } from './pages/HistoryPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import VehiclesPage from './pages/VehiclesPage';
import { BillingPage } from './pages/BillingPage';
import { SettingsPage } from './pages/SettingsPage';
import { Dashboard } from './pages/Dashboard';
import { Layout } from './components/Layout';
import { PortalSelection } from './pages/PortalSelection';

export default function App() {
  return (
    <AuthProvider>
      <VehicleProvider>
        <NotificationProvider>
          <ReservationProvider>
            <SearchProvider>
              <Router>
                <Routes>
                  <Route path="/login" element={<PortalSelection />} />
                  <Route path="/login/admin" element={<LoginPage role="admin" title="Admin Control" />} />
                  <Route path="/login/employee" element={<LoginPage role="employee" title="Staff Portal" />} />
                  <Route path="/login/user" element={<LoginPage role="user" title="User Access" />} />
                  <Route element={<ProtectedRoute />}>
                    <Route element={<Layout />}>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/find" element={<Dashboard />} />
                      <Route path="/reservations" element={<ReservationsPage />} />
                      <Route path="/history" element={<HistoryPage />} />
                      <Route path="/analytics" element={<AnalyticsPage />} />
                      <Route path="/vehicles" element={<VehiclesPage />} />
                      <Route path="/billing" element={<BillingPage />} />
                      <Route path="/settings" element={<SettingsPage />} />
                      <Route element={<ProtectedRoute adminOnly />}>
                        <Route path="/cms" element={<CMSPage />} />
                      </Route>
                    </Route>
                  </Route>
                </Routes>
              </Router>
            </SearchProvider>
          </ReservationProvider>
        </NotificationProvider>
      </VehicleProvider>
    </AuthProvider>
  );
}
