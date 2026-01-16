// src/pages/Signup.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Common/Button";
import Input from "../components/Common/Input";
import Icon from "../components/Common/Icon";

function Signup() {
  const navigate = useNavigate();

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
            <div className="flex flex-col gap-4">
              <Input
                label="Full Name"
                placeholder="John Doe"
                fullWidth
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                fullWidth
              />

              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                fullWidth
              />

              <div className="pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                >
                  Sign Up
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
                className="w-full flex items-center justify-center gap-3 py-3 rounded-xl border border-slate-700 bg-slate-900 text-white text-sm sm:text-base font-medium hover:bg-slate-800 transition"
              >
                <Icon name="google" size={20} />
                Continue with Google
              </button>
            </div>

            {/* Footer */}
            <div className="text-center text-sm text-slate-400 pt-2">
              Already have an account?{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-emerald-400 hover:text-emerald-300 font-medium transition"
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