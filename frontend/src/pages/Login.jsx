import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import Button from '../components/Common/Button';
import Input from '../components/Common/Input';
import Icon from '../components/Common/Icon';
import { authService } from '../services/auth';
import { renderGoogleButton } from '../services/googleAuth';

const Login = () => {
  const navigate = useNavigate();
  const googleBtnRef = useRef(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    renderGoogleButton(
      googleBtnRef.current,
      (token) => {
        const decoded = jwtDecode(token);
        authService.setAuth(token, decoded.userId);
        sessionStorage.setItem('username', decoded.username || 'Google User');
        navigate('/dashboard');
      },
      (err) => {
        console.error('Google Auth error:', err);
        setError(err.message);
      }
    );
  }, [navigate]);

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
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      // Check if response is ok AND has token
      if (!response.ok || !data.token) {
        const errorMsg = data.message || 'Login failed. Please try again.';
        console.error('Login failed:', errorMsg);
        setError(errorMsg);
        setIsLoading(false);
        return;
      }

      // Store token/auth data
      console.log('Login successful, storing token');
      sessionStorage.setItem('authToken', data.token);
      
      // Store userId if available
      if (data.userId) {
        sessionStorage.setItem('userId', data.userId);
      }

      // Navigate to dashboard
      console.log('Navigating to dashboard...');
      navigate('/dashboard');

    } catch (err) {
      console.error('Login error:', err);
      setError('Unable to connect to server. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-slate-950 to-slate-900 overflow-y-auto">
      <div className="min-h-full flex items-center justify-center p-4">
        <div className="w-full max-w-md mx-auto py-8">
          <div className="flex flex-col gap-6">
            
            {/* Logo & Branding */}
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-emerald-500 bg-emerald-500/10 flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.35)]">
                <Icon
                  name="navigation"
                  size={32}
                  className="animate-spin-slow"
                />
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                Welcome Back
              </h1>

              <p className="text-sm sm:text-base text-slate-400 max-w-sm">
                Sign in to continue optimizing your routes
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                label="Email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                fullWidth
              />

              <Input
                label="Password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                fullWidth
              />

              {error && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <div className="pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={isLoading || !email || !password}
                  type="submit"
                >
                  {isLoading ? 'Logging in...' : 'Login'}
                </Button>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-slate-700" />
                <span className="text-xs text-slate-400">OR</span>
                <div className="flex-1 h-px bg-slate-700" />
              </div>

              {/* Google Sign-In (official GIS button, ID-token flow) */}
              <div ref={googleBtnRef} className="w-full flex justify-center" />
            </form>

            {/* Footer */}
            <div className="text-center text-sm text-slate-400 pt-2">
              Don't have an account?{" "}
              <button
                onClick={() => navigate('/signup')}
                className="text-emerald-400 hover:text-emerald-300 font-medium transition"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;