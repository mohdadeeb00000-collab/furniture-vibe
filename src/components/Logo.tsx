import React from 'react';

interface LogoProps {
  inverted?: boolean;
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ inverted = false, showText = true }) => {
  const strokeMain = inverted ? '#F4F0E8' : '#252522';
  const accent = '#C5A77D';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Architectural joinery frame inspired by cabinetry & dovetail mortise */}
        <rect x="2.5" y="2.5" width="31" height="31" rx="4" stroke={strokeMain} strokeWidth="2" />
        <path d="M11 10H25V14.5H15.5V17.5H23V21.5H15.5V26H11V10Z" fill={strokeMain} />
        <path d="M21 26L26.5 14.5H29L23.5 26H21Z" fill={accent} />
      </svg>
      {showText && (
        <span
          className={`font-display text-xl font-semibold tracking-tight ${
            inverted ? 'text-[#F4F0E8]' : 'text-[#252522]'
          }`}
        >
          Furniture Vibe
        </span>
      )}
    </span>
  );
};
