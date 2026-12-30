'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, Play, Rocket, Sparkles, Swords, User } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { GameResultCard } from '@/components/GameResultCard';
import { TactileButton } from '@/components/TactileButton';
import { generateMathRound, type MathQuestion } from '@/lib/games';
import type { GameMode } from '@/lib/types';
import { playSfx } from '@/utils/sound';

const TOTAL_QUESTIONS = 5;

const OPTION_STYLES = [
  'from-sky-200 to-sky-300 border-b-sky-500 text-sky-950',
  'from-emerald-200 to-emerald-300 border-b-emerald-500 text-emerald-950',
  'from-amber-200 to-yellow-300 border-b-amber-500 text-amber-950',
  'from-pink-200 to-rose-300 border-b-rose-500 text-rose-950',
];

interface PlayerState {
  index: number;
  score: number;
  wrongOpt: number | null;
  burstOpt: number | null;
  locked: boolean;
}

const INITIAL_PLAYER: PlayerState = {
  index: 0,
  score: 0,
  wrongOpt: null,
  burstOpt: null,
  locked: false,
};

export function SpaceMathGame() {
  const { addStars } = useApp();
  const [phase, setPhase] = useState<'setup' | 'playing' | 'done'>('setup');
  const [mode, setMode] = useState<GameMode>('solo');
  const [maxNumber, setMaxNumber] = useState<10 | 20>(10);
  const [questions, setQuestions] = useState<MathQuestion[]>([]);

  // Solo state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongOption, setWrongOption] = useState<number | null>(null);
  const [burstOption, setBurstOption] = useState<number | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  // VS state (Kakak vs Tamu, same question set, independent side race)
  const [kakak, setKakak] = useState<PlayerState>(INITIAL_PLAYER);
  const [tamu, setTamu] = useState<PlayerState>(INITIAL_PLAYER);
  const timersRef = useRef<number[]>([]);
  const vsScoresRef = useRef<{ kakak: number; tamu: number }>({
    kakak: 0,
    tamu: 0,
  });
  const vsFinishedRef = useRef(false);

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

  const startGame = (
    chosenMode: GameMode = mode,
    level: 10 | 20 = maxNumber
  ) => {
    clearAllTimers();
    vsScoresRef.current = { kakak: 0, tamu: 0 };
    vsFinishedRef.current = false;
    setMode(chosenMode);
    setMaxNumber(level);
    setQuestions(generateMathRound(level, TOTAL_QUESTIONS));
    setCurrentIndex(0);
    setCorrectCount(0);
    setWrongOption(null);
    setBurstOption(null);
    setKakak(INITIAL_PLAYER);
    setTamu(INITIAL_PLAYER);
    setPhase('playing');
  };

  const handleSoloAnswer = (value: number) => {
    const q = questions[currentIndex];
    if (!q || burstOption !== null) return;

    if (value === q.answer) {
      playSfx('chime');
      setBurstOption(value);
      setWrongOption(null);
      setCorrectCount((prev) => prev + 1);

      scheduleTimer(() => {
        if (currentIndex + 1 >= questions.length) {
          addStars(1, {
            kind: 'math',
            title: `Space Math (1–${maxNumber})`,
            topic: `Tambah & Kurang · Solo (${TOTAL_QUESTIONS} soal)`,
            emoji: '🚀',
          });
          setPhase('done');
        } else {
          setCurrentIndex((prev) => prev + 1);
          setBurstOption(null);
        }
      }, 600);
    } else {
      playSfx('softWrong');
      setWrongOption(value);
      setShakeKey((k) => k + 1);
      scheduleTimer(() => setWrongOption(null), 480);
    }
  };

  const handleVsAnswer = (player: 'kakak' | 'tamu', value: number) => {
    if (phase !== 'playing' || vsFinishedRef.current) return;
    const state = player === 'kakak' ? kakak : tamu;
    const setter = player === 'kakak' ? setKakak : setTamu;
    const q = questions[state.index];
    if (!q || state.locked) return;

    if (value === q.answer) {
      playSfx('chime');
      const nextScore = state.score + 1;
      const nextIndex = state.index + 1;
      vsScoresRef.current[player] = nextScore;
      setter({
        ...state,
        score: nextScore,
        burstOpt: value,
        wrongOpt: null,
        locked: true,
      });

      scheduleTimer(() => {
        if (vsFinishedRef.current) return;
        if (nextIndex >= questions.length) {
          vsFinishedRef.current = true;
          clearAllTimers();
          const finalKakak = vsScoresRef.current.kakak;
          const finalTamu = vsScoresRef.current.tamu;
          if (finalKakak >= finalTamu) {
            addStars(1, {
              kind: 'math',
              title: `Space Math VS (1–${maxNumber})`,
              topic: `Tambah & Kurang · VS (Skor ${finalKakak}–${finalTamu})`,
              emoji: '🚀',
            });
          }
          setKakak((prev) => ({
            ...prev,
            index: player === 'kakak' ? nextIndex : prev.index,
            score: finalKakak,
            locked: false,
            burstOpt: null,
          }));
          setTamu((prev) => ({
            ...prev,
            index: player === 'tamu' ? nextIndex : prev.index,
            score: finalTamu,
            locked: false,
            burstOpt: null,
          }));
          setPhase('done');
        } else {
          setter((prev) => ({
            ...prev,
            index: nextIndex,
            burstOpt: null,
            locked: false,
          }));
        }
      }, 360);
    } else {
      playSfx('softWrong');
      setter((prev) => ({ ...prev, wrongOpt: value, locked: true }));
      scheduleTimer(() => {
        if (vsFinishedRef.current) return;
        setter((prev) => ({ ...prev, wrongOpt: null, locked: false }));
      }, 420);
    }
  };

  if (phase === 'done') {
    if (mode === 'vs') {
      const winner =
        kakak.score > tamu.score
          ? 'kakak'
          : tamu.score > kakak.score
            ? 'tamu'
            : 'seri';
      return (
        <div className="flex flex-1 items-center justify-center px-4 py-6">
          <GameResultCard
            result={{
              gameTitle: `Space Math VS (1–${maxNumber})`,
              mode: 'vs',
              winner,
              kakakScore: kakak.score,
              tamuScore: tamu.score,
              starsEarned: winner === 'tamu' ? 0 : 1,
              scoreLabel: `Adu cepat ${TOTAL_QUESTIONS} soal selesai!`,
            }}
            onPlayAgain={() => startGame('vs', maxNumber)}
          />
        </div>
      );
    }

    return (
      <div className="flex flex-1 items-center justify-center px-4 py-6">
        <GameResultCard
          result={{
            gameTitle: `Space Math (1–${maxNumber})`,
            mode: 'solo',
            starsEarned: 1,
            scoreLabel: `Berhasil menjawab ${correctCount} dari ${TOTAL_QUESTIONS} soal!`,
          }}
          onPlayAgain={() => startGame('solo', maxNumber)}
        />
      </div>
    );
  }

  if (phase === 'setup') {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 px-4 py-6 text-center">
        <div className="clay-card flex w-full flex-col items-center gap-5 rounded-[2.5rem] border-4 border-white bg-gradient-to-br from-sky-100 via-white to-indigo-100 p-7 sm:p-9">
          <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-white text-6xl shadow-sm">
            🚀
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-sky-950 sm:text-4xl">
              Space Math
            </h1>
            <p className="mt-1.5 text-base font-bold text-sky-800/85">
              Jawab 5 soal berhitung — bisa main Solo atau VS bareng!
            </p>
          </div>

          {/* Solo / VS toggle */}
          <div className="grid w-full grid-cols-2 gap-3 rounded-3xl bg-white/80 p-1.5 shadow-inner">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setMode('solo');
              }}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 font-display text-base font-bold transition ${
                mode === 'solo'
                  ? 'bg-sky-400 text-sky-950 shadow-sm'
                  : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <User className="h-5 w-5" />
              Solo
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setMode('vs');
              }}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 font-display text-base font-bold transition ${
                mode === 'vs'
                  ? 'bg-orange-400 text-orange-950 shadow-sm'
                  : 'text-slate-600 hover:bg-orange-50'
              }`}
            >
              <Swords className="h-5 w-5" />
              VS (2 Pemain)
            </button>
          </div>

          {/* Level picker */}
          <div className="grid w-full grid-cols-2 gap-3.5">
            {([10, 20] as const).map((lvl) => {
              const active = maxNumber === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    setMaxNumber(lvl);
                  }}
                  className={`flex cursor-pointer flex-col items-center gap-1 rounded-3xl border-4 p-4 font-display transition ${
                    active
                      ? 'border-sky-400 bg-sky-200 text-sky-950 shadow-sm'
                      : 'border-white bg-white text-[#2d3142] hover:bg-sky-50'
                  }`}
                >
                  <Calculator className="h-6 w-6 text-sky-600" />
                  <span className="text-xl font-bold">1 – {lvl}</span>
                  <span className="text-xs font-semibold opacity-75">
                    {lvl === 10 ? 'Mudah' : 'Menantang'}
                  </span>
                </button>
              );
            })}
          </div>

          <TactileButton
            variant={mode === 'vs' ? 'peach' : 'sky'}
            sound="chime"
            onClick={() => startGame(mode, maxNumber)}
            className="w-full py-4 text-xl"
          >
            <Play className="h-6 w-6 fill-current" />
            {mode === 'vs' ? 'Mulai Adu Cepat!' : 'Mulai Petualangan!'}
          </TactileButton>
        </div>
      </div>
    );
  }

  // VS Split-Screen Layout (Kakak vs Tamu)
  if (mode === 'vs') {
    const renderSide = (
      player: 'kakak' | 'tamu',
      label: string,
      state: PlayerState,
      toneClass: string,
      badgeClass: string
    ) => {
      const q = questions[Math.min(state.index, questions.length - 1)];
      return (
        <div
          className={`clay-card flex flex-1 flex-col gap-4 rounded-[2rem] border-4 border-white p-4 sm:p-5 ${toneClass}`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`rounded-full px-3.5 py-1 font-display text-sm font-bold ${badgeClass}`}
            >
              {label}
            </span>
            <span className="font-display text-lg font-bold text-[#2d3142]">
              Skor: {state.score}/{TOTAL_QUESTIONS}
            </span>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center rounded-3xl bg-white/90 px-4 py-6 text-center shadow-inner">
            <span className="text-xs font-extrabold text-slate-400">
              Soal {Math.min(state.index + 1, TOTAL_QUESTIONS)} /{' '}
              {TOTAL_QUESTIONS}
            </span>
            <p className="font-display mt-1 text-4xl font-bold text-[#2d3142] sm:text-5xl">
              {q.prompt} = ?
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {q.options.map((opt, idx) => {
              const isWrong = state.wrongOpt === opt;
              const isBurst = state.burstOpt === opt;
              return (
                <motion.button
                  key={`${player}-${q.id}-${opt}`}
                  type="button"
                  onClick={() => handleVsAnswer(player, opt)}
                  whileTap={{ y: 3, scale: 0.96 }}
                  animate={
                    isWrong
                      ? { x: [0, -7, 7, 0] }
                      : isBurst
                        ? { scale: [1, 1.12, 1] }
                        : undefined
                  }
                  className={`flex min-h-[76px] cursor-pointer items-center justify-center rounded-2xl border-2 border-white border-b-[6px] bg-gradient-to-b font-display text-3xl font-bold shadow-sm select-none sm:min-h-[88px] sm:text-4xl ${OPTION_STYLES[idx % OPTION_STYLES.length]}`}
                >
                  {opt}
                </motion.button>
              );
            })}
          </div>
        </div>
      );
    };

    return (
      <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-4 px-4 py-4 md:grid-cols-2 md:gap-6">
        {renderSide(
          'kakak',
          '🚀 Kakak',
          kakak,
          'bg-gradient-to-br from-sky-100 to-cyan-50',
          'bg-sky-300 text-sky-950'
        )}
        {renderSide(
          'tamu',
          '🤝 Tamu',
          tamu,
          'bg-gradient-to-br from-orange-100 to-amber-50',
          'bg-orange-300 text-orange-950'
        )}
      </div>
    );
  }

  // Solo Layout
  const currentQuestion = questions[currentIndex];
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 px-4 py-6">
      <div className="flex items-center gap-2.5">
        {questions.map((q, idx) => (
          <div
            key={q.id}
            className={`flex h-10 w-10 items-center justify-center rounded-full border-2 font-display text-sm font-bold transition ${
              idx < currentIndex
                ? 'border-emerald-400 bg-emerald-300 text-emerald-950'
                : idx === currentIndex
                  ? 'scale-110 border-sky-400 bg-sky-200 text-sky-950 shadow-sm'
                  : 'border-white bg-white/80 text-slate-400'
            }`}
          >
            {idx < currentIndex ? '⭐' : idx + 1}
          </div>
        ))}
      </div>

      <motion.div
        key={`${currentQuestion.id}-${shakeKey}`}
        initial={{ opacity: 0, y: 12 }}
        animate={
          wrongOption !== null
            ? { opacity: 1, y: 0, x: [0, -10, 10, -6, 6, 0] }
            : { opacity: 1, y: 0, x: 0 }
        }
        transition={{ duration: 0.35 }}
        className="clay-card relative flex w-full flex-col items-center gap-4 rounded-[2.5rem] border-4 border-white bg-gradient-to-br from-indigo-100 via-sky-50 to-white p-8 text-center sm:p-10"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-1 font-display text-xs font-bold text-sky-700">
          <Rocket className="h-4 w-4 text-sky-500" />
          Soal {currentIndex + 1} dari {questions.length}
        </span>

        <p className="font-display text-6xl font-bold tracking-wider text-indigo-950 sm:text-7xl">
          {currentQuestion.prompt} = ?
        </p>

        <p className="text-sm font-bold text-slate-500">
          {wrongOption !== null
            ? 'Hampir tepat! Coba hitung pelan-pelan lagi ya 😊'
            : burstOption !== null
              ? 'Yeay! Benar sekali! ✨'
              : 'Pilih bintang jawaban yang tepat:'}
        </p>
      </motion.div>

      <div className="grid w-full grid-cols-2 gap-4 sm:gap-5">
        {currentQuestion.options.map((opt, idx) => {
          const isWrong = wrongOption === opt;
          const isBurst = burstOption === opt;
          return (
            <motion.button
              key={opt}
              type="button"
              onClick={() => handleSoloAnswer(opt)}
              whileHover={{ y: -4, scale: 1.03 }}
              whileTap={{ y: 3, scale: 0.96 }}
              animate={
                isBurst
                  ? { scale: [1, 1.18, 1.05], rotate: [0, 3, -3, 0] }
                  : isWrong
                    ? { x: [0, -8, 8, 0] }
                    : undefined
              }
              className={`clay-card relative flex min-h-[104px] cursor-pointer items-center justify-center gap-2 rounded-[2rem] border-4 border-white border-b-[10px] bg-gradient-to-b font-display text-4xl font-bold shadow-md select-none sm:text-5xl ${OPTION_STYLES[idx % OPTION_STYLES.length]}`}
            >
              {isBurst ? <Sparkles className="h-8 w-8 text-amber-600" /> : null}
              {opt}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
