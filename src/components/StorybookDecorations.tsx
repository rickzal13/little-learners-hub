'use client';

import { motion } from 'framer-motion';

/**
 * Playful floating storybook SVG decorations used behind landing and hub screens.
 */
export function StorybookDecorations() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden opacity-45 sm:opacity-70"
    >
      {/* Top-left fluffy cloud */}
      <svg
        viewBox="0 0 180 90"
        className="animate-float-drift absolute top-6 -left-6 w-36 text-white/80 drop-shadow-sm sm:w-48"
        fill="currentColor"
      >
        <path d="M40 78h104a26 26 0 0 0 2-52 34 34 0 0 0-64-10 24 24 0 0 0-38 22 20 20 0 0 0-4 40Z" />
      </svg>

      {/* Top-right fluffy cloud */}
      <svg
        viewBox="0 0 180 90"
        className="animate-float-slow absolute top-14 -right-8 w-40 text-white/75 drop-shadow-sm sm:w-52"
        fill="currentColor"
      >
        <path d="M36 78h110a24 24 0 0 0 4-48 32 32 0 0 0-60-12 22 22 0 0 0-40 16 22 22 0 0 0-14 44Z" />
      </svg>

      {/* Bottom-left soft pastel hill wave */}
      <svg
        viewBox="0 0 400 120"
        className="absolute -bottom-2 -left-10 w-80 text-emerald-200/45 sm:w-[28rem]"
        fill="currentColor"
      >
        <path d="M0 120V64C70 10 160 12 240 52s120 40 160 68H0Z" />
      </svg>

      {/* Bottom-right soft pastel hill wave */}
      <svg
        viewBox="0 0 400 120"
        className="absolute -right-10 -bottom-2 w-80 text-amber-200/45 sm:w-[28rem]"
        fill="currentColor"
      >
        <path d="M400 120V56C320 6 220 14 140 56S40 96 0 120h400Z" />
      </svg>

      {/* Twinkling star accents */}
      <motion.svg
        viewBox="0 0 40 40"
        className="animate-twinkle absolute top-[18%] left-[4%] hidden w-7 text-amber-300 sm:block lg:left-[10%]"
        fill="currentColor"
      >
        <path d="M20 2l4.8 11.4L37 15l-9.2 8.2L30.4 36 20 29.4 9.6 36l2.6-12.8L3 15l12.2-1.6L20 2Z" />
      </motion.svg>

      <motion.svg
        viewBox="0 0 40 40"
        className="animate-twinkle absolute top-[26%] right-[16%] w-6 text-pink-300"
        style={{ animationDelay: '1.1s' }}
        fill="currentColor"
      >
        <path d="M20 2l4.8 11.4L37 15l-9.2 8.2L30.4 36 20 29.4 9.6 36l2.6-12.8L3 15l12.2-1.6L20 2Z" />
      </motion.svg>

      <motion.svg
        viewBox="0 0 40 40"
        className="animate-twinkle absolute bottom-[22%] left-[8%] hidden w-6 text-sky-300 sm:block"
        style={{ animationDelay: '0.6s' }}
        fill="currentColor"
      >
        <path d="M20 2l4.8 11.4L37 15l-9.2 8.2L30.4 36 20 29.4 9.6 36l2.6-12.8L3 15l12.2-1.6L20 2Z" />
      </motion.svg>

      {/* Subtle pastel bubbles */}
      <div className="animate-float-slow absolute bottom-20 left-[28%] hidden h-8 w-8 rounded-full border-2 border-white/80 bg-sky-200/35 sm:block" />
      <div
        className="animate-float-drift absolute top-1/3 right-[8%] hidden h-10 w-10 rounded-full border-2 border-white/80 bg-yellow-200/35 sm:block"
        style={{ animationDelay: '1.6s' }}
      />
    </div>
  );
}

/**
 * Playful star-cloud logo mark for MainFokus.
 */
