// src/pages/Signup.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import Button from "../components/Common/Button";
import Input from "../components/Common/Input";
import Icon from "../components/Common/Icon";

const API_BASE = process.env.REACT_APP_AGENT_API_URL;
const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;

function Signup() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleGoogleAuth = () => {
    if (!window.google?.accounts?.oauth2) {
      console.error("Google SDK not loaded.");
      alert("Google Sign-In is currently unavailable. Please refresh.");
      return;
    }

    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "email profile openid",
      callback: async (tokenResponse) => {
        if (!tokenResponse || !tokenResponse.access_token) {
          console.error("Failed to authenticate with Google.");
          return;
        }

        try {
          const res = await fetch(`${API_BASE}/auth/google`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ access_token: tokenResponse.access_token }),
          });

          const result = await res.json();

          if (res.ok && result.token) {
            const decoded = jwtDecode(result.token);
            localStorage.setItem("token", `Bearer ${result.token}`);
            localStorage.setItem("userId", decoded.userId);
            localStorage.setItem("username", decoded.username || "Google User");
            
            navigate("/dashboard");
          } else {
            alert(result.message || "Google authentication failed.");
          }
        } catch (err) {
          console.error("Google Auth error:", err);
          alert("An error occurred during Google Sign-In.");
        }
      },
    });

    client.requestAccessToken();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    // Validation
    if (!username.trim()) {
      setError('Username is required');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);

    try {
      const API_URL = process.env.REACT_APP_AGENT_API_URL;
      const fullUrl = `${API_URL}/auth/signup`;
      console.log("API_URL:", API_URL);
      console.log("Full URL being fetched:", fullUrl);
      console.log("Payload:", { username, email, password });
      
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          username,
          email, 
          password 
        }),
      });

      const data = await response.json();
      console.log("Response data:", data);

      if (!response.ok) {
        setError(data.message || data.error || 'Signup failed. Please try again.');
        setIsLoading(false);
        return;
      }

      // Success
      setSuccess('Account created successfully! Redirecting to login...');
      
      // Store token if provided
      if (data.token) {
        sessionStorage.setItem('authToken', data.token);
      }
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (err) {
      console.error("Signup error:", err);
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
                Create Account
              </h1>

              <p className="text-sm sm:text-base text-slate-400 max-w-sm">
                Join OptiRoute AI to plan smarter, eco-friendly routes
              </p>
            </div>

            {/* Signup Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                label="Username"
                type="text"
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                fullWidth
                required
              />

              <Input
                label="Email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                fullWidth
                required
              />

              <Input
                label="Password"
                type="password"
                placeholder="•••••••• (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                fullWidth
                required
              />

              <Input
                label="Confirm Password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isLoading}
                fullWidth
                required
              />

              {error && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
                  {success}
                </div>
              )}

              <div className="pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={isLoading || !username || !email || !password || !confirmPassword}
                  type="submit"
                >
                  {isLoading ? 'Creating Account...' : 'Sign Up'}
                </Button>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-slate-700" />
                <span className="text-xs text-slate-400">OR</span>
                <div className="flex-1 h-px bg-slate-700" />
              </div>

              {/* Google Auth */}
              <button
                type="button"
                onClick={handleGoogleAuth}
                className="w-full flex items-center justify-center gap-3 py-3 rounded-xl border border-slate-700 bg-slate-900 text-white text-sm sm:text-base font-medium hover:bg-slate-800 transition"
              >
                <Icon name="google" size={20} />
                Continue with Google
              </button>
            </form>

            {/* Terms & Privacy */}
            <p className="text-xs text-slate-500 text-center px-4">
              By signing up, you agree to our{" "}
              <button className="text-emerald-400 hover:text-emerald-300 transition">
                Terms of Service
              </button>{" "}
              and{" "}
              <button className="text-emerald-400 hover:text-emerald-300 transition">
                Privacy Policy
              </button>
            </p>

            {/* Footer */}
            <div className="text-center text-sm text-slate-400 pt-2">
              Already have an account?{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-emerald-400 hover:text-emerald-300 font-medium transition"
                disabled={isLoading}
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;