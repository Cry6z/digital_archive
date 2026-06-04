import React from "react";

export function BatikKawungBg({ className = "opacity-5" }: { className?: string }) {
  return (
    <div className={`absolute inset-0 pointer-events-none select-none ${className}`}>
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="kawung" width="80" height="80" patternUnits="userSpaceOnUse">
            {/* Background grids */}
            <rect width="80" height="80" fill="none" />
            
            {/* Main circles overlapping */}
            <circle cx="40" cy="40" r="38" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="38" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="80" cy="0" r="38" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="0" cy="80" r="38" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="80" cy="80" r="38" fill="none" stroke="currentColor" strokeWidth="1.5" />

            {/* Inner ellipse accents */}
            <path d="M 40,2 Q 45,20 40,38 Q 35,20 40,2 Z" fill="currentColor" opacity="0.15" />
            <path d="M 40,42 Q 45,60 40,78 Q 35,60 40,42 Z" fill="currentColor" opacity="0.15" />
            <path d="M 2,40 Q 20,45 38,40 Q 20,35 2,40 Z" fill="currentColor" opacity="0.15" />
            <path d="M 42,40 Q 60,45 78,40 Q 60,35 42,40 Z" fill="currentColor" opacity="0.15" />

            {/* Diagonal small diamonds in the intersection */}
            <circle cx="40" cy="40" r="4" fill="currentColor" />
            <circle cx="0" cy="0" r="4" fill="currentColor" />
            <circle cx="80" cy="0" r="4" fill="currentColor" />
            <circle cx="0" cy="80" r="4" fill="currentColor" />
            <circle cx="80" cy="80" r="4" fill="currentColor" />

            {/* Cross details */}
            <line x1="40" y1="30" x2="40" y2="50" stroke="currentColor" strokeWidth="1" />
            <line x1="30" y1="40" x2="50" y2="40" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#kawung)" />
      </svg>
    </div>
  );
}

export function BatikHeaderBorder() {
  return (
    <div className="h-1.5 w-full bg-gradient-to-r from-amber-800 via-amber-600 to-amber-950 opacity-90 relative overflow-hidden">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 opacity-40">
        <defs>
          <pattern id="border-pattern" width="10" height="6" patternUnits="userSpaceOnUse">
            <path d="M 0,0 L 5,5 L 10,0 Z" fill="#F5F5DC" />
            <path d="M 0,6 L 5,1 L 10,6 Z" fill="#D4AF37" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#border-pattern)" />
      </svg>
    </div>
  );
}

export function BatikLogoAccent() {
  return (
    <div className="relative flex items-center justify-center w-12 h-12 bg-amber-900/10 rounded-xl border border-amber-900/25 overflow-hidden">
      <BatikKawungBg className="opacity-30 text-amber-800" />
      <span className="font-bold text-amber-800 text-lg z-10 font-mono">AD</span>
    </div>
  );
}

export function BatikCornerDecoration() {
  return (
    <svg className="absolute top-0 right-0 w-24 h-24 text-amber-900/10 pointer-events-none" viewBox="0 0 100 100">
      <path d="M 100,0 L 0,0 C 20,20 40,30 50,50 C 60,70 80,80 100,100 Z" fill="currentColor" />
      <circle cx="85" cy="15" r="5" fill="currentColor" opacity="0.3" />
      <circle cx="70" cy="30" r="3" fill="currentColor" opacity="0.3" />
      <circle cx="55" cy="45" r="2" fill="currentColor" opacity="0.3" />
    </svg>
  );
}
