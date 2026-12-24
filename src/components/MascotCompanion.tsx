'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { playSfx } from '@/utils/sound';

const GREETINGS = [
  'Hai! Siap main hari ini? 🌟',
  'Wah, kamu hebat banget! 🚀',
  'Ayo fokus pelan-pelan ya! 💡',
  'Ketuk aku lagi dong! Hehe 😊',
  'Senyum dulu sebelum mulai! 🌈',
];

interface MascotCompanionProps {
  message?: string;
  mood?: 'happy' | 'cheer' | 'sleepy';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function MascotCompanion({
  message,
  mood = 'happy',
  size = 'md',
  className = '',
}: MascotCompanionProps) {
  const [tapCount, setTapCount] = useState(0);
  const [bubbleText, setBubbleText] = useState<string | null>(null);

  const dimension =
    size === 'sm' ? 'h-16 w-16' : size === 'lg' ? 'h-28 w-28' : 'h-20 w-20';

  const handleTap = () => {
    playSfx('boing');
    const next = tapCount + 1;
    setTapCount(next);
    setBubbleText(GREETINGS[next % GREETINGS.length]);
  };

  const activeMessage = bubbleText ?? message ?? null;

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <motion.button
        type="button"
        onClick={handleTap}
        aria-label="Maskot teman belajar MainFokus"
        animate={{
          y: [0, -5, 0],
          rotate: mood === 'cheer' ? [0, -4, 4, 0] : [0, 1.5, -1.5, 0],
        }}
        transition={{
          duration: mood === 'cheer' ? 1.8 : 3.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        whileTap={{ scale: 0.88, rotate: -8 }}
        className={`relative shrink-0 cursor-pointer rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${dimension}`}
      >
        <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-md">
          {/* Little floating ears / leaf sprout */}
          <ellipse cx="32" cy="24" rx="11" ry="13" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
          <ellipse cx="68" cy="24" rx="11" ry="13" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
          <ellipse cx="32" cy="24" rx="5.5" ry="7" fill="#FBCFE8" />
          <ellipse cx="68" cy="24" rx="5.5" ry="7" fill="#FBCFE8" />

          {/* Round soft body */}
          <rect
            x="16"
            y="24"
            width="68"
            height="64"
            rx="32"
            fill="#FFF7D6"
            stroke="#F59E0B"
            strokeWidth="3.5"
          />

          {/* Eyes */}
          {mood === 'sleepy' ? (
            <>
              <path
                d="M33 54c3 4 9 4 12 0"
                stroke="#2D3142"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M55 54c3 4 9 4 12 0"
                stroke="#2D3142"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
            </>
          ) : (
            <>
              <circle cx="38" cy="52" r="5" fill="#2D3142" />
              <circle cx="62" cy="52" r="5" fill="#2D3142" />
              <circle cx="36.5" cy="50" r="1.8" fill="#FFFFFF" />
              <circle cx="60.5" cy="50" r="1.8" fill="#FFFFFF" />
            </>
          )}

          {/* Rosy cheeks */}
          <ellipse cx="29" cy="61" rx="6" ry="4" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="71" cy="61" rx="6" ry="4" fill="#FDA4AF" opacity="0.65" />

          {/* Smile */}
          {mood === 'cheer' ? (
            <path
              d="M41 62c2 10 16 10 18 0H41Z"
              fill="#FB7185"
              stroke="#2D3142"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M42 63c3 5 13 5 16 0"
              stroke="#2D3142"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {/* Star badge on forehead */}
          <path
            d="M50 28l2.2 4.8 5.2.6-3.9 3.5 1.1 5.1-4.6-2.7-4.6 2.7 1.1-5.1-3.9-3.5 5.2-.6L50 28Z"
            fill="#38BDF8"
            stroke="#0284C7"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </motion.button>

      <AnimatePresence mode="wait">
        {activeMessage ? (
          <motion.div
            key={activeMessage}
            initial={{ opacity: 0, scale: 0.85, x: -6 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            className="clay-card relative max-w-[230px] rounded-2xl border-2 border-amber-200 bg-white px-4 py-2.5 text-sm font-bold text-[#2d3142]"
          >
            <span
              aria-hidden="true"
              className="absolute top-1/2 -left-2 h-3.5 w-3.5 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-amber-200 bg-white"
            />
            {activeMessage}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
