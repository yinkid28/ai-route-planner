// src/components/Auth/AuthLayout.jsx
// Shared responsive shell for the auth pages:
//   desktop -> two-column split (animated road panel left, form right)
//   mobile  -> animated road strip on top, form below
// Pages pass their panel copy, a top-right link, and the form as children.

import React from "react";
import RouteAnimation from "../Brand/RouteAnimation";
import Wordmark from "../Brand/Wordmark";

// Shared field / button styles so every auth form matches.
export const AUTH_INPUT =
  "w-full bg-transparent border-b border-[#D6CFC2] focus:border-[#17150F] " +
  "outline-none py-2.5 text-lg placeholder:text-[#B5AE9F] transition-colors disabled:opacity-50";

export const AUTH_BTN =
  "w-full bg-[#17150F] text-[#F4F1EA] py-4 rounded-md text-sm uppercase tracking-[0.12em] " +
  "font-medium hover:bg-[#2A271E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors";

function AuthLayout({ panelTitle, panelText, headerRight, children }) {
  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row font-sans">
      {/* Brand / animation panel — top strip on mobile, left column on desktop */}
      <div className="relative bg-[#0E1C19] overflow-hidden h-52 sm:h-60 lg:h-auto lg:w-[55%] shrink-0">
        <RouteAnimation />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E1C19] via-[#0E1C19]/10 to-transparent" />
        <div className="relative z-10 flex flex-col justify-between h-full w-full p-6 lg:p-12">
          <Wordmark className="text-white/90" />
          <div className="hidden lg:block max-w-md">
            {panelTitle && (
              <h2 className="font-display text-6xl text-white leading-[0.92] mb-5">{panelTitle}</h2>
            )}
            {panelText && <p className="text-white/55 text-lg leading-relaxed">{panelText}</p>}
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 bg-[#F4F1EA] text-[#17150F] flex flex-col">
        <header className="flex items-center justify-end px-8 sm:px-12 py-6 min-h-[64px]">
          {headerRight}
        </header>
        <main className="flex-1 flex items-center justify-center px-8 sm:px-12 pb-16">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default AuthLayout;
