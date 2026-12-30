'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Baby,
  Blocks,
  BookOpen,
  BookOpenCheck,
  Calculator,
  Clock,
  Gamepad2,
  Layers,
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
import type { ProfileMode, RestTimerOption } from '@/lib/types';
import { playSfx } from '@/utils/sound';
import { useApp } from './AppProvider';
import { MascotCompanion } from './MascotCompanion';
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
    completedStoryIds,
    completedBarModelIds,
    muted,
    toggleMuted,
    timerState,
    setRestTimer,
    openParental,
  } = useApp();
  const safeMuted = hydrated ? muted : false;
  const hasResettableProgress =
    hydrated &&
    (stars > 0 ||
      completedStoryIds.length > 0 ||
      completedBarModelIds.length > 0);

  const handleChooseMode = (mode: ProfileMode) => {
    playSfx('pop');
    // Re-apply timer so countdown starts freshly when parent launches the session.
    if (timerState.durationMinutes > 0) {
      setRestTimer(timerState.durationMinutes);
    }
    const targetRoute =
      mode === 'kakak'
        ? '/kakak'
        : mode === 'bar-model'
          ? '/bar-model'
          : '/adik';
    router.push(targetRoute);
  };

  return (
    <main className="storybook-bg dot-pattern relative flex min-h-dvh flex-col overflow-x-hidden">
      <StorybookDecorations />

      {/* Top minimal bar */}
      <header className="pt-safe relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 pb-2 sm:px-8">
        <div className="flex items-center gap-3">
          <MainFokusLogo className="h-12 w-12 drop-shadow-sm" />
          <div>
            <p className="font-display text-2xl leading-none font-bold tracking-tight text-[#2d3142]">
              Main<span className="text-sky-500">Fokus</span>
            </p>
            <p className="text-xs font-bold text-[#5c637a]">
              Belajar &amp; Bermain Sehat
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasResettableProgress ? (
            <button
              type="button"
              onClick={() => openParental('reset')}
              aria-label={`Reset ${stars} bintang dan progres`}
              title="Reset Bintang & Progres (Orang Tua)"
              className="font-display inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-amber-300 border-b-4 border-b-amber-400 bg-gradient-to-b from-yellow-100 to-amber-200 px-3 text-sm font-bold text-amber-950 shadow-sm transition hover:brightness-105 active:translate-y-0.5 sm:px-3.5"
            >
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
              <span>{stars}</span>
              <span className="hidden text-xs font-extrabold text-amber-800 sm:inline">
                · Reset
              </span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={toggleMuted}
            aria-label={safeMuted ? 'Nyalakan suara' : 'Matikan suara'}
            className="font-display inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl border-2 border-slate-200 border-b-4 border-b-slate-300 bg-white/95 px-4 text-sm font-semibold text-[#2d3142] shadow-sm transition hover:bg-white active:translate-y-0.5"
          >
            {safeMuted ? (
              <>
                <VolumeX className="h-5 w-5 text-rose-500" />
                <span className="hidden sm:inline">Suara Mati</span>
              </>
            ) : (
              <>
                <Volume2 className="h-5 w-5 text-emerald-600" />
                <span className="hidden sm:inline">Suara Aktif</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => openParental('menu')}
            aria-label="Menu Orang Tua"
            title="Menu Orang Tua (Timer & Reset Bintang)"
            className="font-display inline-flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 border-amber-200 border-b-4 border-b-amber-300 bg-amber-50/95 px-3.5 text-sm font-bold text-amber-800 shadow-sm transition hover:bg-amber-100 active:translate-y-0.5 sm:px-4"
          >
            <Lock className="h-5 w-5" />
            <span className="hidden sm:inline">Orang Tua</span>
          </button>
        </div>
      </header>

      {/* Main parent start content */}
      <section className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-6 px-4 py-5 sm:gap-8 sm:px-8">
        {/* Heading + interactive mascot */}
        <div className="flex flex-col items-center gap-3 text-center">
          <motion.span
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full border-2 border-amber-200 bg-white/90 px-4 py-1.5 text-xs font-extrabold tracking-wide text-amber-800 shadow-sm sm:text-sm"
          >
            <ShieldCheck className="h-4 w-4 text-amber-500" />
            Mode Orang Tua · Siapkan &amp; Mulai Sesi
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="font-display text-3xl leading-tight font-bold text-[#2d3142] sm:text-5xl"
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

          <p className="max-w-xl text-base font-semibold text-[#5c637a] sm:text-lg">
            Atur waktu main bila perlu, lalu pilih ruang belajar yang sesuai
            kategori si kecil. Tanpa iklan, tanpa video pasif!
          </p>
        </div>

        {/* 3-column category profile cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-7">
          {/* Card 1: Anak */}
          <motion.button
            type="button"
            onClick={() => handleChooseMode('kakak')}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22, delay: 0.1 }}
            whileHover={{ y: -6, scale: 1.015 }}
            whileTap={{ y: 4, scale: 0.98 }}
            className="clay-card group relative flex min-h-[290px] cursor-pointer flex-col items-center justify-between overflow-hidden rounded-[2.25rem] border-4 border-white border-b-[10px] border-b-sky-400 bg-gradient-to-br from-sky-100 via-sky-50 to-emerald-100 p-7 text-center sm:min-h-[340px] sm:p-8"
          >
            {/* Floating playful badges */}
            <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-white/90 px-3.5 py-1.5 font-display text-sm font-bold text-sky-700 shadow-sm">
              <Rocket className="h-4 w-4 text-sky-500" />
              Anak
            </span>

            {hydrated && stars > 0 ? (
              <span className="absolute top-6 right-6 inline-flex items-center gap-1 rounded-full border-2 border-amber-300 bg-amber-100 px-3 py-1 font-display text-sm font-bold text-amber-900 shadow-sm">
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                {stars}
              </span>
            ) : null}

            <motion.div
              className="my-2"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <KakakHeroBadge />
            </motion.div>

            <div className="space-y-3">
              <div>
                <h2 className="font-display text-3xl font-bold text-sky-950 sm:text-4xl">
                  Ruang Kakak
                </h2>
                <p className="mt-1 text-base font-bold text-sky-800/85">
                  Tantangan Angka, Fokus &amp; Cerita
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-sky-800">
                  <Calculator className="h-3.5 w-3.5 text-sky-500" />
                  Berhitung
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-emerald-800">
                  <BookOpen className="h-3.5 w-3.5 text-emerald-500" />
                  Cerita 3D
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-indigo-800">
                  <Swords className="h-3.5 w-3.5 text-indigo-500" />
                  Solo &amp; VS
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-amber-800">
                  <Gamepad2 className="h-3.5 w-3.5 text-amber-500" />
                  4 Game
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
            whileHover={{ y: -6, scale: 1.015 }}
            whileTap={{ y: 4, scale: 0.98 }}
            className="clay-card group relative flex min-h-[290px] cursor-pointer flex-col items-center justify-between overflow-hidden rounded-[2.25rem] border-4 border-white border-b-[10px] border-b-orange-400 bg-gradient-to-br from-yellow-100 via-amber-50 to-orange-100 p-7 text-center sm:min-h-[340px] sm:p-8"
          >
            <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-white/90 px-3.5 py-1.5 font-display text-sm font-bold text-orange-700 shadow-sm">
              <Baby className="h-4 w-4 text-orange-500" />
              Toddler
            </span>

            <span className="absolute top-6 right-6 inline-flex items-center gap-1 rounded-full border-2 border-pink-200 bg-pink-50 px-3 py-1 font-display text-xs font-bold text-pink-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-pink-500" />
              Tenang
            </span>

            <motion.div
              className="my-2"
              animate={{ y: [0, -6, 0], rotate: [0, 2, -2, 0] }}
              transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut' }}
            >
              <AdikHeroBadge />
            </motion.div>

            <div className="space-y-3">
              <div>
                <h2 className="font-display text-3xl font-bold text-orange-950 sm:text-4xl">
                  Ruang Adik
                </h2>
                <p className="mt-1 text-base font-bold text-orange-800/85">
                  Sentuh, Lihat &amp; Bunyi
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-orange-800">
                  <Palette className="h-3.5 w-3.5 text-orange-500" />
                  Kartu Besar
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-pink-800">
                  <Music className="h-3.5 w-3.5 text-pink-500" />
                  Bunyi &amp; Suara
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-emerald-800">
                  <Smile className="h-3.5 w-3.5 text-emerald-500" />
                  Tanpa Salah
                </span>
              </div>
            </div>
          </motion.button>

          {/* Card 3: Penalaran / Singapore Math */}
          <motion.button
            type="button"
            onClick={() => handleChooseMode('bar-model')}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22, delay: 0.22 }}
            whileHover={{ y: -6, scale: 1.015 }}
            whileTap={{ y: 4, scale: 0.98 }}
            className="clay-card group relative flex min-h-[290px] cursor-pointer flex-col items-center justify-between overflow-hidden rounded-[2.25rem] border-4 border-white border-b-[10px] border-b-violet-400 bg-gradient-to-br from-violet-100 via-purple-50 to-indigo-100 p-7 text-center sm:min-h-[340px] sm:p-8"
          >
            <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-white/90 px-3.5 py-1.5 font-display text-sm font-bold text-violet-700 shadow-sm">
              <Blocks className="h-4 w-4 text-violet-500" />
              Penalaran
            </span>

            <span className="absolute top-6 right-6 inline-flex items-center gap-1 rounded-full border-2 border-amber-300 bg-amber-100 px-3 py-1 font-display text-xs font-bold text-amber-900 shadow-sm">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
              +2 ⭐ / soal baru
            </span>

            <motion.div
              className="my-2"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3.9, repeat: Infinity, ease: 'easeInOut' }}
            >
              <svg
                viewBox="0 0 180 140"
                className="h-32 w-44 drop-shadow-md sm:h-36 sm:w-48"
                fill="none"
                aria-hidden="true"
              >
                {/* Soft backdrop card */}
                <rect
                  x="16"
                  y="24"
                  width="148"
                  height="92"
                  rx="24"
                  fill="#FFFFFF"
                  fillOpacity="0.88"
                  stroke="#DDD6FE"
                  strokeWidth="3"
                />
                {/* Top bar row: two colored blocks */}
                <rect
                  x="30"
                  y="42"
                  width="74"
                  height="28"
                  rx="10"
                  fill="#7DD3FC"
                  stroke="#0284C7"
                  strokeWidth="2.5"
                />
                <rect
                  x="108"
                  y="42"
                  width="42"
                  height="28"
                  rx="10"
                  fill="#6EE7B7"
                  stroke="#059669"
                  strokeWidth="2.5"
                />
                {/* Bottom bar row: whole target block with ? */}
                <rect
                  x="30"
                  y="78"
                  width="120"
                  height="24"
                  rx="10"
                  fill="#FDE68A"
                  stroke="#D97706"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
                <text
                  x="90"
                  y="95"
                  textAnchor="middle"
                  fill="#92400E"
                  fontSize="15"
                  fontWeight="800"
                >
                  ?
                </text>
                {/* Sparkle accent */}
                <path
                  d="M150 18l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-7Z"
                  fill="#FACC15"
                  stroke="#CA8A04"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>

            <div className="space-y-3">
              <div>
                <h2 className="font-display text-3xl font-bold text-violet-950 sm:text-4xl">
                  Singapore Math
                </h2>
                <p className="mt-1 text-base font-bold text-violet-800/85">
                  Model Batang &amp; Soal Cerita
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-violet-800">
                  <Blocks className="h-3.5 w-3.5 text-violet-500" />
                  Bar Model
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-indigo-800">
                  <Layers className="h-3.5 w-3.5 text-indigo-500" />
                  Langkah Bertahap
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-emerald-800">
                  <BookOpenCheck className="h-3.5 w-3.5 text-emerald-500" />
                  Panduan Ortu
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-amber-800">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  +2 Bintang
                </span>
              </div>
            </div>
          </motion.button>
        </div>

        {/* Bottom parent Rest Timer bar + interactive mascot */}
        <div className="pb-safe flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="clay-card flex w-full flex-col gap-2.5 rounded-3xl border-2 border-white bg-white/90 p-3.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3 sm:px-5">
            <span className="flex items-center justify-center gap-1.5 font-display text-sm font-bold text-[#2d3142] sm:justify-start">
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
                    className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-2xl px-2.5 py-2 font-display text-xs font-bold transition sm:px-3.5 sm:text-sm ${
                      active
                        ? 'bg-emerald-400 text-emerald-950 shadow-sm ring-2 ring-emerald-500/40'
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
            message="Halo! Ketuk aku kalau mau menyapa 😊"
          />
        </div>
      </section>
    </main>
  );
}
