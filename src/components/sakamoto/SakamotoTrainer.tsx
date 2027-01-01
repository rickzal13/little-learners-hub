'use client';

import { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { STATIC_SAKAMOTO_PROBLEMS } from '@/data/sakamotoProblems';
import {
  SAKAMOTO_CATEGORY_META,
  SAKAMOTO_DIFFICULTY_META,
  SAKAMOTO_STARS_PER_PROBLEM,
  createSakamotoSession,
  filterSakamotoProblems,
  getMaskedDiagramSlots,
  goToNextSakamotoProblem,
  goToSakamotoProblemAtIndex,
  submitSakamotoStepAnswer,
} from '@/lib/sakamoto';
import type {
  SakamotoCategory,
  SakamotoDifficulty,
  SakamotoProblem,
  SakamotoStepType,
} from '@/lib/types';
import { playSfx } from '@/utils/sound';
import { ParentSakamotoGuide } from './ParentSakamotoGuide';
import { SakamotoDiagramCanvas } from './SakamotoDiagramCanvas';

const STEP_LABELS: Record<SakamotoStepType, string> = {
  grasp: '1. Pahami',
  diagram: '2. Diagram',
  compute: '3. Hitung',
};

const CATEGORY_OPTIONS: { id: SakamotoCategory | 'semua'; label: string }[] = [
  { id: 'semua', label: 'Semua Topik' },
  { id: 'sum-difference', label: '⚖️ Jumlah & Selisih' },
  { id: 'part-whole', label: '🔗 Bagian & Utuh' },
  { id: 'comparison-ratio', label: '📐 Perbandingan' },
];

const DIFFICULTY_OPTIONS: {
  id: SakamotoDifficulty | 'semua';
  label: string;
}[] = [
  { id: 'semua', label: 'Semua Level' },
  { id: 'dasar', label: 'Dasar' },
  { id: 'menengah', label: 'Menengah' },
  { id: 'tantangan', label: 'Tantangan' },
];

export function SakamotoTrainer() {
  const { hydrated, completedSakamotoIds, claimSakamotoCompletion } = useApp();
  const [allProblems, setAllProblems] = useState<SakamotoProblem[]>(
    STATIC_SAKAMOTO_PROBLEMS
  );
  const [dataSource, setDataSource] = useState<'database' | 'fallback'>(
    'fallback'
  );
  const [categoryFilter, setCategoryFilter] = useState<
    SakamotoCategory | 'semua'
  >('semua');
  const [difficultyFilter, setDifficultyFilter] = useState<
    SakamotoDifficulty | 'semua'
  >('semua');
  const [guideOpen, setGuideOpen] = useState(false);

  const filteredProblems = useMemo(
    () => filterSakamotoProblems(allProblems, categoryFilter, difficultyFilter),
    [allProblems, categoryFilter, difficultyFilter]
  );

  const [session, setSession] = useState(() =>
    createSakamotoSession(STATIC_SAKAMOTO_PROBLEMS, 0, [])
  );

  // Sync fresh active problems from API (falls back gracefully to static seeds)
  useEffect(() => {
    let active = true;
    fetch('/api/cards/sakamoto')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          payload: {
            source?: 'database' | 'fallback';
            items?: SakamotoProblem[];
          } | null
        ) => {
          if (!active || !payload || !Array.isArray(payload.items)) return;
          if (payload.items.length > 0) {
            setAllProblems(payload.items);
            setDataSource(payload.source === 'database' ? 'database' : 'fallback');
          }
        }
      )
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  const safeCompletedIds = hydrated ? completedSakamotoIds : [];

  const activeProblemList =
    session.problems.length > 0 &&
    session.problems.every((p) =>
      filteredProblems.some((fp) => fp.id === p.id)
    )
      ? session.problems
      : filteredProblems;

  const currentIndex = Math.min(
    session.currentProblemIndex,
    Math.max(0, activeProblemList.length - 1)
  );
  const currentProblem = activeProblemList[currentIndex];
  const currentStep = currentProblem?.steps[session.currentStepIndex];

  const maskedSlotIds = useMemo(() => {
    if (!currentProblem) return new Set<string>();
    return getMaskedDiagramSlots(
      currentProblem,
      session.revealedSlotIds,
      session.phase
    );
  }, [currentProblem, session.revealedSlotIds, session.phase]);

  const handleFilterChange = (
    nextCategory: SakamotoCategory | 'semua',
    nextDifficulty: SakamotoDifficulty | 'semua'
  ) => {
    playSfx('pop');
    setCategoryFilter(nextCategory);
    setDifficultyFilter(nextDifficulty);
    const nextList = filterSakamotoProblems(
      allProblems,
      nextCategory,
      nextDifficulty
    );
    setSession(createSakamotoSession(nextList, 0, safeCompletedIds));
  };

  const handleSelectProblem = (index: number) => {
    playSfx('pop');
    setSession((prev) => {
      const base =
        prev.problems.length === activeProblemList.length
          ? prev
          : createSakamotoSession(activeProblemList, index, safeCompletedIds);
      return goToSakamotoProblemAtIndex(base, index);
    });
  };

  const handleSubmitChoice = (choice: string) => {
    if (!currentProblem || !currentStep) return;

    const syncedSession = {
      ...session,
      problems: activeProblemList,
      currentProblemIndex: currentIndex,
      completedProblemIds: Array.from(
        new Set([...session.completedProblemIds, ...safeCompletedIds])
      ),
    };

    const result = submitSakamotoStepAnswer(syncedSession, choice);
    setSession(result.nextState);

    if (!result.isCorrect) {
      playSfx('boing');
      return;
    }

    if (result.problemCompleted) {
      playSfx('chime');
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.65 },
      });
      const meta = SAKAMOTO_CATEGORY_META[currentProblem.category];
      claimSakamotoCompletion(currentProblem.id, SAKAMOTO_STARS_PER_PROBLEM, {
        title: currentProblem.title,
        topic: `${meta.label} · ${SAKAMOTO_DIFFICULTY_META[currentProblem.difficulty].label}`,
        emoji: currentProblem.illustration || meta.emoji,
      });
    } else {
      playSfx('pop');
    }
  };

  const handleNextProblem = () => {
    playSfx('pop');
    setSession((prev) => goToNextSakamotoProblem({ ...prev, problems: activeProblemList }));
  };

  const handleRestartProblem = () => {
    playSfx('pop');
    setSession((prev) => ({
      ...prev,
      problems: activeProblemList,
      currentProblemIndex: currentIndex,
      currentStepIndex: 0,
      revealedSlotIds: [],
      attemptsOnStep: 0,
      showHint: false,
      lastFeedback: null,
      phase: 'playing',
    }));
  };

  const isCurrentCompleted =
    currentProblem ? safeCompletedIds.includes(currentProblem.id) : false;
  const completedCountInFilter = activeProblemList.filter((p) =>
    safeCompletedIds.includes(p.id)
  ).length;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 pb-8">
      {/* Top toolbar */}
      <div className="clay-card flex flex-col gap-3 rounded-[1.75rem] border-2 border-teal-100 bg-gradient-to-r from-teal-50/90 via-white to-emerald-50/85 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-400 text-white shadow-xs">
            <Compass className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-lg leading-tight font-bold text-[#2d3142] sm:text-xl">
              Sakamoto Math
            </h1>
            <p className="text-xs font-bold text-[#5c637a]">
              {completedCountInFilter}/{activeProblemList.length} soal selesai ·{' '}
              <span className="text-teal-700">+{SAKAMOTO_STARS_PER_PROBLEM} ⭐ / soal baru</span>
              {dataSource === 'database' ? ' · Live DB' : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            playSfx('pop');
            setGuideOpen(true);
          }}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-teal-200 bg-white px-4 py-2.5 font-display text-xs font-bold text-teal-900 shadow-xs transition hover:bg-teal-50 sm:text-sm"
        >
          <BookOpen className="h-4 w-4 text-teal-600" />
          Panduan Orang Tua
        </button>
      </div>

      {/* Filters (1-row swipeable on HP) */}
      <div className="space-y-2">
        <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap">
          {CATEGORY_OPTIONS.map((opt) => {
            const active = categoryFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleFilterChange(opt.id, difficultyFilter)}
                className={`shrink-0 cursor-pointer rounded-full border-2 px-3.5 py-1.5 font-display text-xs font-bold transition ${
                  active
                    ? 'border-teal-400 bg-teal-600 text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-teal-50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap">
          {DIFFICULTY_OPTIONS.map((opt) => {
            const active = difficultyFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleFilterChange(categoryFilter, opt.id)}
                className={`shrink-0 cursor-pointer rounded-full border-2 px-3 py-1 font-display text-xs font-bold transition ${
                  active
                    ? 'border-emerald-400 bg-emerald-100 text-emerald-950'
                    : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Problem selector strip */}
      {activeProblemList.length > 0 ? (
        <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1">
          {activeProblemList.map((problem, idx) => {
            const selected = idx === currentIndex;
            const done = safeCompletedIds.includes(problem.id);
            return (
              <button
                key={problem.id}
                type="button"
                onClick={() => handleSelectProblem(idx)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border-2 px-3 py-2 font-display text-xs font-bold transition ${
                  selected
                    ? 'border-teal-500 bg-teal-50 text-teal-950 shadow-xs'
                    : done
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>{idx + 1}.</span>
                <span className="max-w-[140px] truncate">{problem.title}</span>
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Main trainer card */}
      {!currentProblem ? (
        <div className="clay-card rounded-[2rem] border-2 border-dashed border-slate-200 bg-white p-8 text-center">
          <p className="font-display text-lg font-bold text-[#2d3142]">
            Belum ada soal untuk filter ini
          </p>
          <p className="mt-1 text-sm font-semibold text-[#5c637a]">
            Pilih kombinasi topik atau level lain untuk mulai berlatih.
          </p>
          <button
            type="button"
            onClick={() => handleFilterChange('semua', 'semua')}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-2xl border-b-4 border-teal-700 bg-teal-600 px-5 py-2.5 font-display text-sm font-bold text-white"
          >
            Tampilkan Semua Soal
          </button>
        </div>
      ) : (
        <motion.div
          key={currentProblem.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="clay-card space-y-4 rounded-[2rem] border-2 border-white bg-white/95 p-4 sm:space-y-5 sm:p-6"
        >
          {/* Meta row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-teal-100 px-3 py-1 font-display text-xs font-bold text-teal-900">
                {SAKAMOTO_CATEGORY_META[currentProblem.category].emoji}{' '}
                {SAKAMOTO_CATEGORY_META[currentProblem.category].label}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 font-display text-xs font-bold ${
                  SAKAMOTO_DIFFICULTY_META[currentProblem.difficulty].badgeClass
                }`}
              >
                {SAKAMOTO_DIFFICULTY_META[currentProblem.difficulty].label}
              </span>
              {isCurrentCompleted ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-display text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Selesai
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-display text-xs font-bold text-amber-800">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                  +{SAKAMOTO_STARS_PER_PROBLEM} ⭐
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleRestartProblem}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 transition hover:bg-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ulangi
            </button>
          </div>

          {/* Story block */}
          <div className="rounded-3xl border-2 border-amber-100 bg-amber-50/60 p-4">
            <div className="mb-2 flex items-center gap-2.5">
              <span className="text-3xl">{currentProblem.illustration}</span>
              <h2 className="font-display text-lg font-bold text-[#2d3142] sm:text-xl">
                {currentProblem.title}
              </h2>
            </div>
            <p className="text-base leading-relaxed font-semibold text-[#2d3142] sm:text-lg">
              {currentProblem.story}
            </p>
          </div>

          {/* 3-Step progress indicator */}
          <div className="grid grid-cols-3 gap-2">
            {currentProblem.steps.map((step, idx) => {
              const isDone =
                session.phase !== 'playing' || idx < session.currentStepIndex;
              const isActive =
                session.phase === 'playing' && idx === session.currentStepIndex;
              return (
                <div
                  key={step.id}
                  className={`flex items-center justify-center gap-1.5 rounded-2xl border-2 px-2 py-2 text-center font-display text-xs font-bold sm:text-sm ${
                    isDone
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : isActive
                        ? 'border-teal-400 bg-teal-100 text-teal-950'
                        : 'border-slate-200 bg-slate-50 text-slate-400'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : null}
                  <span>{STEP_LABELS[step.stepType]}</span>
                </div>
              );
            })}
          </div>

          {/* Grasp facts strip */}
          <div className="rounded-2xl border-2 border-sky-100 bg-sky-50/70 p-3.5">
            <p className="font-display mb-1.5 text-xs font-bold text-sky-900">
              🔎 Fakta Kunci (Grasp):
            </p>
            <ul className="space-y-1 text-xs font-semibold text-sky-950 sm:text-sm">
              {currentProblem.graspFacts.map((fact, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-0.5 text-sky-600">•</span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Sakamoto relation diagram */}
          <SakamotoDiagramCanvas
            diagram={currentProblem.diagram}
            unit={currentProblem.unit}
            maskedSlotIds={maskedSlotIds}
            activeTargetSlotId={
              session.phase === 'playing' ? currentStep?.targetSlotId : undefined
            }
          />

          {/* Interactive step area or completion state */}
          {session.phase === 'playing' && currentStep ? (
            <div className="space-y-3 rounded-3xl border-2 border-slate-100 bg-slate-50/70 p-4">
              <p className="font-display text-base font-bold text-[#2d3142] sm:text-lg">
                {currentStep.prompt}
              </p>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {currentStep.choices.map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => handleSubmitChoice(choice)}
                    className="cursor-pointer rounded-2xl border-2 border-b-4 border-teal-200 bg-white px-4 py-3.5 text-left font-display text-sm font-bold text-[#2d3142] shadow-xs transition hover:border-teal-400 hover:bg-teal-50 active:translate-y-0.5 sm:text-base"
                  >
                    {choice}
                  </button>
                ))}
              </div>

              {session.showHint ? (
                <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-900 sm:text-sm">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <p>Petunjuk: {currentStep.hint}</p>
                </div>
              ) : null}

              {session.lastFeedback ? (
                <p
                  className={`text-xs font-bold sm:text-sm ${
                    session.lastFeedback.tone === 'ok'
                      ? 'text-emerald-700'
                      : 'text-rose-600'
                  }`}
                >
                  {session.lastFeedback.message}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="space-y-3 rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 p-5 text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 font-display text-xs font-bold text-emerald-800 shadow-xs">
                <Sparkles className="h-4 w-4 text-amber-500" />
                Jawaban Akhir: {currentProblem.finalAnswer} {currentProblem.unit}
              </div>
              <h3 className="font-display text-xl font-bold text-emerald-950 sm:text-2xl">
                {session.phase === 'session-done'
                  ? 'Hebat! Semua Soal di Filter Ini Selesai! 🎉'
                  : 'Luar Biasa! Soal Sakamoto Selesai! 🌟'}
              </h3>
              {session.lastFeedback ? (
                <p className="text-sm font-semibold text-emerald-900">
                  {session.lastFeedback.message}
                </p>
              ) : null}
              <div className="flex flex-col items-center justify-center gap-2 pt-2 sm:flex-row">
                {session.phase === 'problem-done' ? (
                  <button
                    type="button"
                    onClick={handleNextProblem}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-b-4 border-teal-700 bg-teal-600 px-5 py-3 font-display text-sm font-bold text-white transition hover:bg-teal-700 active:translate-y-0.5 sm:w-auto"
                  >
                    Soal Berikutnya
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSelectProblem(0)}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-b-4 border-teal-700 bg-teal-600 px-5 py-3 font-display text-sm font-bold text-white transition hover:bg-teal-700 active:translate-y-0.5 sm:w-auto"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Ulang dari Awal
                  </button>
                )}
              </div>
            </div>
          )}
        </motion.div>
      )}

      <ParentSakamotoGuide
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        problem={currentProblem}
      />
    </div>
  );
}
