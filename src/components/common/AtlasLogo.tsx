import React from 'react';

interface AtlasLogoProps {
  size?: number;
  className?: string;
}

/**
 * AtlasEMS geometric A-Busbar brand mark:
 * Bold symmetrical charcoal (#14191F) chevron A peak crossed by a horizontal busbar,
 * with flat square terminal nodes: blue (#1D4ED8) apex, amber (#D97706) left, teal (#0F766E) right.
 */
export const AtlasLogo: React.FC<AtlasLogoProps> = ({ size = 26, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Symmetrical charcoal A chevron peak */}
      <path
        d="M6.2 26.5 L16 6.8 L25.8 26.5"
        stroke="#14191F"
        strokeWidth="3.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Thick horizontal main busbar near bottom */}
      <line
        x1="4.8"
        y1="20.8"
        x2="27.2"
        y2="20.8"
        stroke="#14191F"
        strokeWidth="3.2"
        strokeLinecap="square"
      />
      {/* Flat solid square terminal nodes */}
      {/* Top apex: ONEE MT electrical blue */}
      <rect x="13.4" y="3.2" width="5.2" height="5.2" fill="#1D4ED8" />
      {/* Left busbar end: Solar PV industrial amber */}
      <rect x="2" y="18.2" width="5.2" height="5.2" fill="#D97706" />
      {/* Right busbar end: BESS technical teal */}
      <rect x="24.8" y="18.2" width="5.2" height="5.2" fill="#0F766E" />
    </svg>
  );
};
