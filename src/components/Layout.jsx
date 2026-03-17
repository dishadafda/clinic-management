import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    // Replace so we don't navigate "back" into protected routes.
    navigate('/login', { replace: true });
  };

  const getNavLinks = () => {
    switch (user?.role) {
      case 'admin':
        return [
          { name: 'Dashboard', path: '/admin' },
          { name: 'Users', path: '/admin/users' },
        ];
      case 'patient':
        return [
          { name: 'My Appointments', path: '/patient' },
          { name: 'Book Appointment', path: '/patient/book' },
        ];
      case 'receptionist':
        return [
          { name: 'Daily Queue', path: '/receptionist' },
        ];
      case 'doctor':
        return [
          { name: 'Queue', path: '/doctor' },
        ];
      default:
        return [];
    }
  };

  return (
    <div>
      <nav>
        <Link to="/">Home</Link>
        {getNavLinks().map((link) => (
          <Link key={link.path} to={link.path}>{link.name}</Link>
        ))}
        <div className="nav-right">
          <span style={{color: 'white', padding: '14px', float: 'left'}}>
            Hello, {user?.name} ({user?.role})
          </span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="container">
        <Outlet />
      </div>
    </div>
  );
};
