'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Clock,
  Home,
  LockOpen,
  RotateCcw,
  ShieldCheck,
  Star,
  TimerOff,
  X,
} from 'lucide-react';
import { formatRemainingTime, formatStars } from '@/lib/storage';
import type { RestTimerOption } from '@/lib/types';
import { playSfx } from '@/utils/sound';
import { useApp } from './AppProvider';
import { TactileButton } from './TactileButton';

const TIMER_OPTIONS: { value: RestTimerOption; label: string }[] = [
  { value: 10, label: '10 Menit' },
  { value: 15, label: '15 Menit' },
  { value: 20, label: '20 Menit' },
  { value: 0, label: 'Off' },
];

const HOLD_DURATION_MS = 3000;

function generateMathGate(): { a: number; b: number; answer: number } {
  const a = 6 + Math.floor(Math.random() * 8);
  const b = 5 + Math.floor(Math.random() * 8);
  return { a, b, answer: a + b };
}

function ParentalGateDialog({
  onClose,
  target,
}: {
  onClose: () => void;
  target: 'menu' | 'sleepy' | 'reset';
}) {
  const router = useRouter();
  const {
    stars,
    starHistory,
    completedStoryIds,
    completedBarModelIds,
    resetStars,
    timerState,
    remainingMs,
    setRestTimer,
  } = useApp();

  const [unlocked, setUnlocked] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [challenge] = useState(() => generateMathGate());
  const [inputValue, setInputValue] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);

  const hasResettableProgress =
    stars > 0 ||
    starHistory.length > 0 ||
    completedStoryIds.length > 0 ||
    completedBarModelIds.length > 0;

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const stopHold = () => {
    clearHoldTimer();
    setHoldProgress(0);
  };

  useEffect(() => {
    return () => clearHoldTimer();
  }, []);

  const startHold = () => {
    stopHold();
    holdStartRef.current = Date.now();
    holdTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - holdStartRef.current;
      const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
      setHoldProgress(pct);
      if (pct >= 100) {
        stopHold();
        playSfx('chime');
        setUnlocked(true);
      }
    }, 40);
  };

  const handleMathSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(inputValue.trim()) === challenge.answer) {
      playSfx('chime');
      setUnlocked(true);
      setErrorMsg('');
    } else {
      playSfx('softWrong');
      setErrorMsg('Jawaban belum tepat, coba lagi ya.');
      setInputValue('');
    }
  };

  const handleSelectTimer = (value: RestTimerOption) => {
    setRestTimer(value);
    playSfx('chime');
  };

  const handleGoHome = () => {
    onClose();
    router.push('/');
  };

  const handleConfirmResetStars = () => {
    resetStars();
    setConfirmReset(false);
    setResetDone(true);
    playSfx('chime');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 36, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 24, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      className="clay-card pb-safe relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] rounded-b-none border-x-2 border-t-2 border-b-0 border-amber-200 bg-[#fffdf7] p-5 sm:rounded-[2rem] sm:border-2 sm:p-6"
    >
      <div className="sheet-handle mx-auto mb-3 sm:hidden" aria-hidden="true" />
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup"
        className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
      >
        <X className="h-5 w-5" />
      </button>

      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
          {unlocked ? (
            <LockOpen className="h-6 w-6" />
          ) : (
            <ShieldCheck className="h-6 w-6" />
          )}
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-[#2d3142]">
            {unlocked ? 'Menu Orang Tua' : 'Kunci Orang Tua'}
          </h2>
          <p className="text-sm text-[#5c637a]">
            {unlocked
              ? 'Atur waktu istirahat, reset bintang, atau kembali ke beranda.'
              : 'Tahan 3 detik atau jawab soal hitung di bawah.'}
          </p>
        </div>
      </div>

      {!unlocked ? (
        <div className="space-y-5">
          <div>
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              className="relative w-full cursor-pointer overflow-hidden rounded-2xl border-2 border-sky-200 bg-sky-50 px-4 py-4 font-display text-base font-semibold text-sky-900 select-none"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 bg-sky-300/70 transition-[width] duration-75"
                style={{ width: `${holdProgress}%` }}
              />
              <span className="relative z-10 flex items-center justify-center gap-2">
                <ShieldCheck className="h-5 w-5" />
                {holdProgress > 0
                  ? `Tahan terus... ${Math.ceil(((100 - holdProgress) / 100) * 3)} dtk`
                  : 'Tahan 3 Detik untuk Membuka'}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs font-bold tracking-wider text-slate-400 uppercase">
            <span className="h-px flex-1 bg-slate-200" />
            atau jawab
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={handleMathSubmit} className="space-y-3">
            <div className="flex items-center justify-center gap-3">
              <span className="font-display rounded-2xl bg-amber-100 px-4 py-2 text-2xl font-bold text-amber-900">
                {challenge.a} + {challenge.b} = ?
              </span>
              <input
                type="number"
                inputMode="numeric"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Jawab"
                className="w-24 rounded-2xl border-2 border-slate-200 bg-white px-3 py-2 text-center font-display text-xl font-bold text-[#2d3142] focus:border-sky-400 focus:outline-none"
              />
            </div>
            {errorMsg ? (
              <p className="text-center text-sm font-semibold text-rose-500">
                {errorMsg}
              </p>
            ) : null}
            <TactileButton
              type="submit"
              variant="sky"
              sound="none"
              className="w-full"
            >
              Buka Kunci
            </TactileButton>
          </form>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-col gap-5">
            <div
              className={`rounded-2xl border-2 border-emerald-100 bg-emerald-50/70 p-4 ${
                target === 'reset' ? 'order-2' : 'order-1'
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2 font-display text-base font-bold text-emerald-950">
                  <Clock className="h-5 w-5 text-emerald-600" />
                  Timer Istirahat
                </span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-emerald-700">
                  {timerState.endsAt && remainingMs !== null
                    ? remainingMs > 0
                      ? `Sisa ${formatRemainingTime(remainingMs)}`
                      : 'Waktu habis'
                    : 'Nonaktif'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {TIMER_OPTIONS.map((opt) => {
                  const active = timerState.durationMinutes === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectTimer(opt.value)}
                      className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 px-2 py-3 font-display text-sm font-semibold transition ${
                        active
                          ? 'border-emerald-500 bg-emerald-400 text-emerald-950 shadow-sm'
                          : 'border-white bg-white text-[#2d3142] hover:border-emerald-200'
                      }`}
                    >
                      {opt.value === 0 ? (
                        <TimerOff className="h-4 w-4" />
                      ) : (
                        <Clock className="h-4 w-4" />
                      )}
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reset Bintang & Progres (Parent-only with confirmation) */}
            <div
              className={`rounded-2xl border-2 border-rose-100 bg-rose-50/70 p-4 ${
                target === 'reset' ? 'order-1 ring-2 ring-rose-300' : 'order-2'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-display text-base font-bold text-rose-950">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
                  Bintang &amp; Progres
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-amber-800">
                    {formatStars(stars)} Bintang
                  </span>
                  {completedStoryIds.length > 0 ? (
                    <span className="rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-sky-800">
                      {completedStoryIds.length} Cerita
                    </span>
                  ) : null}
                  {completedBarModelIds.length > 0 ? (
                    <span className="rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-violet-800">
                      {completedBarModelIds.length} Bar Model
                    </span>
                  ) : null}
                </div>
              </div>

              {!confirmReset ? (
                <div className="mt-3 flex flex-col gap-2">
                  {resetDone ? (
                    <p className="text-xs font-bold text-emerald-700">
                      Bintang, koleksi stiker, dan tanda selesai soal sudah
                      direset ke 0.
                    </p>
                  ) : null}
                  <button
                    type="button"
                    disabled={!hasResettableProgress}
                    onClick={() => {
                      playSfx('pop');
                      setResetDone(false);
                      setConfirmReset(true);
                    }}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-rose-200 bg-white px-3 py-2.5 font-display text-sm font-bold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset Koleksi Stiker &amp; Bintang
                  </button>
                </div>
              ) : (
                <div className="mt-3 space-y-2.5">
                  <p className="text-xs font-bold text-rose-800">
                    Yakin ingin mereset {formatStars(stars)} bintang, mengunci
                    ulang semua stiker, dan mengosongkan tanda selesai pada soal
                    cerita &amp; Bar Model?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmResetStars}
                      className="cursor-pointer rounded-2xl bg-rose-500 px-3 py-2.5 font-display text-sm font-bold text-white transition hover:bg-rose-600"
                    >
                      Ya, Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('pop');
                        setConfirmReset(false);
                      }}
                      className="cursor-pointer rounded-2xl border-2 border-slate-200 bg-white px-3 py-2.5 font-display text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <TactileButton
              variant="lemon"
              onClick={handleGoHome}
              className="w-full"
            >
              <Home className="h-5 w-5" />
              Kembali ke Beranda Orang Tua
            </TactileButton>
            <TactileButton
              variant="white"
              onClick={onClose}
              className="w-full"
            >
              Lanjut Bermain
            </TactileButton>
          </div>
        </div>
      )}
    </motion.div>
  );
}

export function ParentalGateModal() {
  const { hydrated, isParentalOpen, parentalTarget, closeParental } = useApp();

  if (!hydrated || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isParentalOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#1e2438]/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Pengaturan Orang Tua"
        >
          <ParentalGateDialog onClose={closeParental} target={parentalTarget} />
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
