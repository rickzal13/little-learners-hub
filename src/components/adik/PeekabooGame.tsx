'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, Volume2 } from 'lucide-react';
import {
  STATIC_TODDLER_CARDS,
  resolvePeekabooAudioUrl,
} from '@/data/toddlerCards';
import type { ToddlerCard } from '@/lib/types';
import { playSfx, speakIndonesian } from '@/utils/sound';

const FALLBACK_ANIMALS = STATIC_TODDLER_CARDS.filter(
  (card) => card.category.toLowerCase() === 'hewan'
);

interface HidingSpotMeta {
  id: string;
  label: string;
  coverEmoji: string;
  coverBg: string;
  revealBg: string;
}

const HIDING_SPOTS: HidingSpotMeta[] = [
  {
    id: 'semak',
    label: 'Semak',
    coverEmoji: '🌿',
    coverBg: 'from-emerald-200 via-green-100 to-teal-200 border-b-emerald-500',
    revealBg: 'from-emerald-50 via-white to-lime-100 border-b-emerald-400',
  },
  {
    id: 'kado',
    label: 'Kado',
    coverEmoji: '🎁',
    coverBg: 'from-pink-200 via-rose-100 to-amber-200 border-b-pink-500',
    revealBg: 'from-pink-50 via-white to-yellow-100 border-b-pink-400',
  },
  {
    id: 'awan',
    label: 'Awan',
    coverEmoji: '☁️',
    coverBg: 'from-sky-200 via-cyan-100 to-indigo-200 border-b-sky-500',
    revealBg: 'from-sky-50 via-white to-cyan-100 border-b-sky-400',
  },
  {
    id: 'pintu',
    label: 'Pintu',
    coverEmoji: '🚪',
    coverBg: 'from-amber-200 via-yellow-100 to-orange-200 border-b-amber-500',
    revealBg: 'from-amber-50 via-white to-orange-100 border-b-amber-400',
  },
];

function pickNextAnimalIndex(
  poolLength: number,
  currentIndex: number,
  spotOffset: number
): number {
  if (poolLength <= 1) return 0;
  return (currentIndex + 1 + (spotOffset % 2)) % poolLength;
}

