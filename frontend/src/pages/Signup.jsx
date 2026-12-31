// src/pages/Signup.jsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { authService } from "../services/auth";
import { renderGoogleButton } from "../services/googleAuth";
import { isValidEmail, getPasswordError, friendlyAuthError } from "../utils/validators";
import AuthLayout, { AUTH_INPUT, AUTH_BTN } from "../components/Auth/AuthLayout";

function Signup() {
  const navigate = useNavigate();
  const googleBtnRef = useRef(null);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    renderGoogleButton(
      googleBtnRef.current,
      (token) => {
        const decoded = jwtDecode(token);
        authService.setAuth(token, decoded.userId);
        sessionStorage.setItem("username", decoded.username || "Google User");
        navigate("/dashboard");
      },
      (err) => {
        console.error("Google Auth error:", err);
        setError(friendlyAuthError(err));
      }
    );
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();
    if (!trimmedUsername) {
      setError('Username is required.');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    const pwError = getPasswordError(password);
    if (pwError) {
      setError(pwError);
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const API_URL = process.env.REACT_APP_AGENT_API_URL;
      const response = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: trimmedUsername, email: trimmedEmail, password }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(friendlyAuthError(new Error(data.message || data.error || ''), 'signup'));
        setIsLoading(false);
        return;
      }

      setSuccess('Account created! Redirecting to sign in…');
      if (data.token) sessionStorage.setItem('authToken', data.token);
      setTimeout(() => navigate('/login'), 1800);
    } catch (err) {
      console.error("Signup error:", err);
      setError(friendlyAuthError(err, 'signup'));
      setIsLoading(false);
    }
  };

  const headerRight = (
    <p className="text-sm text-[#6B655A]">
      Have an account?{' '}
      <button
        onClick={() => navigate('/login')}
        className="underline underline-offset-4 decoration-[#C0B8A8] hover:decoration-[#17150F] text-[#17150F] font-medium"
      >
        Sign in
      </button>
    </p>
  );

  return (
    <AuthLayout
      panelTitle={<>Start planning<br />smarter.</>}
      panelText="Create a free account and let OptiRoute weigh time, cost, and emissions for every trip you take."
      headerRight={headerRight}
    >
      <p className="text-xs tracking-[0.28em] uppercase text-[#A8411F] mb-5">Create account</p>
      <h1 className="font-display text-6xl leading-[0.92] mb-4">Get started.</h1>
      <p className="text-[#6B655A] mb-10">Join OptiRoute to plan smarter, greener routes.</p>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div>
          <label className="block text-xs uppercase tracking-[0.15em] text-[#6B655A] mb-2">Username</label>
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                 disabled={isLoading} placeholder="Choose a username" className={AUTH_INPUT} />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-[0.15em] text-[#6B655A] mb-2">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                 disabled={isLoading} placeholder="you@example.com" className={AUTH_INPUT} />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-[0.15em] text-[#6B655A] mb-2">Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                 disabled={isLoading} placeholder="At least 8 characters" className={AUTH_INPUT} />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-[0.15em] text-[#6B655A] mb-2">Confirm password</label>
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                 disabled={isLoading} placeholder="Re-enter your password" className={AUTH_INPUT} />
        </div>

        {error && <p className="text-sm text-[#B42318]">{error}</p>}
        {success && <p className="text-sm text-[#1E7A4B]">{success}</p>}

        <button
          type="submit"
          disabled={isLoading || !username || !email || !password || !confirmPassword}
          className={`mt-1 ${AUTH_BTN}`}
        >
          {isLoading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="text-xs text-[#8A8373] mt-5 leading-relaxed">
        By creating an account you agree to our{' '}
        <button type="button" onClick={() => navigate('/terms')} className="text-[#A8411F] hover:underline underline-offset-4">Terms of Service</button>{' '}
        and{' '}
        <button type="button" onClick={() => navigate('/privacy')} className="text-[#A8411F] hover:underline underline-offset-4">Privacy Policy</button>.
      </p>

      <div className="flex items-center gap-4 my-8">
        <div className="h-px flex-1 bg-[#D6CFC2]" />
        <span className="text-xs uppercase tracking-[0.15em] text-[#A8A192]">or</span>
        <div className="h-px flex-1 bg-[#D6CFC2]" />
      </div>

      <div ref={googleBtnRef} className="flex justify-center" />
    </AuthLayout>
  );
}

export default Signup;
