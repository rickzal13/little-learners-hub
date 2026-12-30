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
    <div className="px-safe pb-safe mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col items-center justify-between gap-3 py-2 sm:gap-5 sm:px-6 sm:py-4">
      {/* Extra-large category chips (zero failure, 1-row swipeable) */}
      <div className="no-scrollbar flex w-full max-w-2xl shrink-0 items-center justify-start gap-2 overflow-x-auto pb-1 sm:justify-center sm:gap-2.5">
        {TODDLER_CATEGORY_META.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`inline-flex min-h-[46px] shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-b-[3px] px-4 font-display text-sm font-bold transition active:translate-y-0.5 sm:min-h-[54px] sm:gap-2 sm:rounded-3xl sm:border-b-4 sm:px-5 sm:text-base ${
                active
                  ? 'border-orange-500 border-b-orange-600 bg-orange-300 text-orange-950 shadow-xs'
                  : 'border-white border-b-slate-200 bg-white/95 text-[#2d3142] hover:bg-orange-50'
              }`}
            >
              <span className="text-lg sm:text-xl">{cat.emoji}</span>
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Giant flashcard + giant side arrows (min 100px x 100px on tablet+) */}
      <div
        className="flex min-h-0 w-full flex-1 touch-pan-x items-center justify-center gap-3 sm:gap-6"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Kartu sebelumnya"
          className="clay-card hidden h-[104px] w-[104px] shrink-0 cursor-pointer items-center justify-center rounded-[2rem] border-2 border-white border-b-[6px] border-b-orange-300 bg-white/95 text-orange-600 transition hover:scale-105 active:translate-y-1 sm:flex"
        >
          <ChevronLeft className="h-12 w-12" strokeWidth={2.8} />
        </button>

        <div className="relative flex h-full min-h-0 w-full max-w-md flex-1 items-center justify-center">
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
              whileTap={{ scale: 0.94 }}
              className={`clay-card flex h-full max-h-[380px] min-h-0 w-full cursor-pointer flex-col items-center justify-center gap-4 rounded-[2.25rem] border-2 border-white border-b-[8px] bg-gradient-to-br p-5 text-center select-none sm:max-h-[440px] sm:gap-6 sm:rounded-[2.75rem] sm:border-b-[10px] sm:p-8 ${cardGradient}`}
            >
              <motion.div
                key={pulseCount}
                initial={{ scale: 1 }}
                animate={
                  pulseCount > 0
                    ? { scale: [1, 1.24, 0.94, 1.08, 1], rotate: [0, -6, 6, 0] }
                    : { y: [0, -5, 0] }
                }
                transition={
                  pulseCount > 0
                    ? { duration: 0.55 }
                    : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
                }
                className="flex h-32 w-32 items-center justify-center rounded-[2rem] bg-white/90 text-[5.5rem] leading-none shadow-inner min-[400px]:h-40 min-[400px]:w-40 min-[400px]:text-[6.5rem] sm:h-48 sm:w-48 sm:rounded-[2.5rem] sm:text-[8rem]"
              >
                {currentCard.illustration}
              </motion.div>

              <div className="flex flex-col items-center gap-1.5 sm:gap-2">
                <span className="font-display text-3xl font-bold tracking-wide text-[#2d3142] min-[400px]:text-4xl sm:text-5xl">
                  {currentCard.label}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1 font-display text-xs font-bold text-orange-700 shadow-2xs sm:px-4 sm:py-1.5 sm:text-sm">
                  <Volume2 className="h-3.5 w-3.5 text-orange-500 sm:h-4 sm:w-4" />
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
          className="clay-card hidden h-[104px] w-[104px] shrink-0 cursor-pointer items-center justify-center rounded-[2rem] border-2 border-white border-b-[6px] border-b-orange-300 bg-white/95 text-orange-600 transition hover:scale-105 active:translate-y-1 sm:flex"
        >
          <ChevronRight className="h-12 w-12" strokeWidth={2.8} />
        </button>
      </div>

      {/* Giant mobile navigation arrows (wide 50/50 split, fits 100dvh) */}
      <div className="flex w-full max-w-md shrink-0 items-center justify-between gap-3 sm:hidden">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Kartu sebelumnya"
          className="clay-card flex h-[80px] flex-1 cursor-pointer items-center justify-center rounded-[1.75rem] border-2 border-white border-b-[6px] border-b-orange-300 bg-white/95 text-orange-600 active:translate-y-1 min-[400px]:h-[88px]"
        >
          <ChevronLeft className="h-10 w-10" strokeWidth={2.8} />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Kartu berikutnya"
          className="clay-card flex h-[80px] flex-1 cursor-pointer items-center justify-center rounded-[1.75rem] border-2 border-white border-b-[6px] border-b-orange-300 bg-white/95 text-orange-600 active:translate-y-1 min-[400px]:h-[88px]"
        >
          <ChevronRight className="h-10 w-10" strokeWidth={2.8} />
        </button>
      </div>

      {/* Soft dot counter */}
      <p className="shrink-0 font-display text-xs font-bold text-orange-800/75 sm:text-sm">
        {safeIndex + 1} / {filteredCards.length}
      </p>
    </div>
  );
}
