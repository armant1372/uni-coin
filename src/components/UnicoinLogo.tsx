import React from "react";

interface UnicoinLogoProps {
  className?: string;
  primaryColor?: string; // Default: Blue/Cyan gradient or solid
  accentColor?: string;  // Default: Purple
  whiteColor?: string;   // Default: White
  size?: number | string;
}

export default function UnicoinLogo({
  className = "",
  primaryColor = "text-cyan-500",
  accentColor = "text-purple-500",
  whiteColor = "text-white",
  size = "100%",
}: UnicoinLogoProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`select-none pointer-events-none ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Definitions for gradient or filters if needed */}
      <defs>
        <linearGradient id="unicoin-u-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22d3ee" /> {/* cyan-400 */}
          <stop offset="50%" stopColor="#a855f7" /> {/* purple-500 */}
          <stop offset="100%" stopColor="#ec4899" /> {/* pink-500 */}
        </linearGradient>
      </defs>

      {/* 1. Main U-Shape with castle teeth (Crenellations) */}
      <path
        d="M 16 7.5 
           L 16 70 
           A 34 34 0 0 0 84 70 
           L 84 0 
           L 80 3 
           L 80 14 
           L 78 14 
           L 78 4 
           L 73 7 
           L 73 18 
           L 71 18 
           L 71 8 
           L 66 11 
           L 66 22 
           L 64 22 
           L 64 12 
           L 58.8 15 
           L 58.8 53 
           A 8.8 8.8 0 0 0 41.2 53 
           L 41.2 23.5 
           L 16 7.5 
           Z"
        className={primaryColor === "gradient" ? "" : primaryColor}
        fill={primaryColor === "gradient" ? "url(#unicoin-u-grad)" : "currentColor"}
      />

      {/* 2. White Headband Loop behind head */}
      <path
        d="M 31 71 A 19 19 0 0 1 69 71"
        className={whiteColor}
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* 3. Purple Head Circle */}
      <circle
        cx="50"
        cy="68"
        r="17"
        className={accentColor}
        fill="currentColor"
      />

      {/* 4. White VR Headset Goggles with Nose Notch */}
      <path
        d="M 35 67 
           L 65 67 
           A 4 4 0 0 1 69 71 
           L 69 79 
           A 4 4 0 0 1 65 83 
           L 55.5 83 
           A 5.5 5.5 0 0 1 44.5 83 
           L 35 83 
           A 4 4 0 0 1 31 79 
           L 31 71 
           A 4 4 0 0 1 35 67 
           Z"
        className={whiteColor}
        fill="currentColor"
      />

      {/* 5. Visor Slit (Purple/Accent colored cutout on goggles) */}
      <path
        d="M 36 72 L 64 72"
        className={accentColor}
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
