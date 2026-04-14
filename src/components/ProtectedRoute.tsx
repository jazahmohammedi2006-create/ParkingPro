import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const ProtectedRoute: React.FC<{ adminOnly?: boolean; employeeOnly?: boolean }> = ({ adminOnly = false, employeeOnly = false }) => {
  const { user, isAdmin, isEmployee, loading } = useAuth();

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  if (!user) return <Navigate to="/login" replace />;

  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  if (employeeOnly && !isEmployee) return <Navigate to="/" replace />;

  return <Outlet />;
};
