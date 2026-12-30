'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { playPentatonicBubble } from '@/utils/sound';

interface Bubble {
  id: number;
  xPercent: number;
  size: number;
  duration: number;
  colorClass: string;
}

interface SparkleBurst {
  id: number;
  xPercent: number;
  bottomPx: number;
  emoji: string;
}

const BUBBLE_COLORS = [
  'from-sky-200/90 via-cyan-100/80 to-blue-300/80 border-sky-100',
  'from-pink-200/90 via-rose-100/80 to-fuchsia-200/80 border-pink-100',
  'from-amber-200/90 via-yellow-100/80 to-orange-200/80 border-amber-100',
  'from-emerald-200/90 via-teal-100/80 to-mint-200/80 border-emerald-100',
  'from-violet-200/90 via-purple-100/80 to-indigo-200/80 border-violet-100',
];

const SPARKLE_EMOJIS = ['✨', '⭐', '🌟', '💫', '💖'];

export function BubblePopGame() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [bursts, setBursts] = useState<SparkleBurst[]>([]);
  const [poppedCount, setPoppedCount] = useState(0);
  const nextIdRef = useRef(1);

  useEffect(() => {
    const spawnBubble = () => {
      const id = nextIdRef.current++;
      const size = 96 + Math.floor(Math.random() * 44); // Comfortable toddler target
      const bubble: Bubble = {
        id,
        xPercent: 12 + Math.random() * 72,
        size,
        duration: 7.5 + Math.random() * 4.5,
        colorClass:
          BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
      };
      setBubbles((prev) => [...prev.slice(-11), bubble]);
    };

    // Start with a few cheerful bubbles quickly after mount.
    const initialTimers = [0, 450, 950, 1500].map((delay) =>
      window.setTimeout(spawnBubble, delay)
    );
    const intervalId = window.setInterval(spawnBubble, 1250);

    return () => {
      initialTimers.forEach((t) => window.clearTimeout(t));
      window.clearInterval(intervalId);
    };
  }, []);

  const handlePop = (bubble: Bubble, e: React.PointerEvent<HTMLButtonElement>) => {
    playPentatonicBubble();
    setPoppedCount((prev) => prev + 1);
    setBubbles((prev) => prev.filter((item) => item.id !== bubble.id));

    const parent = e.currentTarget.parentElement;
    const rect = e.currentTarget.getBoundingClientRect();
    const parentRect = parent?.getBoundingClientRect();
    const bottomPx = parentRect
      ? Math.max(80, parentRect.bottom - rect.top - rect.height / 2)
      : 320;

    const burstId = nextIdRef.current++;
    const burst: SparkleBurst = {
      id: burstId,
      xPercent: bubble.xPercent,
      bottomPx,
      emoji: SPARKLE_EMOJIS[burstId % SPARKLE_EMOJIS.length],
    };
    setBursts((prev) => [...prev, burst]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 700);
  };

  return (
    <div className="relative flex min-h-0 flex-1 touch-none flex-col overflow-hidden bg-gradient-to-b from-sky-200/70 via-cyan-50/70 to-emerald-100/70 select-none">
      {/* Gentle top badge */}
      <div className="pointer-events-none relative z-20 flex justify-center pt-3">
        <span className="clay-card inline-flex items-center gap-2 rounded-full border-2 border-white bg-white/90 px-5 py-2 font-display text-lg font-bold text-sky-900">
          <Sparkles className="h-5 w-5 text-amber-500" />
          {poppedCount === 0
            ? 'Ketuk gelembungnya! 🫧'
            : `${poppedCount} Gelembung Pecah!`}
        </span>
      </div>

      {/* Floating bubbles viewport */}
      <div className="relative flex-1 overflow-hidden">
        <AnimatePresence>
          {bubbles.map((bubble) => (
            <motion.button
              key={bubble.id}
              type="button"
              onPointerDown={(e) => handlePop(bubble, e)}
              aria-label="Pecahkan gelembung"
              initial={{ y: '112vh', opacity: 0.9, scale: 0.85 }}
              animate={{
                y: '-25vh',
                x: [0, 14, -14, 0],
                opacity: [0.95, 1, 0.95, 0.7],
                scale: [0.95, 1.04, 0.98, 1],
              }}
              exit={{ scale: 1.5, opacity: 0, transition: { duration: 0.16 } }}
              transition={{
                y: { duration: bubble.duration, ease: 'linear' },
                x: {
                  duration: 3.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
                scale: {
                  duration: 2.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              }}
              onAnimationComplete={() => {
                setBubbles((prev) =>
                  prev.filter((item) => item.id !== bubble.id)
                );
              }}
              style={{
                left: `calc(${bubble.xPercent}% - ${bubble.size / 2}px)`,
                top: 0,
                width: bubble.size,
                height: bubble.size,
              }}
              className={`absolute cursor-pointer rounded-full border-4 bg-gradient-to-br shadow-[inset_0_-12px_20px_rgba(255,255,255,0.6),0_10px_22px_rgba(56,189,248,0.22)] select-none focus:outline-none ${bubble.colorClass}`}
            >
              {/* Shiny bubble reflection */}
              <span
                aria-hidden="true"
                className="absolute top-[18%] left-[20%] h-[22%] w-[32%] -rotate-30 rounded-full bg-white/80"
              />
              <span
                aria-hidden="true"
                className="absolute right-[22%] bottom-[20%] h-[10%] w-[10%] rounded-full bg-white/70"
              />
            </motion.button>
          ))}
        </AnimatePresence>

        {/* Sparkle bursts */}
        <AnimatePresence>
          {bursts.map((burst) => (
            <motion.div
              key={burst.id}
              initial={{ scale: 0.4, opacity: 1 }}
              animate={{ scale: 1.9, opacity: 0, y: -32 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              style={{
                left: `${burst.xPercent}%`,
                bottom: burst.bottomPx,
              }}
              className="pointer-events-none absolute -translate-x-1/2 text-5xl"
            >
              {burst.emoji}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
