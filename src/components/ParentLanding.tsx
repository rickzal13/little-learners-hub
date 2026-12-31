'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Baby,
  BookOpen,
  Calculator,
  Clock,
  Gamepad2,
  Lock,
  Music,
  Palette,
  Rocket,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Swords,
  TimerOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HOME_GUIDE_TIPS } from '@/data/mascotGuide';
import { formatStars } from '@/lib/storage';
import type { ProfileMode, RestTimerOption } from '@/lib/types';
import { playSfx } from '@/utils/sound';
import { useApp } from './AppProvider';
import { MascotCompanion } from './MascotCompanion';
import { StickerDrawer } from './StickerDrawer';
import {
  AdikHeroBadge,
  KakakHeroBadge,
  MainFokusLogo,
  StorybookDecorations,
} from './StorybookDecorations';

const TIMER_CHOICES: { value: RestTimerOption; label: string }[] = [
  { value: 0, label: 'Tanpa Timer' },
  { value: 10, label: '10 Mnt' },
  { value: 15, label: '15 Mnt' },
  { value: 20, label: '20 Mnt' },
];

export function ParentLanding() {
  const router = useRouter();
  const {
    hydrated,
    stars,
    starHistory,
    completedStoryIds,
    completedBarModelIds,
    muted,
    toggleMuted,
    timerState,
    setRestTimer,
    openParental,
  } = useApp();
  const [starDetailOpen, setStarDetailOpen] = useState(false);
  const safeMuted = hydrated ? muted : false;
  const hasResettableProgress =
    hydrated &&
    (stars > 0 ||
      starHistory.length > 0 ||
      completedStoryIds.length > 0 ||
      completedBarModelIds.length > 0);

  const handleChooseMode = (mode: ProfileMode) => {
    playSfx('pop');
    // Re-apply timer so countdown starts freshly when parent launches the session.
    if (timerState.durationMinutes > 0) {
      setRestTimer(timerState.durationMinutes);
    }
    const targetRoute = mode === 'kakak' ? '/kakak' : '/adik';
    router.push(targetRoute);
  };

  return (
    <main className="storybook-bg dot-pattern relative flex min-h-dvh flex-col overflow-x-hidden">
      <StorybookDecorations />

      {/* Top minimal bar */}
      <header className="pt-safe px-safe relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-2 pb-2 sm:px-8">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <MainFokusLogo className="h-10 w-10 shrink-0 drop-shadow-sm sm:h-12 sm:w-12" />
          <div className="min-w-0">
            <p className="font-display text-xl leading-none font-bold tracking-tight text-[#2d3142] sm:text-2xl">
              Main<span className="text-sky-500">Fokus</span>
            </p>
            <p className="truncate text-[11px] font-bold text-[#5c637a] sm:text-xs">
              Belajar &amp; Bermain Sehat
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {hasResettableProgress ? (
            <button
              type="button"
              onClick={() => {
                playSfx('chime');
                setStarDetailOpen(true);
              }}
              aria-label={`Lihat detail ${formatStars(stars)} bintang dan soal selesai`}
              title="Lihat Detail Soal Selesai, Stiker & Reset"
              className="font-display inline-flex h-11 cursor-pointer items-center gap-1 rounded-2xl border-2 border-amber-300 border-b-[3px] border-b-amber-400 bg-gradient-to-b from-yellow-100 to-amber-200 px-2.5 text-sm font-bold text-amber-950 shadow-xs transition hover:brightness-105 active:translate-y-0.5 sm:h-12 sm:gap-1.5 sm:px-3.5"
            >
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
              <span>{formatStars(stars)}</span>
              <span className="hidden text-xs font-extrabold text-amber-800 sm:inline">
                · Detail
              </span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={toggleMuted}
            aria-label={safeMuted ? 'Nyalakan suara' : 'Matikan suara'}
            className="font-display inline-flex h-11 cursor-pointer items-center gap-2 rounded-2xl border-2 border-slate-200 border-b-[3px] border-b-slate-300 bg-white/95 px-3 text-sm font-semibold text-[#2d3142] shadow-xs transition hover:bg-white active:translate-y-0.5 sm:h-12 sm:px-4"
          >
            {safeMuted ? (
              <>
                <VolumeX className="h-4 w-4 text-rose-500 sm:h-5 sm:w-5" />
                <span className="hidden sm:inline">Suara Mati</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 text-emerald-600 sm:h-5 sm:w-5" />
                <span className="hidden sm:inline">Suara Aktif</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => openParental('menu')}
            aria-label="Menu Orang Tua"
            title="Menu Orang Tua (Timer & Reset Bintang)"
            className="font-display inline-flex h-11 cursor-pointer items-center justify-center gap-1 rounded-2xl border-2 border-amber-200 border-b-[3px] border-b-amber-300 bg-amber-50/95 px-2.5 text-xs font-bold text-amber-900 shadow-xs transition hover:bg-amber-100 active:translate-y-0.5 sm:h-12 sm:gap-1.5 sm:px-4 sm:text-sm"
          >
            <Lock className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="sm:hidden">Ortu</span>
            <span className="hidden sm:inline">Orang Tua</span>
          </button>
        </div>
      </header>

      {/* Main parent start content */}
      <section className="px-safe relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-4 py-3 sm:gap-7 sm:px-8 sm:py-6">
        {/* Heading + interactive mascot */}
        <div className="flex flex-col items-center gap-2 text-center sm:gap-3">
          <motion.span
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white/95 px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-amber-800 shadow-xs sm:gap-2 sm:px-4 sm:py-1.5 sm:text-sm"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-amber-500 sm:h-4 sm:w-4" />
            Mode Orang Tua · Siapkan &amp; Mulai Sesi
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="font-display text-2xl leading-tight font-bold text-[#2d3142] sm:text-4xl lg:text-5xl"
          >
            Siapa yang mau bermain{' '}
            <span className="relative inline-block text-sky-500">
              hari ini?
              <svg
                viewBox="0 0 180 16"
                className="absolute -bottom-1 left-0 w-full text-amber-300"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 11c48-10 124-10 172 0"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </motion.h1>

          <p className="max-w-xl text-sm font-semibold text-[#5c637a] sm:text-base lg:text-lg">
            Atur waktu main bila perlu, lalu pilih ruang belajar yang sesuai
            kategori si kecil. Tanpa iklan, tanpa video pasif!
          </p>
        </div>

        {/* 2-column category profile cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6">
          {/* Card 1: Anak */}
          <motion.button
            type="button"
            onClick={() => handleChooseMode('kakak')}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22, delay: 0.1 }}
            whileHover={{ y: -5, scale: 1.012 }}
            whileTap={{ y: 3, scale: 0.985 }}
            className="clay-card group relative flex min-h-[215px] cursor-pointer flex-col items-center justify-between overflow-hidden rounded-[2rem] border-2 border-sky-200/80 border-b-[6px] border-b-sky-400 bg-gradient-to-br from-white via-sky-50/80 to-emerald-50/70 p-5 text-center sm:min-h-[300px] sm:rounded-[2.25rem] sm:border-b-[8px] sm:p-7"
          >
            {/* Floating playful badges */}
            <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-sky-100 bg-white/95 px-3 py-1 font-display text-xs font-bold text-sky-700 shadow-xs sm:px-3.5 sm:py-1.5 sm:text-sm">
              <Rocket className="h-3.5 w-3.5 text-sky-500 sm:h-4 sm:w-4" />
              Anak
            </span>

            {hydrated && stars > 0 ? (
              <span className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 font-display text-xs font-bold text-amber-900 shadow-xs sm:top-6 sm:right-6 sm:px-3 sm:text-sm">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500 sm:h-4 sm:w-4" />
                {formatStars(stars)}
              </span>
            ) : null}

            <motion.div
              className="my-1 sm:my-2"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <KakakHeroBadge />
            </motion.div>

            <div className="space-y-2.5 sm:space-y-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-sky-950 sm:text-3xl lg:text-4xl">
                  Ruang Kakak
                </h2>
                <p className="mt-0.5 text-sm font-bold text-sky-800/80 sm:mt-1 sm:text-base">
                  Tantangan Angka, Fokus &amp; Cerita
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-sky-100 bg-white/90 px-2.5 py-0.5 text-[11px] font-extrabold text-sky-800 sm:px-3 sm:py-1 sm:text-xs">
                  <Calculator className="h-3 w-3 text-sky-500 sm:h-3.5 sm:w-3.5" />
                  Berhitung
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-violet-100 bg-white/90 px-2.5 py-0.5 text-[11px] font-extrabold text-violet-800 sm:px-3 sm:py-1 sm:text-xs">
                  <Sparkles className="h-3 w-3 text-violet-500 sm:h-3.5 sm:w-3.5" />
                  Bar Model
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-100 bg-white/90 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800 sm:px-3 sm:py-1 sm:text-xs">
                  <BookOpen className="h-3 w-3 text-emerald-500 sm:h-3.5 sm:w-3.5" />
                  Cerita 3D
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-100 bg-white/90 px-2.5 py-0.5 text-[11px] font-extrabold text-indigo-800 sm:px-3 sm:py-1 sm:text-xs">
                  <Swords className="h-3 w-3 text-indigo-500 sm:h-3.5 sm:w-3.5" />
                  Solo &amp; VS
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-100 bg-white/90 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800 sm:px-3 sm:py-1 sm:text-xs">
                  <Gamepad2 className="h-3 w-3 text-amber-500 sm:h-3.5 sm:w-3.5" />
                  5 Game
                </span>
              </div>
            </div>
          </motion.button>

          {/* Card 2: Toddler */}
          <motion.button
            type="button"
            onClick={() => handleChooseMode('adik')}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22, delay: 0.16 }}
            whileHover={{ y: -5, scale: 1.012 }}
            whileTap={{ y: 3, scale: 0.985 }}
            className="clay-card group relative flex min-h-[215px] cursor-pointer flex-col items-center justify-between overflow-hidden rounded-[2rem] border-2 border-orange-200/80 border-b-[6px] border-b-orange-400 bg-gradient-to-br from-white via-amber-50/80 to-orange-50/75 p-5 text-center sm:min-h-[300px] sm:rounded-[2.25rem] sm:border-b-[8px] sm:p-7"
          >
            <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-orange-100 bg-white/95 px-3 py-1 font-display text-xs font-bold text-orange-700 shadow-xs sm:px-3.5 sm:py-1.5 sm:text-sm">
              <Baby className="h-3.5 w-3.5 text-orange-500 sm:h-4 sm:w-4" />
              Toddler
            </span>

            <span className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full border border-pink-200 bg-pink-50 px-2.5 py-1 font-display text-[11px] font-bold text-pink-700 shadow-xs sm:top-6 sm:right-6 sm:px-3 sm:text-xs">
              <Sparkles className="h-3 w-3 text-pink-500 sm:h-3.5 sm:w-3.5" />
              Tenang
            </span>

            <motion.div
              className="my-1 sm:my-2"
              animate={{ y: [0, -5, 0], rotate: [0, 2, -2, 0] }}
              transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut' }}
            >
              <AdikHeroBadge />
            </motion.div>

            <div className="space-y-2.5 sm:space-y-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-orange-950 sm:text-3xl lg:text-4xl">
                  Ruang Adik
                </h2>
                <p className="mt-0.5 text-sm font-bold text-orange-800/80 sm:mt-1 sm:text-base">
                  Sentuh, Lihat &amp; Bunyi
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-orange-100 bg-white/90 px-2.5 py-0.5 text-[11px] font-extrabold text-orange-800 sm:px-3 sm:py-1 sm:text-xs">
                  <Palette className="h-3 w-3 text-orange-500 sm:h-3.5 sm:w-3.5" />
                  Kartu Besar
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-pink-100 bg-white/90 px-2.5 py-0.5 text-[11px] font-extrabold text-pink-800 sm:px-3 sm:py-1 sm:text-xs">
                  <Music className="h-3 w-3 text-pink-500 sm:h-3.5 sm:w-3.5" />
                  Bunyi &amp; Suara
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-100 bg-white/90 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800 sm:px-3 sm:py-1 sm:text-xs">
                  <Smile className="h-3 w-3 text-emerald-500 sm:h-3.5 sm:w-3.5" />
                  Tanpa Salah
                </span>
              </div>
            </div>
          </motion.button>
        </div>

        {/* Bottom parent Rest Timer bar + interactive mascot */}
        <div className="pb-safe flex flex-col items-center justify-between gap-3 sm:flex-row sm:gap-4">
          <div className="clay-card flex w-full flex-col gap-2 rounded-3xl border-2 border-slate-100 bg-white/95 p-3 sm:w-auto sm:flex-row sm:items-center sm:gap-3 sm:px-5">
            <span className="flex items-center justify-center gap-1.5 font-display text-xs font-bold text-[#2d3142] sm:justify-start sm:text-sm">
              <Clock className="h-4 w-4 text-emerald-500" />
              Batas Main:
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {TIMER_CHOICES.map((opt) => {
                const active =
                  (hydrated ? timerState.durationMinutes : 0) === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      playSfx('pop');
                      setRestTimer(opt.value);
                    }}
                    className={`inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1 rounded-2xl px-2 py-2 font-display text-[11px] font-bold transition sm:px-3.5 sm:text-sm ${
                      active
                        ? 'bg-emerald-400 text-emerald-950 shadow-xs ring-2 ring-emerald-500/35'
                        : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
                    }`}
                  >
                    {opt.value === 0 ? (
                      <TimerOff className="hidden h-3.5 w-3.5 sm:inline" />
                    ) : null}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <MascotCompanion
            size="sm"
            tips={HOME_GUIDE_TIPS}
            message="Ketuk aku untuk lihat fungsi tiap game! 😊"
          />
        </div>
      </section>

      <StickerDrawer
        open={starDetailOpen}
        onClose={() => setStarDetailOpen(false)}
        totalStars={hydrated ? stars : 0}
        initialTab="history"
      />
    </main>
  );
}