export function PeekabooGame() {
  const [animals, setAnimals] = useState<ToddlerCard[]>(FALLBACK_ANIMALS);
  const [revealed, setRevealed] = useState<boolean[]>([false, false, false, false]);
  const [animalIndices, setAnimalIndices] = useState<number[]>([0, 1, 2, 3]);
  const [peekCount, setPeekCount] = useState(0);
  const [sparkleSpot, setSparkleSpot] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/cards/toddler?category=hewan')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: ToddlerCard[] } | null) => {
        if (active && data?.items && data.items.length > 0) {
          setAnimals(data.items);
        }
      })
      .catch(() => {
        // Keep static fallback animals when offline
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleSpot = (spotIdx: number) => {
    const isCurrentlyOpen = revealed[spotIdx];
    const pool = animals.length > 0 ? animals : FALLBACK_ANIMALS;
    const currentAnimalIdx = animalIndices[spotIdx] % pool.length;
    const animal = pool[currentAnimalIdx];

    if (!isCurrentlyOpen) {
      // Reveal animal with "Cilukba!" sound + sparkle
      playSfx('peekaboo');
      const spoken = animal.audioText || animal.label;
      window.setTimeout(() => {
        speakIndonesian(
          `Cilukba! ${spoken}`,
          resolvePeekabooAudioUrl(animal) ?? animal.audioUrl
        );
      }, 140);

      setRevealed((prev) => prev.map((v, i) => (i === spotIdx ? true : v)));
      setPeekCount((prev) => prev + 1);
      setSparkleSpot(spotIdx);
      window.setTimeout(() => {
        setSparkleSpot((curr) => (curr === spotIdx ? null : curr));
      }, 750);
    } else {
      // Hide again and swap to a new animal behind the spot
      playSfx('pop');
      setRevealed((prev) => prev.map((v, i) => (i === spotIdx ? false : v)));
      setAnimalIndices((prev) =>
        prev.map((idx, i) =>
          i === spotIdx
            ? pickNextAnimalIndex(pool.length, idx, spotIdx + peekCount)
            : idx
        )
      );
    }
  };

  const pool = animals.length > 0 ? animals : FALLBACK_ANIMALS;

  return (
    <div className="px-safe pb-safe mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col items-center justify-center gap-3 py-2 sm:gap-5 sm:px-6 sm:py-4">
      {/* Gentle status badge */}
      <div className="clay-card inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-white bg-white/95 px-4 py-2 font-display text-sm font-bold text-emerald-950 sm:px-5 sm:py-2.5 sm:text-lg">
        <Sparkles className="h-4 w-4 text-amber-500 sm:h-5 sm:w-5" />
        {peekCount === 0
          ? 'Ketuk untuk bermain Cilukba!'
          : `${peekCount} kali ketemu teman lucu!`}
      </div>

      {/* 2x2 giant hiding spots (fits 100dvh on mobile & tablet) */}
      <div className="grid min-h-0 w-full max-w-2xl flex-1 grid-cols-2 grid-rows-2 gap-3 sm:max-h-[500px] sm:gap-5">
        {HIDING_SPOTS.map((spot, idx) => {
          const isOpen = revealed[idx];
          const animal = pool[animalIndices[idx] % pool.length];
          const showSparkle = sparkleSpot === idx;

          return (
            <motion.button
              key={spot.id}
              type="button"
              onClick={() => handleToggleSpot(idx)}
              whileHover={{ y: -3, scale: 1.015 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 360, damping: 20 }}
              aria-label={
                isOpen
                  ? `${animal.label}, ketuk untuk sembunyi`
                  : `Buka ${spot.label}`
              }
              className={`clay-card relative flex min-h-[150px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[2rem] border-2 border-white border-b-[6px] bg-gradient-to-br p-4 text-center select-none sm:rounded-[2.25rem] sm:border-b-[8px] sm:p-5 ${
                isOpen ? spot.revealBg : spot.coverBg
              }`}
            >
              {/* Soft sparkle burst on reveal */}
              <AnimatePresence>
                {showSparkle ? (
                  <motion.span
                    initial={{ scale: 0.4, opacity: 1, y: 0 }}
                    animate={{ scale: 1.5, opacity: 0, y: -36 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 right-4 text-4xl"
                  >
                    ✨
                  </motion.span>
                ) : null}
              </AnimatePresence>

              <AnimatePresence mode="wait">
                {!isOpen ? (
                  <motion.div
                    key="cover"
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1, y: [0, -5, 0] }}
                    exit={{ scale: 1.18, opacity: 0, rotate: -6 }}
                    transition={{
                      y: {
                        duration: 3 + idx * 0.35,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                      duration: 0.22,
                    }}
                    className="flex flex-col items-center gap-2"
                  >
                    <span className="text-[4.5rem] leading-none sm:text-[5.5rem]">
                      {spot.coverEmoji}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3.5 py-1 font-display text-sm font-bold text-[#2d3142] shadow-sm">
                      Ketuk {spot.label}!
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`animal-${animal.id}-${idx}`}
                    initial={{ scale: 0.3, y: 40, opacity: 0 }}
                    animate={{
                      scale: [0.3, 1.18, 0.96, 1],
                      y: [40, -10, 0],
                      opacity: 1,
                    }}
                    exit={{ scale: 0.6, y: 30, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                    className="flex flex-col items-center gap-2"
                  >
                    <span className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-white/90 text-[4.25rem] leading-none shadow-inner sm:h-28 sm:w-28 sm:text-[5rem]">
                      {animal.illustration}
                    </span>
                    <span className="font-display text-2xl font-bold text-[#2d3142] sm:text-3xl">
                      Cilukba! {animal.label}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-800">
                      <Volume2 className="h-3.5 w-3.5" />
                      Ketuk untuk sembunyi
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      <p className="shrink-0 text-center font-display text-xs font-bold text-emerald-900/70 sm:text-sm">
        Setiap dibuka lagi, bisa muncul hewan yang berbeda! 🐾
      </p>
    </div>
  );
}
