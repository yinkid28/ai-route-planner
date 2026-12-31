import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import Button from "../components/Common/Button";
import Icon from "../components/Common/Icon";
import { authService } from "../services/auth";
import { renderGoogleButton } from "../services/googleAuth";
import { friendlyAuthError } from "../utils/validators";

function Home() {
  const navigate = useNavigate();
  const googleBtnRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    renderGoogleButton(
      googleBtnRef.current,
      (token) => {
        // Exchange succeeded: `token` is our session JWT.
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

            {/* Google Sign-In (official GIS button, ID-token flow) */}
            <div ref={googleBtnRef} className="w-full flex justify-center" />

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
                {error}
              </div>
            )}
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