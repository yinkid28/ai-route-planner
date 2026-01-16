import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const API_URL = process.env.REACT_APP_AGENT_API_URL;
      const fullUrl = `${API_URL}/auth/login`;
      console.log("API_URL:", API_URL);
      console.log("Full URL being fetched:", fullUrl);
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Login failed. Please try again.');
        setIsLoading(false);
        return;
      }

      // Store token/auth data if needed
      if (data.token) {
        sessionStorage.setItem('authToken', data.token);
      }

      // Redirect to dashboard on success
      navigate('/dashboard');
    } catch (err) {
      setError('Unable to connect to server. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--color-bg-primary)',
      color: 'var(--color-text-primary)',
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontWeight: '500',
            fontSize: '14px',
          }}>
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '6px',
              border: '1px solid var(--color-border)',
              background: 'var(--color-bg-primary)',
              color: 'var(--color-text-primary)',
              fontSize: '14px',
              boxSizing: 'border-box',
              opacity: isLoading ? 0.6 : 1,
            }}
            required
          />
        </div>

        <div>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontWeight: '500',
            fontSize: '14px',
          }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '6px',
              border: '1px solid var(--color-border)',
              background: 'var(--color-bg-primary)',
              color: 'var(--color-text-primary)',
              fontSize: '14px',
              boxSizing: 'border-box',
              opacity: isLoading ? 0.6 : 1,
            }}
            required
          />
        </div>

        {error && (
          <div style={{
            padding: '12px',
            borderRadius: '6px',
            background: 'rgba(220, 38, 38, 0.1)',
            color: 'var(--color-text-primary)',
            fontSize: '14px',
            border: '1px solid rgba(220, 38, 38, 0.3)',
          }}>
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={isLoading || !username || !password}
          style={{
            padding: '12px',
            borderRadius: '6px',
            border: 'none',
            background: isLoading ? 'var(--color-border)' : 'var(--color-primary)',
            color: '#fff',
            fontSize: '16px',
            fontWeight: '600',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            opacity: (isLoading || !username || !password) ? 0.6 : 1,
            transition: 'opacity 0.2s',
          }}>
          {isLoading ? 'Logging in...' : 'Login'}
        </button>
      </div>
    </div>
  );
};

export default Login;