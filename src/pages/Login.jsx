import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/endpoints';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const fromPath = typeof location.state?.from?.pathname === 'string'
    ? location.state.from.pathname
    : '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await authApi.login({ email, password });
      login(response.data.token, response.data.user);
      setError('');
      
      if (fromPath === '/' || fromPath === '/login') {
        if (response.data.user.role === 'admin') navigate('/admin');
        else if (response.data.user.role === 'patient') navigate('/patient');
        else if (response.data.user.role === 'receptionist') navigate('/receptionist');
        else if (response.data.user.role === 'doctor') navigate('/doctor');
        else navigate('/');
      } else {
        navigate(fromPath, { replace: true });
      }
    } catch (err) {
      setError('Invalid login details.');
    }
  };

  return (
    <div style={{ padding: '50px', textAlign: 'center' }}>
      <h1>Clinic Login</h1>
      
      <div style={{ maxWidth: '300px', margin: '0 auto', textAlign: 'left' }}>
        {error && <div className="error">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div>
            <label>Email ID:</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label>Password:</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" style={{ width: '100%' }}>Login</button>
        </form>
      </div>
    </div>
  );
};
