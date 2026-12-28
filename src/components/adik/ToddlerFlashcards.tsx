'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import {
  STATIC_TODDLER_CARDS,
  TODDLER_CATEGORY_META,
  resolveToddlerCardAudioUrl,
} from '@/data/toddlerCards';
import type { ToddlerCard } from '@/lib/types';
import { playSfx, speakIndonesian } from '@/utils/sound';

const CATEGORY_COLORS: Record<string, string> = {
  hewan: 'from-amber-100 via-yellow-50 to-orange-100 border-b-amber-400',
  buah: 'from-rose-100 via-pink-50 to-orange-100 border-b-rose-400',
  kendaraan: 'from-sky-100 via-cyan-50 to-emerald-100 border-b-sky-400',
  warna: 'from-violet-100 via-pink-50 to-yellow-100 border-b-violet-400',
  benda: 'from-emerald-100 via-teal-50 to-sky-100 border-b-emerald-400',
};

export function ToddlerFlashcards() {
  const [allCards, setAllCards] = useState<ToddlerCard[]>(STATIC_TODDLER_CARDS);
  const [selectedCategory, setSelectedCategory] = useState('semua');
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [pulseCount, setPulseCount] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/cards/toddler')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: ToddlerCard[] } | null) => {
        if (active && data?.items && data.items.length > 0) {
          setAllCards(data.items);
        }
      })
      .catch(() => {
        // Keep static fallback cards when offline
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredCards = useMemo(() => {
    if (selectedCategory === 'semua') return allCards;
    return allCards.filter(
      (c) => c.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [allCards, selectedCategory]);

  const safeIndex =
    filteredCards.length > 0 ? index % filteredCards.length : 0;
  const currentCard = filteredCards[safeIndex] ?? STATIC_TODDLER_CARDS[0];

  const handleCategoryChange = (catId: string) => {
    playSfx('pop');
    setSelectedCategory(catId);
    setIndex(0);
    setDirection(1);
  };

  const handlePrev = () => {
    if (filteredCards.length <= 1) return;
    playSfx('flip');
    setDirection(-1);
    setIndex(
      (prev) => (prev - 1 + filteredCards.length) % filteredCards.length
    );
  };

  const handleNext = () => {
    if (filteredCards.length <= 1) return;
    playSfx('flip');
    setDirection(1);
    setIndex((prev) => (prev + 1) % filteredCards.length);
  };

  const handleTapCard = () => {
    setPulseCount((prev) => prev + 1);
    playSfx('boing');
    speakIndonesian(
      currentCard.audioText || currentCard.label,
      resolveToddlerCardAudioUrl(currentCard)
    );
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    touchStartXRef.current = null;
    if (startX === null || endX === null) return;
    const delta = endX - startX;
    if (Math.abs(delta) > 48) {
      if (delta < 0) handleNext();
      else handlePrev();
    }
  };

  const cardGradient =
    CATEGORY_COLORS[currentCard.category.toLowerCase()] ??
    'from-yellow-100 via-amber-50 to-orange-100 border-b-amber-400';

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-between gap-5 px-4 py-4 sm:px-6">
      {/* Extra-large category chips (zero failure) */}
      <div className="no-scrollbar flex w-full max-w-2xl items-center justify-start gap-2.5 overflow-x-auto pb-1 sm:justify-center">
        {TODDLER_CATEGORY_META.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`inline-flex min-h-[56px] shrink-0 cursor-pointer items-center gap-2 rounded-3xl border-2 border-b-4 px-5 font-display text-base font-bold transition active:translate-y-0.5 ${
                active
                  ? 'border-orange-500 border-b-orange-600 bg-orange-300 text-orange-950 shadow-sm'
                  : 'border-white border-b-slate-200 bg-white/95 text-[#2d3142] hover:bg-orange-50'
              }`}
            >
              <span className="text-xl">{cat.emoji}</span>
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Giant flashcard + giant side arrows (min 100px x 100px) */}
      <div
        className="flex w-full flex-1 items-center justify-center gap-3 sm:gap-6"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Kartu sebelumnya"
          className="clay-card hidden h-[108px] w-[108px] shrink-0 cursor-pointer items-center justify-center rounded-[2rem] border-4 border-white border-b-[8px] border-b-orange-300 bg-white/95 text-orange-600 transition hover:scale-105 active:translate-y-1 sm:flex"
        >
          <ChevronLeft className="h-14 w-14" strokeWidth={2.8} />
        </button>

        <div className="relative flex w-full max-w-md flex-1 items-center justify-center">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.button
              key={`${selectedCategory}-${currentCard.id}`}
              type="button"
              onClick={handleTapCard}
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 70 : -70, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: direction > 0 ? -70 : 70, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              whileTap={{ scale: 0.93 }}
              className={`clay-card flex min-h-[360px] w-full cursor-pointer flex-col items-center justify-center gap-6 rounded-[3rem] border-4 border-white border-b-[14px] bg-gradient-to-br p-8 text-center select-none sm:min-h-[420px] ${cardGradient}`}
            >
              <motion.div
                key={pulseCount}
                initial={{ scale: 1 }}
                animate={
                  pulseCount > 0
                    ? { scale: [1, 1.28, 0.94, 1.08, 1], rotate: [0, -6, 6, 0] }
                    : { y: [0, -6, 0] }
                }
                transition={
                  pulseCount > 0
                    ? { duration: 0.55 }
                    : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
                }
                className="flex h-44 w-44 items-center justify-center rounded-[2.5rem] bg-white/85 text-[7rem] leading-none shadow-inner sm:h-52 sm:w-52 sm:text-[8.5rem]"
              >
                {currentCard.illustration}
              </motion.div>

              <div className="flex flex-col items-center gap-2">
                <span className="font-display text-4xl font-bold tracking-wide text-[#2d3142] sm:text-5xl">
                  {currentCard.label}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-1.5 font-display text-sm font-bold text-orange-700 shadow-sm">
                  <Volume2 className="h-4 w-4 text-orange-500" />
                  Sentuh untuk dengar suara!
                </span>
              </div>
            </motion.button>
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Kartu berikutnya"
          className="clay-card hidden h-[108px] w-[108px] shrink-0 cursor-pointer items-center justify-center rounded-[2rem] border-4 border-white border-b-[8px] border-b-orange-300 bg-white/95 text-orange-600 transition hover:scale-105 active:translate-y-1 sm:flex"
        >
          <ChevronRight className="h-14 w-14" strokeWidth={2.8} />
        </button>
      </div>

      {/* Giant mobile navigation arrows (>= 100px touch targets) */}
      <div className="pb-safe flex w-full max-w-md items-center justify-between gap-4 sm:hidden">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Kartu sebelumnya"
          className="clay-card flex h-[100px] flex-1 cursor-pointer items-center justify-center rounded-[2rem] border-4 border-white border-b-[8px] border-b-orange-300 bg-white/95 text-orange-600 active:translate-y-1"
        >
          <ChevronLeft className="h-12 w-12" strokeWidth={2.8} />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Kartu berikutnya"
          className="clay-card flex h-[100px] flex-1 cursor-pointer items-center justify-center rounded-[2rem] border-4 border-white border-b-[8px] border-b-orange-300 bg-white/95 text-orange-600 active:translate-y-1"
        >
          <ChevronRight className="h-12 w-12" strokeWidth={2.8} />
        </button>
      </div>

      {/* Soft dot counter */}
      <p className="hidden pb-2 font-display text-sm font-bold text-orange-800/75 sm:block">
        {safeIndex + 1} / {filteredCards.length}
      </p>
    </div>
  );
}
