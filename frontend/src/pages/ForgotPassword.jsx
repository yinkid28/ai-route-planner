// src/pages/ForgotPassword.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Common/Button";
import Input from "../components/Common/Input";
import Icon from "../components/Common/Icon";
import { isValidEmail } from "../utils/validators";

function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    setIsLoading(true);
    try {
      const API_URL = process.env.REACT_APP_AGENT_API_URL;
      await fetch(`${API_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });
    } catch (err) {
      // Swallow network/endpoint errors on purpose: we never reveal whether an
      // account exists, and the backend endpoint may not be deployed yet.
      console.error("Forgot-password request error:", err);
    } finally {
      // Always show the same neutral confirmation (prevents account enumeration).
      setIsLoading(false);
      setSubmitted(true);
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-slate-950 to-slate-900 overflow-y-auto">
      <div className="min-h-full flex items-center justify-center p-4">
        <div className="w-full max-w-md mx-auto py-8">
          <div className="flex flex-col gap-6">

            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-emerald-500 bg-emerald-500/10 flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.35)]">
                <Icon name="navigation" size={32} className="animate-spin-slow" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Reset Password</h1>
              <p className="text-sm sm:text-base text-slate-400 max-w-sm">
                Enter your email and we'll send you a link to reset your password.
              </p>
            </div>

            {submitted ? (
              <div className="flex flex-col gap-4">
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm text-center">
                  If an account exists for <span className="font-medium">{email.trim()}</span>, a
                  password reset link is on its way. Check your inbox (and spam).
                </div>
                <Button variant="primary" size="lg" fullWidth onClick={() => navigate("/login")}>
                  Back to Sign In
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                <Input
                  label="Email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                    disabled={isLoading || !email}
                    type="submit"
                  >
                    {isLoading ? "Sending..." : "Send reset link"}
                  </Button>
                </div>
              </form>
            )}

            <div className="text-center text-sm text-slate-400 pt-2">
              Remembered it?{" "}
              <button
                type="button"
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

export default ForgotPassword;
