import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onDone: () => void;
}

/**
 * Full-screen lavender startup motion inspired by magasapp.ir (.mh-splash).
 * Displays a lively bouncing Mark Ace-card emblem over a scaling soft shadow,
 * then exits smoothly into the app.
 */
export function SplashScreen({ onDone }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const holdMs = prefersReduced ? 350 : 1250;
    const exitMs = prefersReduced ? 80 : 280;

    const t1 = window.setTimeout(() => setExiting(true), holdMs);
    const t2 = window.setTimeout(() => onDone(), holdMs + exitMs);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onDone]);

  return (
    <div
      dir="rtl"
      data-testid="splash-screen"
      aria-label="در حال بارگذاری سامانه شمارش مارک"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#e7e2ff] transition-colors dark:bg-[#161230] ${
        exiting ? 'animate-splash-exit pointer-events-none' : ''
      }`}
    >
      <div className="relative flex flex-col items-center">
        {/* Bouncing Mark card mascot */}
        <div className="animate-splash-hop relative z-10">
          <svg
            width="128"
            height="156"
            viewBox="0 0 128 156"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="drop-shadow-[0_14px_24px_rgba(91,63,214,0.22)]"
          >
            {/* Tilted back accent card */}
            <rect
              x="16"
              y="18"
              width="86"
              height="118"
              rx="22"
              transform="rotate(-9 16 18)"
              fill="#5b3fd6"
            />
            {/* Front white card */}
            <rect x="26" y="14" width="86" height="122" rx="22" fill="#ffffff" />
            <rect x="27" y="15" width="84" height="120" rx="21" stroke="#dcd5ff" strokeWidth="2" />
            {/* Corner A */}
            <text
              x="44"
              y="40"
              direction="ltr"
              textAnchor="middle"
              fill="#1b2a4e"
              fontSize="18"
              fontWeight="900"
            >
              A
            </text>
            {/* Center Spade */}
            <path
              d="M69 48C69 48 45 71 45 85.5C45 94 52 100 59.5 100C64 100 67.5 97.4 69 94.4C70.5 97.4 74 100 78.5 100C86 100 93 94 93 85.5C93 71 69 48 69 48Z"
              fill="#5b3fd6"
            />
            <path d="M64.5 96L60 112H78L73.5 96H64.5Z" fill="#ffb648" />
            {/* Corner 10 */}
            <text
              x="93"
              y="122"
              direction="ltr"
              textAnchor="middle"
              fill="#646b84"
              fontSize="14"
              fontWeight="800"
            >
              ۱۰
            </text>
          </svg>
        </div>

        {/* Animated floor shadow matching Magas logo-motion */}
        <div
          aria-hidden="true"
          className="animate-splash-shadow mt-3 h-3.5 w-24 rounded-full bg-[#5b3fd6]/35 blur-[3px] dark:bg-black/60"
        />

        <span className="mt-5 text-2xl font-black tracking-tight text-[#1b2a4e] dark:text-[#f0f3ff]">
          مارک
        </span>
      </div>
    </div>
  );
}
