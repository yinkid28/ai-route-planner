// src/components/Brand/RouteAnimation.jsx
// Self-contained animated routing visual (no deps, no network): a road that runs
// off-screen to off-screen (no visible endpoints) with flowing lane markings and a
// detailed car driving through it. Speaks directly to the product: routing.

import React from "react";

// Both endpoints sit OUTSIDE the 0..600 x / 0..720 y viewBox, so the road enters
// from off-screen (bottom) and exits off-screen (top-right) — no start/end shown.
const ROUTE = "M150 820 C 250 690, 150 560, 320 510 S 520 400, 430 270 S 410 80, 590 -90";
const ROUTE_ALT = "M150 820 C 320 770, 380 650, 430 560 S 640 450, 700 360";

// Calm pacing — one unhurried pass per loop.
const DUR = "8s";

function Car() {
  // Side-view car, centred on (0,0), nose pointing +x. animateMotion rotate="auto"
  // turns it to follow the road. Wheels drawn first so the body forms the arches.
  return (
    <g>
      <ellipse cx="-2" cy="9" rx="28" ry="4.5" fill="#000000" opacity="0.3" />

      {[-18, 20].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="8" r="7.5" fill="#141414" />
          <circle cx={cx} cy="8" r="4.2" fill="#D8D2C7" />
          <circle cx={cx} cy="8" r="3.9" fill="none" stroke="#9A948A" strokeWidth="0.6" />
          <circle cx={cx} cy="8" r="1.5" fill="#141414" />
        </g>
      ))}

      <path
        d="M-31 6 L-31 0 C-31 -2 -29 -3 -26 -3.5 L-17 -4.5 L-11 -13
           Q-10 -15 -6.5 -15 L7 -15 Q11 -15 13 -12 L18 -4.5 L26 -4
           C30 -3.5 31 -2 31 1 L31 6 Z"
        fill="url(#carBody)"
        stroke="#C98A34"
        strokeWidth="0.5"
      />
      <path d="M-15 -4.6 L17 -4.6" stroke="#B9792A" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      <path d="M-9 -5.2 L-9.5 -12 L-1.5 -12 L-1.5 -5.2 Z" fill="url(#carGlass)" />
      <path d="M0.6 -5.2 L0.6 -12 L7.5 -12 Q10 -12 11.4 -8.6 L12.6 -5.2 Z" fill="url(#carGlass)" />
      <path d="M-0.4 -4.4 L-0.4 3.5" stroke="#B9792A" strokeWidth="0.5" opacity="0.6" />
      <rect x="-6" y="-2.2" width="4.2" height="1.4" rx="0.7" fill="#7A5214" opacity="0.8" />
      <path d="M29.5 -1.5 Q31.2 -1.2 31 1.2 L28.8 1 Z" fill="#FFF4DC" />
      <rect x="-31" y="-1.6" width="2.4" height="3" rx="0.8" fill="#C0472A" />
    </g>
  );
}

function RouteAnimation() {
  return (
    <svg
      viewBox="0 0 600 720"
      className="absolute inset-0 w-full h-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <pattern id="map-grid" width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M44 0H0V44" fill="none" stroke="#FFFFFF" strokeOpacity="0.05" strokeWidth="1" />
        </pattern>
        <linearGradient id="carBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F7C271" />
          <stop offset="0.55" stopColor="#F0AE4C" />
          <stop offset="1" stopColor="#D98E2E" />
        </linearGradient>
        <linearGradient id="carGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#CFE3E0" />
          <stop offset="1" stopColor="#7FA39C" />
        </linearGradient>
      </defs>

      {/* Map grid */}
      <rect width="600" height="720" fill="url(#map-grid)" />

      {/* Alternate (not-chosen) route, also running off-screen */}
      <path d={ROUTE_ALT} fill="none" stroke="#FFFFFF" strokeOpacity="0.10"
            strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 10" />

      {/* The road — spans off-screen to off-screen */}
      <path d={ROUTE} fill="none" stroke="#0B0A07" strokeWidth="34" />
      <path d={ROUTE} fill="none" stroke="#3B372F" strokeWidth="30" />
      {/* flowing lane markings down the centre */}
      <path d={ROUTE} fill="none" stroke="#E8B84B" strokeWidth="2.6" strokeLinecap="round"
            strokeDasharray="16 20" opacity="0.9">
        <animate attributeName="stroke-dashoffset" from="0" to="-36" dur="1.5s"
                 repeatCount="indefinite" />
      </path>

      {/* Car driving through: enters off-screen (bottom), exits off-screen (top),
          then a brief empty-road pause before the next pass. */}
      <g>
        <Car />
        <animateMotion dur={DUR} repeatCount="indefinite" rotate="auto"
                       keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear" path={ROUTE} />
      </g>
    </svg>
  );
}

export default RouteAnimation;
