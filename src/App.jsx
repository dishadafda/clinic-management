import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';

import AdminApp from './pages/admin/AdminDashboard';
import PatientApp from './pages/patient/PatientDashboard';
import { ReceptionistDashboard } from './pages/receptionist/QueueDashboard';
import DoctorApp from './pages/doctor/DoctorDashboard';

const RootRedirect = () => {
  const { user, isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  
  switch (user?.role) {
    case 'admin': return <Navigate to="/admin" replace />;
    case 'patient': return <Navigate to="/patient" replace />;
    case 'receptionist': return <Navigate to="/receptionist" replace />;
    case 'doctor': return <Navigate to="/doctor" replace />;
    default: return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={<Layout />}>
            <Route index element={<RootRedirect />} />
            
            {/* Admin Routes */}
            <Route 
              path="/admin/*" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminApp />
                </ProtectedRoute>
              } 
            />
            
            {/* Patient Routes */}
            <Route 
              path="/patient/*" 
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientApp />
                </ProtectedRoute>
              } 
            />
            
            {/* Receptionist Routes */}
            <Route 
              path="/receptionist/*" 
              element={
                <ProtectedRoute allowedRoles={['receptionist']}>
                  <ReceptionistDashboard />
                </ProtectedRoute>
              } 
            />
            
            {/* Doctor Routes */}
            <Route 
              path="/doctor/*" 
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DoctorApp />
                </ProtectedRoute>
              } 
            />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
