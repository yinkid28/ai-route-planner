// src/components/Common/LegalPage.jsx
// Shared layout for static legal pages (Terms, Privacy) in the editorial system.
import React from "react";
import { useNavigate } from "react-router-dom";
import Wordmark from "../Brand/Wordmark";

function LegalPage({ title, lastUpdated, children }) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen w-full bg-[#F4F1EA] text-[#17150F] font-sans">
      <header className="px-6 sm:px-10 py-6 border-b border-[#E3DCCE]">
        <button onClick={() => navigate("/")} aria-label="OptiRoute home">
          <Wordmark className="text-[#17150F]" />
        </button>
      </header>

      <div className="max-w-2xl mx-auto px-6 sm:px-10 py-12">
        <h1 className="font-display text-5xl sm:text-6xl leading-[0.95] mb-1">{title}</h1>
        {lastUpdated && (
          <p className="text-xs uppercase tracking-[0.15em] text-[#A8A192] mb-8">
            Last updated {lastUpdated}
          </p>
        )}
        <div className="flex flex-col gap-4 text-[15px] text-[#4A463D] leading-relaxed">
          {children}
        </div>
        <div className="mt-10">
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 rounded-md text-sm uppercase tracking-[0.12em] font-medium border border-[#17150F] text-[#17150F] hover:bg-[#17150F] hover:text-[#F4F1EA] transition-colors"
          >
            Go back
          </button>
        </div>
      </div>
    </div>
  );
}

export default LegalPage;
