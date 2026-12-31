import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { authService } from "../services/auth";
import { renderGoogleButton } from "../services/googleAuth";
import { friendlyAuthError } from "../utils/validators";
import AuthLayout, { AUTH_BTN } from "../components/Auth/AuthLayout";

function Home() {
  const navigate = useNavigate();
  const googleBtnRef = useRef(null);
  const [error, setError] = useState("");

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

  const secondaryBtn =
    "w-full py-4 rounded-md text-sm uppercase tracking-[0.12em] font-medium " +
    "border border-[#17150F] text-[#17150F] hover:bg-[#17150F] hover:text-[#F4F1EA] transition-colors";

  return (
    <AuthLayout
      panelTitle={<>Every trip,<br />optimized.</>}
      panelText="AI-planned routes that weigh time, cost, and emissions — then draw you the smartest way there."
    >
      <p className="text-xs tracking-[0.28em] uppercase text-[#A8411F] mb-5">OptiRoute AI</p>
      <h1 className="font-display text-6xl leading-[0.92] mb-4">
        Plan the smartest way there.
      </h1>
      <p className="text-[#6B655A] mb-10">
        Smart navigation and optimized routes — balancing time, cost, and emissions on every journey.
      </p>

      <div className="flex flex-col gap-3">
        <button onClick={() => navigate("/signup")} className={AUTH_BTN}>
          Create account
        </button>
        <button onClick={() => navigate("/login")} className={secondaryBtn}>
          Sign in
        </button>
      </div>

      <div className="flex items-center gap-4 my-8">
        <div className="h-px flex-1 bg-[#D6CFC2]" />
        <span className="text-xs uppercase tracking-[0.15em] text-[#A8A192]">or</span>
        <div className="h-px flex-1 bg-[#D6CFC2]" />
      </div>

      <div ref={googleBtnRef} className="flex justify-center" />

      {error && (
        <p className="text-sm text-[#B42318] text-center mt-5">{error}</p>
      )}

      <div className="text-center mt-8">
        <button
          onClick={() => navigate("/settings")}
          className="text-xs tracking-[0.15em] uppercase text-[#A8411F] hover:underline underline-offset-4"
        >
          View credits
        </button>
      </div>
    </AuthLayout>
  );
}

export default Home;
