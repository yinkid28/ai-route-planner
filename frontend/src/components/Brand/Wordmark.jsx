// src/components/Brand/Wordmark.jsx
// OptiRoute logo lockup: a route mark (amber origin -> curve -> destination) beside
// the wordmark. The mark and text use currentColor, so the parent sets the colour
// (white on the dark panel, ink on light). Echoes the hero route animation.

import React from "react";

function Wordmark({ className = "", size = 22 }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M6 18.5 C 7 12.5, 17 11.5, 18 5.5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="6" cy="18.5" r="3" fill="#F2B45C" />
        <circle cx="18" cy="5.5" r="3" fill="currentColor" />
      </svg>
      <span className="text-sm tracking-[0.24em] uppercase font-semibold leading-none">
        optiroute
      </span>
    </span>
  );
}

export default Wordmark;
