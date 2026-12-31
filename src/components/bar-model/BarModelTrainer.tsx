'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Blocks,
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Star,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { GameResultCard } from '@/components/GameResultCard';
import { MascotCompanion } from '@/components/MascotCompanion';
import { StickerDrawer } from '@/components/StickerDrawer';
import { TactileButton } from '@/components/TactileButton';
import { STATIC_BAR_MODEL_PROBLEMS } from '@/data/barModelProblems';
import { BAR_MODEL_GUIDE_TIPS } from '@/data/mascotGuide';
import {
  BAR_MODEL_STARS_PER_PROBLEM,
  createBarModelSession,
  filterBarModelProblems,
  goToNextProblem,
  goToProblemAtIndex,
  submitStepAnswer,
  type BarModelSessionState,
} from '@/lib/barModel';
import { getStickerProgress } from '@/lib/stickers';
import type {
  BarModelCategory,
  BarModelDifficulty,
  BarModelProblem,
} from '@/lib/types';
import { playSfx } from '@/utils/sound';
import { BarModelCanvas } from './BarModelCanvas';
import { ParentBarModelGuide } from './ParentBarModelGuide';

const CATEGORY_FILTERS: {
  id: BarModelCategory | 'semua';
  label: string;
  emoji: string;
}[] = [
  { id: 'semua', label: 'Semua Pola', emoji: '✨' },
  { id: 'part-whole', label: 'Bagian–Utuh', emoji: '🧩' },
  { id: 'comparison', label: 'Perbandingan', emoji: '⚖️' },
  { id: 'equal-parts', label: 'Bagian Sama', emoji: '📦' },
  { id: 'two-step', label: 'Dua Langkah', emoji: '🪜' },
];

const DIFFICULTY_FILTERS: {
  id: BarModelDifficulty | 'semua';
  label: string;
}[] = [
  { id: 'semua', label: 'Semua Level' },
  { id: 'dasar', label: 'Dasar' },
  { id: 'menengah', label: 'Menengah' },
  { id: 'tantangan', label: 'Tantangan' },
];

const STEP_TYPE_LABEL: Record<string, string> = {
  'identify-model': 'Kenali Model',
  'choose-operation': 'Pilih Operasi',
  'calculate-answer': 'Hitung Jawaban',
};

const CHOICE_STYLES = [
  'from-sky-100 to-sky-200 border-sky-300 border-b-sky-400 text-sky-950',
  'from-emerald-100 to-emerald-200 border-emerald-300 border-b-emerald-400 text-emerald-950',
  'from-amber-100 to-yellow-200 border-amber-300 border-b-amber-400 text-amber-950',
  'from-violet-100 to-purple-200 border-violet-300 border-b-purple-400 text-violet-950',
];

