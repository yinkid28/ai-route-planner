import React from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode"; 
import Button from "../components/Common/Button";
import Icon from "../components/Common/Icon";
import { authService } from "../services/auth";

// Note: Replace these with your actual env variables
const API_BASE = process.env.REACT_APP_AGENT_API_URL;
const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;

function Home() {
  const navigate = useNavigate();

  const handleGoogleAuth = () => {
    // 1. Check if Google SDK is loaded in index.html
    if (!window.google?.accounts?.oauth2) {
      console.error("Google SDK not loaded.");
      alert("Google Sign-In is currently unavailable. Please refresh.");
      return;
    }

    // 2. Initialize the Token Client (Popup flow)
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "email profile openid",
      callback: async (tokenResponse) => {
        if (!tokenResponse || !tokenResponse.access_token) {
          console.error("Failed to authenticate with Google.");
          return;
        }

        try {
          // 3. Send Access Token to your AWS Lambda endpoint
          const res = await fetch(`${API_BASE}/auth/google`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ access_token: tokenResponse.access_token }),
          });

          const result = await res.json();

          if (res.ok && result.token) {
            // 4. Decode the internal JWT
            const decoded = jwtDecode(result.token);
            
            // 5. Store using authService (uses sessionStorage with correct keys)
            console.log('Google Auth successful, storing token');
            authService.setAuth(result.token, decoded.userId);
            
            // Also store username if needed
            sessionStorage.setItem('username', decoded.username || 'Google User');
            
            console.log('Navigating to dashboard...');
            // 6. Navigate to dashboard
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

    // 3. Request the popup
    client.requestAccessToken();
  };

  return (
    <div className="relative w-full min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 to-slate-900 px-4">
      <div className="w-full max-w-sm flex flex-col items-center gap-6">
        
        {/* Logo & Branding */}
        <div className="flex flex-col items-center gap-3 text-center animate-fadeIn">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-emerald-500 bg-emerald-500/10 flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.35)]">
            <Icon
              name="navigation"
              size={40}
              className="animate-spin-slow"
            />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            OptiRoute AI
          </h1>

          <p className="text-sm text-slate-400 max-w-xs">
            Smart Navigation, Optimized Routes
          </p>
        </div>

        {/* Call to Action */}
        <div className="w-full flex flex-col gap-4 animate-slideInUp">
          <p className="text-center text-xs text-slate-400">
            Get Started
          </p>

          <div className="flex flex-col gap-2.5 w-full">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => navigate("/login")}
            >
              Sign In
            </Button>

            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={() => navigate("/signup")}
            >
              Sign Up
            </Button>

            {/* Google Auth Button using the new logic */}
            <button
              onClick={handleGoogleAuth}
              className="w-full flex items-center justify-center gap-3 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-sm text-white font-medium hover:bg-slate-800 transition"
            >
              <Icon name="google" size={18} />
              Continue with Google
            </button>
          </div>

          <button
            onClick={() => navigate("/settings")}
            className="self-center px-3 py-1.5 text-xs text-emerald-400 font-medium hover:text-emerald-300 transition hover:-translate-y-0.5"
          >
            View Credits
          </button>
        </div>
      </div>

      <button
        title="Help"
        className="fixed bottom-4 right-4 w-10 h-10 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center shadow-md hover:-translate-y-1 hover:shadow-xl transition"
      >
        <Icon name="help" size={20} />
      </button>
    </div>
  );
}

export default Home;