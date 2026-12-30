'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { Home, RotateCcw, Star, Trophy } from 'lucide-react';
import type { GameResultSummary } from '@/lib/types';
import { playSfx } from '@/utils/sound';
import { MascotCompanion } from './MascotCompanion';
import { TactileButton } from './TactileButton';

interface GameResultCardProps {
  result: GameResultSummary;
  onPlayAgain: () => void;
  playAgainLabel?: string;
  backHref?: string;
  backLabel?: string;
}

export function GameResultCard({
  result,
  onPlayAgain,
  playAgainLabel = 'Main Lagi',
  backHref = '/kakak',
  backLabel = 'Menu Kakak',
}: GameResultCardProps) {
  useEffect(() => {
    playSfx('win');
    try {
      void confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#38bdf8', '#34d399', '#fbbf24', '#fb923c', '#f472b6'],
      });
    } catch {
      // Ignore confetti errors in unsupported environments
    }
  }, []);

  const heading =
    result.mode === 'vs'
      ? result.winner === 'seri'
        ? 'Wah, Hasilnya Seri! 🤝'
        : result.winner === 'kakak'
          ? 'Kakak Menang! 🎉'
          : 'Tamu Menang! 🎉'
      : 'Hebat Sekali! 🎉';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="clay-card mx-auto flex w-full max-w-lg flex-col items-center gap-5 rounded-[2.25rem] border-4 border-white bg-gradient-to-b from-amber-50 via-white to-sky-50 p-7 text-center sm:p-9"
    >
      <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-amber-200 to-yellow-400 text-amber-900 shadow-md">
        <Trophy className="h-10 w-10" />
      </div>

      <div>
        <p className="font-display text-sm font-bold tracking-wide text-sky-600 uppercase">
          {result.gameTitle}
        </p>
        <h2 className="font-display mt-1 text-3xl font-bold text-[#2d3142] sm:text-4xl">
          {heading}
        </h2>
        <p className="mt-1.5 text-base font-bold text-[#5c637a]">
          {result.scoreLabel}
        </p>
      </div>

      {result.mode === 'vs' &&
      result.kakakScore !== undefined &&
      result.tamuScore !== undefined ? (
        <div className="grid w-full grid-cols-2 gap-3">
          <div className="rounded-2xl border-2 border-sky-200 bg-sky-50 p-3">
            <p className="font-display text-xs font-bold text-sky-700 uppercase">
              Kakak
            </p>
            <p className="font-display text-3xl font-bold text-sky-950">
              {result.kakakScore}
            </p>
          </div>
          <div className="rounded-2xl border-2 border-orange-200 bg-orange-50 p-3">
            <p className="font-display text-xs font-bold text-orange-700 uppercase">
              Tamu
            </p>
            <p className="font-display text-3xl font-bold text-orange-950">
              {result.tamuScore}
            </p>
          </div>
        </div>
      ) : null}

      {result.starsEarned > 0 ? (
        <motion.div
          initial={{ scale: 0.7 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 14, delay: 0.15 }}
          className="inline-flex items-center gap-2 rounded-full border-2 border-amber-300 bg-gradient-to-r from-yellow-100 to-amber-200 px-5 py-2 font-display text-lg font-bold text-amber-950 shadow-sm"
        >
          <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
          +{result.starsEarned} Bintang Emas!
        </motion.div>
      ) : null}

      <MascotCompanion
        mood="cheer"
        size="sm"
        message="Mau main satu ronde lagi?"
      />

      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <TactileButton
          variant="mint"
          onClick={onPlayAgain}
          className="flex-1"
        >
          <RotateCcw className="h-5 w-5" />
          {playAgainLabel}
        </TactileButton>
        <Link
          href={backHref}
          onClick={() => playSfx('pop')}
          className="font-display inline-flex flex-1 items-center justify-center gap-2 rounded-3xl border-2 border-slate-200 border-b-[6px] border-b-slate-300 bg-white px-5 py-3 font-semibold text-[#2d3142] shadow-md transition hover:bg-slate-50 active:translate-y-1"
        >
          <Home className="h-5 w-5" />
          {backLabel}
        </Link>
      </div>
    </motion.div>
  );
}
