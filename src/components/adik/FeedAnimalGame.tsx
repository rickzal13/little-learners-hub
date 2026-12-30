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
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-between gap-5 px-4 py-4 sm:px-6">
      {/* Top bar: fullness hearts + big switch animal button */}
      <div className="flex w-full items-center justify-between gap-3">
        <div className="clay-card inline-flex items-center gap-2 rounded-full border-2 border-white bg-white/95 px-4 py-2.5">
          {Array.from({ length: BITES_TO_FULL }).map((_, idx) => {
            const filled = idx < bites;
            return (
              <motion.span
                key={idx}
                animate={filled ? { scale: [1, 1.35, 1] } : undefined}
                transition={{ duration: 0.35 }}
              >
                <Heart
                  className={`h-7 w-7 transition ${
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
          className="clay-button inline-flex min-h-[56px] cursor-pointer items-center gap-2 rounded-3xl border-2 border-white border-b-[5px] border-b-sky-300 bg-sky-100 px-4 font-display text-sm font-bold text-sky-900 shadow-sm sm:px-5 sm:text-base"
        >
          <RefreshCw className="h-5 w-5" />
          Ganti Hewan
        </button>
      </div>

      {/* Main adorable animal card */}
      <div className="relative flex w-full max-w-md flex-1 items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={animal.id}
            initial={{ opacity: 0, scale: 0.88, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: -16 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            className={`clay-card relative flex min-h-[290px] w-full flex-col items-center justify-center gap-4 rounded-[3rem] border-4 border-white border-b-[14px] bg-gradient-to-br p-7 text-center sm:min-h-[330px] ${animal.bgClass} ${animal.borderClass}`}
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
              className="flex h-40 w-40 cursor-pointer items-center justify-center rounded-[2.5rem] bg-white/90 text-[6.75rem] leading-none shadow-inner sm:h-44 sm:w-44 sm:text-[7.5rem]"
            >
              {animal.emoji}
            </motion.button>

            <div>
              <h1 className="font-display text-3xl font-bold text-[#2d3142] sm:text-4xl">
                {animal.name}
              </h1>
              <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-1 font-display text-sm font-bold text-orange-800 shadow-sm">
                <Sparkles className="h-4 w-4 text-amber-500" />
                {reactionText ?? `Yuk suapi ${animal.name}!`}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 3 giant tactile food buttons (>= 100px touch targets) */}
      <div className="pb-safe grid w-full max-w-2xl grid-cols-3 gap-3 sm:gap-5">
        {foods.map((food) => {
          const isFav = food.id === animal.favoriteFoodId;
          return (
            <motion.button
              key={`${animal.id}-${food.id}`}
              type="button"
              onClick={() => handleFeed(food)}
              disabled={Boolean(flyingFood) || mood === 'full'}
              whileHover={{ y: -5, scale: 1.04 }}
              whileTap={{ y: 4, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 360, damping: 18 }}
              className="clay-card relative flex min-h-[118px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[2rem] border-4 border-white border-b-[10px] border-b-orange-300 bg-white/95 p-3 text-center select-none disabled:opacity-65 sm:min-h-[136px] sm:p-4"
            >
              {isFav ? (
                <span
                  aria-hidden="true"
                  className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-amber-300 text-sm shadow-sm"
                >
                  ⭐
                </span>
              ) : null}
              <span className="text-5xl leading-none sm:text-6xl">
                {food.emoji}
              </span>
              <span className="font-display text-sm font-bold text-[#2d3142] sm:text-lg">
                {food.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
