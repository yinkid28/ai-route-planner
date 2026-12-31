import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { authService } from '../services/auth';
import { renderGoogleButton } from '../services/googleAuth';
import { isValidEmail, friendlyAuthError } from '../utils/validators';
import AuthLayout, { AUTH_INPUT, AUTH_BTN } from '../components/Auth/AuthLayout';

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
        setError(friendlyAuthError(err));
      }
    );
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Enter your email and password.');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    setIsLoading(true);
    try {
      const API_URL = process.env.REACT_APP_AGENT_API_URL;
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.token) {
        setError(friendlyAuthError(new Error(data.message || ''), 'login'));
        setIsLoading(false);
        return;
      }

      authService.setAuth(data.token, data.userId);
      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      setError(friendlyAuthError(err, 'login'));
      setIsLoading(false);
    }
  };

  const headerRight = (
    <p className="text-sm text-[#6B655A]">
      New here?{' '}
      <button
        onClick={() => navigate('/signup')}
        className="underline underline-offset-4 decoration-[#C0B8A8] hover:decoration-[#17150F] text-[#17150F] font-medium"
      >
        Create account
      </button>
    </p>
  );

  return (
    <AuthLayout
      panelTitle={<>Every trip,<br />optimized.</>}
      panelText="AI-planned routes that weigh time, cost, and emissions — then draw you the smartest way there."
      headerRight={headerRight}
    >
      <p className="text-xs tracking-[0.28em] uppercase text-[#A8411F] mb-5">Sign in</p>
      <h1 className="font-display text-6xl leading-[0.92] mb-4">Welcome back.</h1>
      <p className="text-[#6B655A] mb-10">
        Pick up where you left off and keep planning smarter routes.
      </p>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-7">
        <div>
          <label className="block text-xs uppercase tracking-[0.15em] text-[#6B655A] mb-2">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            placeholder="you@example.com"
            className={AUTH_INPUT}
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between mb-2">
            <label className="text-xs uppercase tracking-[0.15em] text-[#6B655A]">Password</label>
            <button
              type="button"
              onClick={() => navigate('/forgot-password')}
              className="text-xs text-[#A8411F] hover:underline underline-offset-4"
            >
              Forgot?
            </button>
          </div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            placeholder="••••••••"
            className={AUTH_INPUT}
          />
        </div>

        {error && <p className="text-sm text-[#B42318]">{error}</p>}

        <button type="submit" disabled={isLoading || !email || !password} className={`mt-1 ${AUTH_BTN}`}>
          {isLoading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="flex items-center gap-4 my-8">
        <div className="h-px flex-1 bg-[#D6CFC2]" />
        <span className="text-xs uppercase tracking-[0.15em] text-[#A8A192]">or</span>
        <div className="h-px flex-1 bg-[#D6CFC2]" />
      </div>

      <div ref={googleBtnRef} className="flex justify-center" />
    </AuthLayout>
  );
};

export default Login;
