import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { authService } from '../services/auth';
import { renderGoogleButton } from '../services/googleAuth';
import { isValidEmail, friendlyAuthError } from '../utils/validators';
import RouteAnimation from '../components/Brand/RouteAnimation';
import Wordmark from '../components/Brand/Wordmark';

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

  const inputClass =
    'w-full bg-transparent border-b border-[#D6CFC2] focus:border-[#17150F] ' +
    'outline-none py-2.5 text-lg placeholder:text-[#B5AE9F] transition-colors disabled:opacity-50';

  return (
    <div className="min-h-screen w-full flex font-sans">
      {/* Left: animated route panel (desktop) */}
      <div className="hidden lg:flex relative w-[55%] bg-[#0E1C19] overflow-hidden">
        <RouteAnimation />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E1C19] via-[#0E1C19]/20 to-transparent" />
        <div className="relative z-10 flex flex-col justify-between w-full p-12">
          <Wordmark className="text-white/90" />
          <div className="max-w-md">
            <h2 className="font-display text-6xl text-white leading-[0.92] mb-5">
              Every trip,<br />optimized.
            </h2>
            <p className="text-white/55 text-lg leading-relaxed">
              AI-planned routes that weigh time, cost, and emissions — then draw you the
              smartest way there.
            </p>
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex-1 bg-[#F4F1EA] text-[#17150F] flex flex-col min-h-screen">
        <header className="flex items-center justify-between lg:justify-end px-8 sm:px-12 py-6">
          <Wordmark className="lg:hidden text-[#17150F]" />
          <p className="text-sm text-[#6B655A]">
            New here?{' '}
            <button
              onClick={() => navigate('/signup')}
              className="underline underline-offset-4 decoration-[#C0B8A8] hover:decoration-[#17150F] text-[#17150F] font-medium"
            >
              Create account
            </button>
          </p>
        </header>

        <main className="flex-1 flex items-center justify-center px-8 sm:px-12 pb-16">
          <div className="w-full max-w-sm">
            <p className="text-xs tracking-[0.28em] uppercase text-[#A8411F] mb-5">Sign in</p>
            <h1 className="font-display text-6xl leading-[0.92] mb-4">Welcome back.</h1>
            <p className="text-[#6B655A] mb-10">
              Pick up where you left off and keep planning smarter routes.
            </p>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-7">
              <div>
                <label className="block text-xs uppercase tracking-[0.15em] text-[#6B655A] mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <label className="text-xs uppercase tracking-[0.15em] text-[#6B655A]">
                    Password
                  </label>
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
                  className={inputClass}
                />
              </div>

              {error && <p className="text-sm text-[#B42318]">{error}</p>}

              <button
                type="submit"
                disabled={isLoading || !email || !password}
                className="mt-1 w-full bg-[#17150F] text-[#F4F1EA] py-4 rounded-md text-sm uppercase tracking-[0.12em] font-medium hover:bg-[#2A271E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <div className="flex items-center gap-4 my-8">
              <div className="h-px flex-1 bg-[#D6CFC2]" />
              <span className="text-xs uppercase tracking-[0.15em] text-[#A8A192]">or</span>
              <div className="h-px flex-1 bg-[#D6CFC2]" />
            </div>

            <div ref={googleBtnRef} className="flex justify-center" />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Login;
