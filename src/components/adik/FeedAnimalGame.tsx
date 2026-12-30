'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, RefreshCw, Sparkles } from 'lucide-react';
import {
  FEED_ANIMALS,
  getFoodItemsForAnimal,
  type FeedFoodItem,
} from '@/data/feedAnimals';
import { playSfx, speakIndonesian } from '@/utils/sound';

const BITES_TO_FULL = 3;

export function FeedAnimalGame() {
  const [animalIndex, setAnimalIndex] = useState(0);
  const [bites, setBites] = useState(0);
  const [flyingFood, setFlyingFood] = useState<FeedFoodItem | null>(null);
  const [mood, setMood] = useState<'idle' | 'happy' | 'favorite' | 'full'>(
    'idle'
  );
  const [reactionText, setReactionText] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((item) => item !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const animal = FEED_ANIMALS[animalIndex % FEED_ANIMALS.length];
  const foods = getFoodItemsForAnimal(animal);

  const switchAnimal = (nextIdx?: number) => {
    clearAllTimers();
    playSfx('boing');
    setAnimalIndex((prev) =>
      nextIdx !== undefined ? nextIdx : (prev + 1) % FEED_ANIMALS.length
    );
    setBites(0);
    setFlyingFood(null);
    setMood('idle');
    setReactionText(null);
  };

  const handleFeed = (food: FeedFoodItem) => {
    if (flyingFood || mood === 'full') return;

    const isFavorite = food.id === animal.favoriteFoodId;
    setFlyingFood(food);
    playSfx('pop');

    // Food reaches animal mouth
    scheduleTimer(() => {
      setFlyingFood(null);
      playSfx('munch');

      const nextBites = bites + 1;
      setBites(nextBites);

      if (nextBites >= BITES_TO_FULL) {
        setMood('full');
        setReactionText(animal.fullPhrase);
        playSfx('chime');
        speakIndonesian(
          animal.fullPhrase,
          `/audio/feed/${animal.id}-full.mp3`
        );
        scheduleTimer(() => {
          switchAnimal();
        }, 2100);
      } else if (isFavorite) {
        setMood('favorite');
        setReactionText(animal.favoritePhrase);
        playSfx('chime');
        speakIndonesian(
          animal.favoritePhrase,
          `/audio/feed/${animal.id}-favorite.mp3`
        );
        scheduleTimer(() => {
          setMood((curr) => (curr === 'favorite' ? 'idle' : curr));
        }, 1250);
      } else {
        setMood('happy');
        setReactionText(animal.happyPhrase);
        speakIndonesian(
          animal.happyPhrase,
          `/audio/feed/${animal.id}-happy.mp3`
        );
        scheduleTimer(() => {
          setMood((curr) => (curr === 'happy' ? 'idle' : curr));
        }, 1050);
      }
    }, 360);
  };

  return (
    <div className="px-safe pb-safe mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col items-center justify-between gap-3 py-2 sm:gap-5 sm:px-6 sm:py-4">
      {/* Top bar: fullness hearts + big switch animal button */}
      <div className="flex w-full shrink-0 items-center justify-between gap-3">
        <div className="clay-card inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-white/95 px-3.5 py-2 sm:gap-2 sm:px-4 sm:py-2.5">
          {Array.from({ length: BITES_TO_FULL }).map((_, idx) => {
            const filled = idx < bites;
            return (
              <motion.span
                key={idx}
                animate={filled ? { scale: [1, 1.35, 1] } : undefined}
                transition={{ duration: 0.35 }}
              >
                <Heart
                  className={`h-6 w-6 transition sm:h-7 sm:w-7 ${
                    filled
                      ? 'fill-rose-400 text-rose-500'
                      : 'fill-slate-100 text-slate-300'
                  }`}
                />
              </motion.span>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => switchAnimal()}
          className="clay-button inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-2xl border-2 border-white border-b-[4px] border-b-sky-300 bg-sky-100 px-3.5 font-display text-xs font-bold text-sky-900 shadow-xs sm:min-h-[54px] sm:rounded-3xl sm:px-5 sm:text-base"
        >
          <RefreshCw className="h-4 w-4 sm:h-5 sm:w-5" />
          Ganti Hewan
        </button>
      </div>

      {/* Main adorable animal card */}
      <div className="relative flex min-h-0 w-full max-w-md flex-1 items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={animal.id}
            initial={{ opacity: 0, scale: 0.88, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: -16 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            className={`clay-card relative flex h-full max-h-[340px] min-h-[220px] w-full flex-col items-center justify-center gap-3 rounded-[2.25rem] border-2 border-white border-b-[8px] bg-gradient-to-br p-5 text-center sm:min-h-[290px] sm:gap-4 sm:rounded-[2.75rem] sm:border-b-[10px] sm:p-7 ${animal.bgClass} ${animal.borderClass}`}
          >
            {/* Extra joyful hearts/sparkles for favorite or full state */}
            <AnimatePresence>
              {(mood === 'favorite' || mood === 'full') ? (
                <>
                  <motion.span
                    initial={{ scale: 0.4, opacity: 0, y: 10 }}
                    animate={{ scale: 1.3, opacity: 1, y: -26 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-6 left-8 text-4xl"
                  >
                    💖
                  </motion.span>
                  <motion.span
                    initial={{ scale: 0.4, opacity: 0, y: 10 }}
                    animate={{ scale: 1.35, opacity: 1, y: -30 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, delay: 0.08 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-6 right-8 text-4xl"
                  >
                    {mood === 'full' ? '🌟' : '✨'}
                  </motion.span>
                </>
              ) : null}
            </AnimatePresence>

            {/* Flying food animation arcing into mouth */}
            <AnimatePresence>
              {flyingFood ? (
                <motion.span
                  key={flyingFood.id}
                  initial={{ y: 150, scale: 1.35, opacity: 1 }}
                  animate={{ y: -8, scale: 0.45, opacity: 0.2 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.36, ease: 'easeInOut' }}
                  aria-hidden="true"
                  className="pointer-events-none absolute z-20 text-7xl"
                >
                  {flyingFood.emoji}
                </motion.span>
              ) : null}
            </AnimatePresence>

            <motion.button
              type="button"
              onClick={() => {
                playSfx('boing');
                speakIndonesian(`${animal.name} lapar nih, yuk kasih makan!`);
              }}
              aria-label={`Hewan ${animal.name}`}
              animate={
                mood === 'full'
                  ? { scale: [1, 1.18, 0.96, 1.14, 1], rotate: [0, -8, 8, -5, 0] }
                  : mood === 'favorite'
                    ? { scale: [1, 1.22, 0.95, 1.08, 1], y: [0, -14, 0] }
                    : mood === 'happy'
                      ? { scale: [1, 1.14, 0.97, 1] }
                      : { y: [0, -6, 0] }
              }
              transition={
                mood === 'idle'
                  ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.6 }
              }
              className="flex h-32 w-32 cursor-pointer items-center justify-center rounded-[2rem] bg-white/95 text-[5.25rem] leading-none shadow-inner min-[400px]:h-36 min-[400px]:w-36 min-[400px]:text-[6rem] sm:h-44 sm:w-44 sm:rounded-[2.5rem] sm:text-[7.25rem]"
            >
              {animal.emoji}
            </motion.button>

            <div>
              <h1 className="font-display text-2xl font-bold text-[#2d3142] sm:text-4xl">
                {animal.name}
              </h1>
              <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1 font-display text-xs font-bold text-orange-800 shadow-2xs sm:px-4 sm:text-sm">
                <Sparkles className="h-3.5 w-3.5 text-amber-500 sm:h-4 sm:w-4" />
                {reactionText ?? `Yuk suapi ${animal.name}!`}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 3 giant tactile food buttons */}
      <div className="grid w-full max-w-2xl shrink-0 grid-cols-3 gap-2.5 sm:gap-5">
        {foods.map((food) => {
          const isFav = food.id === animal.favoriteFoodId;
          return (
            <motion.button
              key={`${animal.id}-${food.id}`}
              type="button"
              onClick={() => handleFeed(food)}
              disabled={Boolean(flyingFood) || mood === 'full'}
              whileHover={{ y: -4, scale: 1.03 }}
              whileTap={{ y: 3, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 360, damping: 18 }}
              className="clay-card relative flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[1.75rem] border-2 border-white border-b-[6px] border-b-orange-300 bg-white/95 p-2.5 text-center select-none disabled:opacity-65 sm:min-h-[128px] sm:gap-1.5 sm:rounded-[2rem] sm:border-b-[8px] sm:p-4"
            >
              {isFav ? (
                <span
                  aria-hidden="true"
                  className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-amber-300 text-xs shadow-xs sm:h-8 sm:w-8 sm:text-sm"
                >
                  ⭐
                </span>
              ) : null}
              <span className="text-4xl leading-none sm:text-6xl">
                {food.emoji}
              </span>
              <span className="font-display text-xs font-bold text-[#2d3142] sm:text-lg">
                {food.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