export function BarModelTrainer() {
  const { hydrated, stars, completedBarModelIds, claimBarModelCompletion } =
    useApp();
  const [allProblems, setAllProblems] = useState<BarModelProblem[]>(
    STATIC_BAR_MODEL_PROBLEMS
  );
  const [category, setCategory] = useState<BarModelCategory | 'semua'>('semua');
  const [difficulty, setDifficulty] = useState<BarModelDifficulty | 'semua'>(
    'semua'
  );
  const [mode, setMode] = useState<'hub' | 'session'>('hub');
  const [session, setSession] = useState<BarModelSessionState>(() =>
    createBarModelSession(STATIC_BAR_MODEL_PROBLEMS)
  );
  const [numericAnswer, setNumericAnswer] = useState('');
  const [guideOpen, setGuideOpen] = useState(false);
  const [stickerOpen, setStickerOpen] = useState(false);
  const [manualHintOpen, setManualHintOpen] = useState(false);
  const [lastProblemStarsAwarded, setLastProblemStarsAwarded] =
    useState<number>(0);
  const activeProblemPillRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/cards/bar-models')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: BarModelProblem[] } | null) => {
        if (active && data?.items && data.items.length > 0) {
          setAllProblems(data.items);
        }
      })
      .catch(() => {
        // Keep STATIC_BAR_MODEL_PROBLEMS when offline or API unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (mode !== 'session') return;
    activeProblemPillRef.current?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [mode, session.currentProblemIndex, session.problems.length]);

  const filteredProblems = useMemo(
    () => filterBarModelProblems(allProblems, category, difficulty),
    [allProblems, category, difficulty]
  );

  const safeStars = hydrated ? stars : 0;
  const safeCompletedIds = useMemo(
    () => (hydrated ? completedBarModelIds : []),
    [hydrated, completedBarModelIds]
  );
  const completedSet = useMemo(
    () => new Set(safeCompletedIds),
    [safeCompletedIds]
  );
  const completedInFiltered = useMemo(
    () => filteredProblems.filter((p) => completedSet.has(p.id)).length,
    [filteredProblems, completedSet]
  );
  const stickerProgress = getStickerProgress(safeStars);

  const startSession = (
    problemsToRun: BarModelProblem[] = filteredProblems,
    startIndex?: number
  ) => {
    if (problemsToRun.length === 0) return;
    const firstUnanswered = problemsToRun.findIndex(
      (p) => !completedSet.has(p.id)
    );
    const resolvedStartIndex =
      startIndex !== undefined
        ? startIndex
        : firstUnanswered >= 0
          ? firstUnanswered
          : 0;
    setNumericAnswer('');
    setManualHintOpen(false);
    setLastProblemStarsAwarded(0);
    setSession(
      createBarModelSession(problemsToRun, resolvedStartIndex, safeCompletedIds)
    );
    setMode('session');
  };

  const currentProblem =
    session.problems[session.currentProblemIndex] ?? null;
  const currentStep =
    currentProblem?.steps[session.currentStepIndex] ?? null;
  const isCurrentProblemCompleted = currentProblem
    ? completedSet.has(currentProblem.id)
    : false;

  const handleSubmitChoiceOrInput = (submitted: string) => {
    if (!currentProblem || !currentStep || session.phase !== 'playing') return;
    if (!submitted.trim()) return;

    const syncedSession: BarModelSessionState = {
      ...session,
      completedProblemIds: completedBarModelIds,
    };
    const result = submitStepAnswer(syncedSession, submitted);
    setSession(result.nextState);

    if (!result.isCorrect) {
      playSfx('softWrong');
      return;
    }

    playSfx('chime');
    setNumericAnswer('');
    setManualHintOpen(false);

    if (result.problemCompleted) {
      if (result.starsAwarded > 0) {
        const categoryLabel =
          CATEGORY_FILTERS.find((c) => c.id === currentProblem.category)
            ?.label ?? currentProblem.category;
        const difficultyLabel =
          DIFFICULTY_FILTERS.find((d) => d.id === currentProblem.difficulty)
            ?.label ?? currentProblem.difficulty;
        const awarded = claimBarModelCompletion(
          currentProblem.id,
          result.starsAwarded,
          {
            title: currentProblem.title,
            topic: `${categoryLabel} · Level ${difficultyLabel}`,
            emoji: currentProblem.illustration,
          }
        );
        setLastProblemStarsAwarded(awarded ? result.starsAwarded : 0);
      } else {
        setLastProblemStarsAwarded(0);
      }
    }
  };

  const handleNextProblem = () => {
    playSfx('pop');
    setNumericAnswer('');
    setManualHintOpen(false);
    setLastProblemStarsAwarded(0);
    setSession((prev) => goToNextProblem(prev));
  };

  const handleJumpProblem = (targetIndex: number) => {
    playSfx('pop');
    setNumericAnswer('');
    setManualHintOpen(false);
    setLastProblemStarsAwarded(0);
    setSession((prev) => goToProblemAtIndex(prev, targetIndex));
  };

  // Session Done -> Reuse GameResultCard
  if (mode === 'session' && session.phase === 'session-done') {
    const solvedInCurrentSet = session.problems.filter((p) =>
      completedSet.has(p.id)
    ).length;
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-6">
        <GameResultCard
          result={{
            gameTitle: 'Singapore Math · Bar Model',
            mode: 'solo',
            starsEarned: session.starsEarnedThisSession,
            scoreLabel:
              session.starsEarnedThisSession > 0
                ? `${solvedInCurrentSet} dari ${session.problems.length} soal di paket ini sudah tuntas!`
                : `Latihan ulang selesai! (${solvedInCurrentSet}/${session.problems.length} soal sudah tuntas — bintang diklaim 1× per soal).`,
          }}
          onPlayAgain={() => startSession(filteredProblems)}
          backHref="/kakak"
          backLabel="Menu Kakak"
        />

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              playSfx('pop');
              setMode('hub');
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-violet-200 bg-white px-4 py-2 font-display text-sm font-bold text-violet-900 shadow-sm hover:bg-violet-50"
          >
            <RotateCcw className="h-4 w-4" />
            Pilih Kategori Lain
          </button>
          <button
            type="button"
            onClick={() => {
              playSfx('chime');
              setStickerOpen(true);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-100 px-4 py-2 font-display text-sm font-bold text-amber-950 shadow-sm hover:bg-amber-200"
          >
            <Sparkles className="h-4 w-4 text-amber-600" />
            Lihat Laci Stiker ({stickerProgress.unlocked}/{stickerProgress.total})
          </button>
        </div>

        <StickerDrawer
          open={stickerOpen}
          onClose={() => setStickerOpen(false)}
          totalStars={safeStars}
        />
      </div>
    );
  }

  // Hub / Setup Screen
  if (mode === 'hub') {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-5 px-4 py-5 sm:px-6">
        {/* Top strip: Parent Guide + Sticker Drawer */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              playSfx('pop');
              setGuideOpen(true);
            }}
            className="clay-button inline-flex cursor-pointer items-center gap-2 rounded-3xl border-2 border-violet-300 border-b-[5px] border-b-violet-400 bg-white px-4 py-2.5 font-display text-sm font-bold text-violet-900 shadow-sm hover:bg-violet-50 sm:text-base"
          >
            <BookOpenCheck className="h-5 w-5 text-violet-600" />
            Panduan Orang Tua
          </button>

          <button
            type="button"
            onClick={() => {
              playSfx('chime');
              setStickerOpen(true);
            }}
            className="clay-button inline-flex cursor-pointer items-center gap-2 rounded-3xl border-2 border-amber-300 border-b-[5px] border-b-amber-500 bg-gradient-to-b from-yellow-100 to-amber-200 px-4 py-2.5 font-display text-sm font-bold text-amber-950 shadow-sm sm:text-base"
          >
            <Sparkles className="h-5 w-5 text-amber-600" />
            Koleksi Stiker ({stickerProgress.unlocked}/{stickerProgress.total})
          </button>
        </div>

        {/* Main Setup Card */}
        <div className="clay-card flex flex-col gap-4 rounded-[2rem] border-2 border-violet-100 bg-gradient-to-br from-violet-50/90 via-white to-sky-50/70 p-4 sm:gap-5 sm:rounded-[2.25rem] sm:p-7">
          <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-xs sm:h-18 sm:w-18 sm:rounded-[1.5rem]">
              <Blocks className="h-8 w-8 sm:h-10 sm:w-10" />
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-0.5 font-display text-xs font-bold text-violet-800">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                +{BAR_MODEL_STARS_PER_PROBLEM} ⭐ / soal baru (1× klaim)
              </div>
              <h1 className="font-display text-xl font-bold text-violet-950 sm:text-3xl">
                Latihan Singapore Math · Bar Model
              </h1>
              <p className="text-xs font-bold text-[#5c637a] sm:text-base">
                Pahami soal cerita langkah demi langkah dengan gambar batang yang jelas.
              </p>
            </div>
          </div>

          {/* Category filter (1-row swipeable on HP) */}
          <div className="space-y-1.5">
            <p className="font-display text-xs font-bold text-[#2d3142] sm:text-sm">
              Pilih Pola Soal:
            </p>
            <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap">
              {CATEGORY_FILTERS.map((item) => {
                const active = category === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playSfx('pop');
                      setCategory(item.id);
                    }}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border-2 px-3 py-2 font-display text-xs font-bold transition sm:px-3.5 sm:text-sm ${
                      active
                        ? 'border-violet-400 bg-violet-200 text-violet-950 shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-violet-50'
                    }`}
                  >
                    <span>{item.emoji}</span>
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty filter (1-row swipeable on HP) */}
          <div className="space-y-1.5">
            <p className="font-display text-xs font-bold text-[#2d3142] sm:text-sm">
              Pilih Tingkat Tantangan:
            </p>
            <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap">
              {DIFFICULTY_FILTERS.map((item) => {
                const active = difficulty === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playSfx('pop');
                      setDifficulty(item.id);
                    }}
                    className={`shrink-0 cursor-pointer rounded-2xl border-2 px-3 py-2 font-display text-xs font-bold transition sm:px-3.5 sm:text-sm ${
                      active
                        ? 'border-sky-400 bg-sky-200 text-sky-950 shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-sky-50'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Summary & Start */}
          <div className="flex flex-col items-center justify-between gap-4 rounded-3xl bg-white/85 p-4 sm:flex-row">
            <div className="text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <p className="font-display text-base font-bold text-[#2d3142]">
                  {filteredProblems.length > 0
                    ? `${filteredProblems.length} soal siap dikerjakan`
                    : 'Belum ada soal untuk kombinasi filter ini'}
                </p>
                {filteredProblems.length > 0 && completedInFiltered > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-display text-xs font-bold text-emerald-900">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    {completedInFiltered}/{filteredProblems.length} selesai
                  </span>
                ) : null}
              </div>
              <p className="text-xs font-semibold text-[#5c637a]">
                {filteredProblems.length > 0
                  ? `${completedInFiltered} dari ${filteredProblems.length} soal sudah selesai · klik soal di bawah untuk mulai langsung.`
                  : 'Coba pilih "Semua Level" atau "Semua Pola" ya.'}
              </p>
            </div>

            <TactileButton
              variant="lavender"
              sound="chime"
              disabled={filteredProblems.length === 0}
              onClick={() => startSession(filteredProblems)}
              className="w-full px-7 py-3.5 text-lg sm:w-auto"
            >
              <Play className="h-5 w-5 fill-current" />
              Mulai Latihan
            </TactileButton>
          </div>

          {/* Clickable problem checklist */}
          {filteredProblems.length > 0 ? (
            <div className="space-y-2">
              <p className="font-display text-sm font-bold text-[#2d3142]">
                Daftar Soal:
              </p>
              <div className="grid max-h-[260px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredProblems.map((problem, idx) => {
                  const isDone = completedSet.has(problem.id);
                  return (
                    <button
                      key={problem.id}
                      type="button"
                      onClick={() => {
                        playSfx('pop');
                        startSession(filteredProblems, idx);
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-2.5 rounded-2xl border-2 px-3.5 py-2.5 text-left transition ${
                        isDone
                          ? 'border-emerald-200 bg-emerald-50/80 hover:bg-emerald-100/80'
                          : 'border-white bg-white/95 hover:border-violet-200 hover:bg-violet-50/60'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="font-display text-xs font-bold text-slate-400">
                          {idx + 1}.
                        </span>
                        <span className="text-xl">{problem.illustration}</span>
                        <span className="truncate font-display text-sm font-bold text-[#2d3142]">
                          {problem.title}
                        </span>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          isDone
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {isDone ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            Selesai
                          </>
                        ) : (
                          `Belum · +${BAR_MODEL_STARS_PER_PROBLEM} ⭐`
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex justify-center">
          <MascotCompanion
            size="sm"
            tips={BAR_MODEL_GUIDE_TIPS}
            message="Ketuk aku untuk cara main Bar Model! 💡"
          />
        </div>

        <ParentBarModelGuide
          open={guideOpen}
          onClose={() => setGuideOpen(false)}
          activeProblem={filteredProblems[0] ?? allProblems[0] ?? null}
        />

        <StickerDrawer
          open={stickerOpen}
          onClose={() => setStickerOpen(false)}
          totalStars={safeStars}
        />
      </div>
    );
  }

  // Active Session View
  if (!currentProblem || !currentStep) {
    return null;
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-4 py-4 sm:px-6 sm:py-5">
      {/* Session Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playSfx('pop');
              setMode('hub');
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-white bg-white/95 px-3.5 py-2 font-display text-xs font-bold text-[#2d3142] shadow-sm hover:bg-slate-50 sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" />
            Ganti Filter
          </button>

          <div className="inline-flex items-center gap-1 rounded-2xl border-2 border-violet-200 bg-white/95 p-1 font-display text-xs font-bold text-violet-900 shadow-sm sm:text-sm">
            <button
              type="button"
              disabled={session.currentProblemIndex <= 0}
              onClick={() => handleJumpProblem(session.currentProblemIndex - 1)}
              aria-label="Soal sebelumnya"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-xl text-violet-700 transition hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2">
              Soal {session.currentProblemIndex + 1} / {session.problems.length}
            </span>
            <button
              type="button"
              disabled={session.currentProblemIndex >= session.problems.length - 1}
              onClick={() => handleJumpProblem(session.currentProblemIndex + 1)}
              aria-label="Soal berikutnya"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-xl text-violet-700 transition hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playSfx('pop');
              setGuideOpen(true);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-violet-300 bg-violet-100 px-3.5 py-2 font-display text-xs font-bold text-violet-950 shadow-sm hover:bg-violet-200 sm:text-sm"
          >
            <BookOpenCheck className="h-4 w-4 text-violet-700" />
            Panduan Orang Tua
          </button>

          <button
            type="button"
            onClick={() => {
              playSfx('chime');
              setStickerOpen(true);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-amber-300 bg-amber-100 px-3 py-2 font-display text-xs font-bold text-amber-950 shadow-sm hover:bg-amber-200 sm:text-sm"
          >
            <Sparkles className="h-4 w-4 text-amber-600" />
            <span className="hidden sm:inline">Stiker</span>
            <span>
              {stickerProgress.unlocked}/{stickerProgress.total}
            </span>
          </button>
        </div>
      </div>

      {/* 1-row swipeable Problem Status Strip */}
      <div className="no-scrollbar flex w-full snap-x flex-nowrap items-center gap-1.5 overflow-x-auto px-0.5 py-1">
        {session.problems.map((problem, idx) => {
          const isDone = completedSet.has(problem.id);
          const isActive = idx === session.currentProblemIndex;
          return (
            <button
              key={problem.id}
              ref={isActive ? activeProblemPillRef : null}
              type="button"
              onClick={() => handleJumpProblem(idx)}
              aria-label={`Soal ${idx + 1} (${isDone ? 'Sudah selesai' : 'Belum dijawab'})`}
              title={`${problem.title} — ${isDone ? 'Sudah selesai' : 'Belum dijawab'}`}
              className={`inline-flex h-8 min-w-[2.25rem] shrink-0 snap-center cursor-pointer items-center justify-center gap-1 rounded-full border-2 px-2.5 font-display text-xs font-bold transition ${
                isDone
                  ? 'border-emerald-300 bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
                  : 'border-white bg-white/95 text-violet-900 hover:bg-violet-50'
              } ${isActive ? 'ring-2 ring-violet-400 ring-offset-1' : ''}`}
            >
              {isDone ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{idx + 1}</span>
                </>
              ) : (
                <span>{idx + 1}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Story Card */}
      <motion.div
        key={currentProblem.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="clay-card space-y-3.5 rounded-[2rem] border-2 border-violet-100 bg-gradient-to-br from-white via-violet-50/35 to-sky-50/40 p-4 sm:space-y-4 sm:rounded-[2.25rem] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-2xl shadow-inner">
              {currentProblem.illustration}
            </span>
            <div>
              <h1 className="font-display text-xl font-bold text-[#2d3142] sm:text-2xl">
                {currentProblem.title}
              </h1>
              <div className="mt-0.5 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-extrabold text-violet-800">
                  {CATEGORY_FILTERS.find((c) => c.id === currentProblem.category)
                    ?.label ?? currentProblem.category}
                </span>
                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-extrabold text-sky-800 capitalize">
                  {currentProblem.difficulty}
                </span>
              </div>
            </div>
          </div>

          {isCurrentProblemCompleted ? (
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-emerald-300 bg-emerald-100 px-3 py-1 font-display text-xs font-bold text-emerald-900">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Sudah Selesai · ⭐ Diklaim
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-amber-200 bg-amber-50 px-3 py-1 font-display text-xs font-bold text-amber-900">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
              Belum Dijawab · +{BAR_MODEL_STARS_PER_PROBLEM} Bintang
            </span>
          )}
        </div>

        <p className="rounded-2xl border-2 border-slate-100 bg-white p-4 text-base leading-relaxed font-bold text-[#2d3142] sm:text-lg">
          {currentProblem.story}
        </p>

        {/* Visual Bar Model Canvas */}
        <BarModelCanvas
          problem={currentProblem}
          placedSlotIds={session.placedSlotIds}
          activeTargetSlotId={
            session.phase === 'playing' ? currentStep.targetSlotId : undefined
          }
          phase={session.phase}
        />

        {/* Step Progress Indicator */}
        <div className="flex flex-wrap items-center gap-2">
          {currentProblem.steps.map((step, idx) => {
            const done =
              session.phase !== 'playing' || idx < session.currentStepIndex;
            const active =
              session.phase === 'playing' && idx === session.currentStepIndex;
            return (
              <div
                key={step.id}
                className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 font-display text-xs font-bold transition ${
                  done
                    ? 'border-emerald-300 bg-emerald-100 text-emerald-900'
                    : active
                      ? 'border-violet-400 bg-violet-200 text-violet-950 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-400'
                }`}
              >
                <span>{done ? '✓' : idx + 1}</span>
                <span>{STEP_TYPE_LABEL[step.stepType] ?? `Langkah ${idx + 1}`}</span>
              </div>
            );
          })}
        </div>

        {/* Feedback Banner */}
        <AnimatePresence mode="wait">
          {session.lastFeedback ? (
            <motion.div
              key={`${session.lastFeedback.tone}-${session.lastFeedback.message}`}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex items-start gap-2.5 rounded-2xl border-2 p-3.5 text-sm font-bold ${
                session.lastFeedback.tone === 'ok'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-amber-300 bg-amber-50 text-amber-950'
              }`}
            >
              {session.lastFeedback.tone === 'ok' ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              ) : (
                <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              )}
              <span>{session.lastFeedback.message}</span>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Active Step Controls OR Problem Done Banner */}
        {session.phase === 'problem-done' ? (
          <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border-2 border-emerald-300 bg-gradient-to-r from-emerald-50 via-white to-amber-50 p-5 sm:flex-row">
            <div className="space-y-1 text-center sm:text-left">
              {lastProblemStarsAwarded > 0 ? (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 font-display text-xs font-bold text-amber-900">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />+
                  {lastProblemStarsAwarded} Bintang Emas Didapat!
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 font-display text-xs font-bold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Latihan Ulang Selesai · Bintang soal ini sudah diklaim
                  sebelumnya
                </div>
              )}
              <h2 className="font-display text-xl font-bold text-emerald-950">
                Mantap! Jawabannya {currentProblem.finalAnswer}{' '}
                {currentProblem.unit} 🎉
              </h2>
            </div>

            <TactileButton
              variant="mint"
              sound="pop"
              onClick={handleNextProblem}
              className="w-full px-6 py-3.5 text-base sm:w-auto"
            >
              Soal Berikutnya
              <ArrowRight className="h-5 w-5" />
            </TactileButton>
          </div>
        ) : (
          <div className="space-y-3.5 rounded-3xl border-2 border-violet-100 bg-white/90 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="font-display text-lg font-bold text-[#2d3142] sm:text-xl">
                {currentStep.prompt}
              </p>
              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setManualHintOpen((v) => !v);
                }}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 font-display text-xs font-bold text-amber-900 hover:bg-amber-100"
              >
                <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
                Petunjuk
              </button>
            </div>

            {/* Auto-hint on wrong answer or manual hint toggle */}
            {(session.showHint || manualHintOpen) && currentStep.hint ? (
              <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50/90 p-3 text-sm font-bold text-amber-950">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>Petunjuk: {currentStep.hint}</span>
              </div>
            ) : null}

            {/* Choice Buttons */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {currentStep.choices.map((choice, idx) => (
                <motion.button
                  key={`${currentProblem.id}-${currentStep.id}-${choice}`}
                  type="button"
                  whileHover={{ y: -2, scale: 1.01 }}
                  whileTap={{ y: 2, scale: 0.98 }}
                  onClick={() => handleSubmitChoiceOrInput(choice)}
                  className={`flex min-h-[54px] cursor-pointer items-center justify-center rounded-2xl border-2 border-b-4 bg-gradient-to-b px-4 py-3 text-center font-display text-base font-bold shadow-xs transition ${CHOICE_STYLES[idx % CHOICE_STYLES.length]}`}
                >
                  {choice}
                </motion.button>
              ))}
            </div>

            {/* Numeric Input for calculate-answer */}
            {currentStep.stepType === 'calculate-answer' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmitChoiceOrInput(numericAnswer);
                }}
                className="flex flex-col gap-1.5 pt-1 sm:flex-row sm:items-center sm:gap-2"
              >
                <label
                  htmlFor="bar-model-numeric-input"
                  className="text-xs font-extrabold text-[#5c637a]"
                >
                  Atau ketik angka:
                </label>
                <div className="flex flex-1 items-center gap-2">
                  <input
                    id="bar-model-numeric-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={numericAnswer}
                    onChange={(e) => setNumericAnswer(e.target.value)}
                    placeholder="Ketik angka..."
                    className="h-11 min-w-0 flex-1 rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 font-display text-base font-bold text-[#2d3142] outline-none focus:border-violet-400 focus:bg-white"
                  />
                  <TactileButton
                    type="submit"
                    variant="lavender"
                    sound="none"
                    disabled={!numericAnswer.trim()}
                    className="h-11 shrink-0 px-4 text-sm sm:px-5"
                  >
                    <Send className="h-4 w-4" />
                    Kirim
                  </TactileButton>
                </div>
              </form>
            ) : null}
          </div>
        )}
      </motion.div>

      <ParentBarModelGuide
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        activeProblem={currentProblem}
      />

      <StickerDrawer
        open={stickerOpen}
        onClose={() => setStickerOpen(false)}
        totalStars={safeStars}
      />
    </div>
  );
}
