import React from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode"; 
import Button from "../components/Common/Button";
import Icon from "../components/Common/Icon";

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
            // 4. Decode and save the internal JWT
            const decoded = jwtDecode(result.token);
            localStorage.setItem("token", `Bearer ${result.token}`);
            localStorage.setItem("userId", decoded.userId);
            localStorage.setItem("username", decoded.username || "Google User");
            
            // 5. Navigate to your app dashboard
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
      <div className="w-full max-w-sm sm:max-w-md flex flex-col items-center gap-10 sm:gap-12">
        
        {/* Logo & Branding */}
        <div className="flex flex-col items-center gap-5 sm:gap-6 text-center animate-fadeIn">
          <div className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full border-4 border-emerald-500 bg-emerald-500/10 flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.35)]">
            <Icon
              name="navigation"
              size={48}
              className="animate-spin-slow sm:scale-110 md:scale-125"
            />
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            OptiRoute AI
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-slate-400 max-w-xs">
            Smart Navigation, Optimized Routes
          </p>
        </div>

        {/* Call to Action */}
        <div className="w-full flex flex-col gap-5 sm:gap-6 animate-slideInUp">
          <p className="text-center text-xs sm:text-sm text-slate-400">
            Get Started
          </p>

          <div className="flex flex-col gap-3 sm:gap-4 w-full">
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
              className="w-full flex items-center justify-center gap-3 py-3 rounded-xl border border-slate-700 bg-slate-900 text-sm sm:text-base text-white font-medium hover:bg-slate-800 transition"
            >
              <Icon name="google" size={18} />
              Continue with Google
            </button>
          </div>

          <button
            onClick={() => navigate("/settings")}
            className="self-center px-4 py-2 text-xs sm:text-sm text-emerald-400 font-medium hover:text-emerald-300 transition hover:-translate-y-0.5"
          >
            View Credits
          </button>
        </div>
      </div>

      <button
        title="Help"
        className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center shadow-md hover:-translate-y-1 hover:shadow-xl transition"
      >
        <Icon name="help" size={22} />
      </button>
    </div>
  );
}

export default Home;