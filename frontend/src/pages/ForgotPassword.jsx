// src/pages/ForgotPassword.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { isValidEmail } from "../utils/validators";
import AuthLayout, { AUTH_INPUT, AUTH_BTN } from "../components/Auth/AuthLayout";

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
      // Never reveal whether an account exists; endpoint may not be deployed yet.
      console.error("Forgot-password request error:", err);
    } finally {
      setIsLoading(false);
      setSubmitted(true);
    }
  };

  const headerRight = (
    <p className="text-sm text-[#6B655A]">
      Remembered it?{" "}
      <button
        onClick={() => navigate("/login")}
        className="underline underline-offset-4 decoration-[#C0B8A8] hover:decoration-[#17150F] text-[#17150F] font-medium"
      >
        Sign in
      </button>
    </p>
  );

  return (
    <AuthLayout
      panelTitle={<>Back on<br />track.</>}
      panelText="Enter your email and we'll send a secure link to reset your password and get you moving again."
      headerRight={headerRight}
    >
      <p className="text-xs tracking-[0.28em] uppercase text-[#A8411F] mb-5">Reset password</p>
      <h1 className="font-display text-6xl leading-[0.92] mb-4">Forgot it?</h1>
      <p className="text-[#6B655A] mb-10">
        No problem — we'll email you a link to set a new password.
      </p>

      {submitted ? (
        <div className="flex flex-col gap-6">
          <p className="text-[#1E7A4B]">
            If an account exists for <span className="font-medium">{email.trim()}</span>, a reset
            link is on its way. Check your inbox (and spam).
          </p>
          <button onClick={() => navigate("/login")} className={AUTH_BTN}>
            Back to sign in
          </button>
        </div>
      ) : (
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

          {error && <p className="text-sm text-[#B42318]">{error}</p>}

          <button type="submit" disabled={isLoading || !email} className={`mt-1 ${AUTH_BTN}`}>
            {isLoading ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}

export default ForgotPassword;
