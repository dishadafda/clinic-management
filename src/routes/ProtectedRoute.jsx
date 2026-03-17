import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login but save the attempted url
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const role = user?.role;
  if (allowedRoles?.length && (!role || !allowedRoles.includes(role))) {
    // Redirect based on role if they try to access an unauthorized page
    switch (role) {
      case 'admin': return <Navigate to="/admin" replace />;
      case 'patient': return <Navigate to="/patient" replace />;
      case 'receptionist': return <Navigate to="/receptionist" replace />;
      case 'doctor': return <Navigate to="/doctor" replace />;
      default: return <Navigate to="/login" replace />;
    }
  }

  return children;
};