export function MainFokusLogo({ className = 'h-11 w-11' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="20"
        fill="url(#mf-bg)"
      />
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="20"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="3"
      />
      {/* Smiling sun/star badge */}
      <path
        d="M32 13l5.2 10.6 11.7 1.7-8.4 8.2 2 11.6L32 39.6 21.5 45.1l2-11.6-8.4-8.2 11.7-1.7L32 13Z"
        fill="#FFF7D6"
        stroke="#F59E0B"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="27.5" cy="30" r="2.1" fill="#2D3142" />
      <circle cx="36.5" cy="30" r="2.1" fill="#2D3142" />
      <path
        d="M28 34.5c1.6 2 6.4 2 8 0"
        stroke="#2D3142"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient
          id="mf-bg"
          x1="8"
          y1="8"
          x2="56"
          y2="56"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#38BDF8" />
          <stop offset="0.55" stopColor="#6EE7B7" />
          <stop offset="1" stopColor="#FCD34D" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Friendly illustrated badge for the Anak / Kakak card.
 */
export function KakakHeroBadge() {
  return (
    <svg
      viewBox="0 0 180 140"
      className="h-24 w-32 drop-shadow-md sm:h-32 sm:w-44 lg:h-36 lg:w-48"
      fill="none"
      aria-hidden="true"
    >
      {/* Orbit ring */}
      <ellipse
        cx="90"
        cy="78"
        rx="70"
        ry="24"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="4"
        strokeDasharray="10 8"
        transform="rotate(-12 90 78)"
      />
      {/* Planet */}
      <circle cx="136" cy="96" r="16" fill="#FDE68A" />
      <circle cx="131" cy="91" r="4" fill="#F59E0B" opacity="0.45" />
      {/* Rocket body */}
      <g transform="rotate(-18 86 68)">
        <path
          d="M86 24c16 14 22 34 22 54H64c0-20 6-40 22-54Z"
          fill="#FFFFFF"
          stroke="#0284C7"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M86 24c9 8 15 18 19 28H67c4-10 10-20 19-28Z"
          fill="#38BDF8"
        />
        <path
          d="M64 62l-16 18 16 2V62ZM108 62l16 18-16 2V62Z"
          fill="#FB7185"
          stroke="#E11D48"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="86" cy="60" r="10" fill="#BAE6FD" stroke="#0284C7" strokeWidth="3" />
        <circle cx="83" cy="57" r="3" fill="#FFFFFF" />
        {/* Flame */}
        <path
          d="M74 78c0 14 12 24 12 24s12-10 12-24H74Z"
          fill="#FBBF24"
        />
        <path
          d="M79 78c0 8 7 14 7 14s7-6 7-14H79Z"
          fill="#F97316"
        />
      </g>
      {/* Cute floating star */}
      <path
        d="M42 36l3.2 7.5 8.1.9-6 5.4 1.7 8-7-4.1-7 4.1 1.7-8-6-5.4 8.1-.9L42 36Z"
        fill="#FACC15"
        stroke="#CA8A04"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Friendly illustrated badge for the Toddler / Adik card.
 */
export function AdikHeroBadge() {
  return (
    <svg
      viewBox="0 0 180 140"
      className="h-24 w-32 drop-shadow-md sm:h-32 sm:w-44 lg:h-36 lg:w-48"
      fill="none"
      aria-hidden="true"
    >
      {/* Rainbow arcs */}
      <path
        d="M36 96a54 54 0 0 1 108 0"
        stroke="#FB7185"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M47 96a43 43 0 0 1 86 0"
        stroke="#FBBF24"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M58 96a32 32 0 0 1 64 0"
        stroke="#34D399"
        strokeWidth="9"
        strokeLinecap="round"
      />
      {/* Smiling bear buddy */}
      <circle cx="68" cy="70" r="10" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
      <circle cx="112" cy="70" r="10" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
      <circle cx="90" cy="88" r="24" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
      <circle cx="81" cy="84" r="3.2" fill="#2D3142" />
      <circle cx="99" cy="84" r="3.2" fill="#2D3142" />
      <circle cx="75" cy="91" r="4" fill="#FDA4AF" opacity="0.7" />
      <circle cx="105" cy="91" r="4" fill="#FDA4AF" opacity="0.7" />
      <path
        d="M84 95c2.2 3.2 9.8 3.2 12 0"
        stroke="#2D3142"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <ellipse cx="90" cy="90" rx="4.2" ry="3" fill="#B45309" />
      {/* Floating pastel bubbles */}
      <circle cx="32" cy="48" r="11" fill="#BAE6FD" fillOpacity="0.85" stroke="#FFFFFF" strokeWidth="2.5" />
      <circle cx="28" cy="44" r="3" fill="#FFFFFF" />
      <circle cx="148" cy="42" r="14" fill="#FBCFE8" fillOpacity="0.85" stroke="#FFFFFF" strokeWidth="2.5" />
      <circle cx="143" cy="37" r="3.5" fill="#FFFFFF" />
      <circle cx="156" cy="74" r="8" fill="#A7F3D0" fillOpacity="0.85" stroke="#FFFFFF" strokeWidth="2" />
    </svg>
  );
}
