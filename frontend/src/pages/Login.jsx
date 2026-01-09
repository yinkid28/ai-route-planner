// src/pages/Login.jsx
// Temporary login page - redirects to dashboard
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Auto-redirect to dashboard for now
    navigate('/dashboard');
  }, [navigate]);

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--color-bg-primary)',
      color: 'var(--color-text-primary)'
    }}>
      <p>Redirecting to dashboard...</p>
    </div>
  );
};

export default Login;