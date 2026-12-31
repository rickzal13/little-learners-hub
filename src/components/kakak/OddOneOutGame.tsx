'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FlipVertical2,
  Grid2x2,
  Grid3x3,
  Play,
  Search,
  SlidersHorizontal,
  Swords,
  Timer,
  User,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { GameResultCard } from '@/components/GameResultCard';
import { TactileButton } from '@/components/TactileButton';
import { generateOddOneOutRound, type OddOneOutRound } from '@/lib/games';
import { roundStars } from '@/lib/storage';
import type { GameMode } from '@/lib/types';
import { playSfx } from '@/utils/sound';

const TOTAL_ROUNDS = 3;
const ROUND_SECONDS = 15;

interface VsPlayerState {
  index: number;
  score: number;
  wrongIdx: number | null;
  locked: boolean;
}

const INITIAL_VS_PLAYER: VsPlayerState = {
  index: 0,
  score: 0,
  wrongIdx: null,
  locked: false,
};

function buildOddRounds(size: 3 | 4, count: number): OddOneOutRound[] {
  const list: OddOneOutRound[] = [];
  let prevBase: string | undefined;
  for (let i = 0; i < count; i += 1) {
    const r = generateOddOneOutRound(size, prevBase);
    list.push(r);
    prevBase = r.base;
  }
  return list;
}

export function OddOneOutGame() {
  const { addStars } = useApp();
  const [phase, setPhase] = useState<'setup' | 'playing' | 'done'>('setup');
  const [mode, setMode] = useState<GameMode>('solo');
  const [gridSize, setGridSize] = useState<3 | 4>(3);

  // Shared rounds list
  const [rounds, setRounds] = useState<OddOneOutRound[]>([]);

  // Solo state
  const [roundNumber, setRoundNumber] = useState(1);
  const [foundCount, setFoundCount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [feedback, setFeedback] = useState<
    'idle' | 'found' | 'nudge' | 'timeout'
  >('idle');
  const [wrongIndex, setWrongIndex] = useState<number | null>(null);

  // VS state
  const [kakak, setKakak] = useState<VsPlayerState>(INITIAL_VS_PLAYER);
  const [tamu, setTamu] = useState<VsPlayerState>(INITIAL_VS_PLAYER);
  const [flipTopPlayer, setFlipTopPlayer] = useState(false);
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
    size: 3 | 4 = gridSize
  ) => {
    clearAllTimers();
    vsScoresRef.current = { kakak: 0, tamu: 0 };
    vsFinishedRef.current = false;
    setMode(chosenMode);
    setGridSize(size);
    setRounds(buildOddRounds(size, TOTAL_ROUNDS));
    setRoundNumber(1);
    setFoundCount(0);
    setSecondsLeft(ROUND_SECONDS);
    setFeedback('idle');
    setWrongIndex(null);
    setKakak(INITIAL_VS_PLAYER);
    setTamu(INITIAL_VS_PLAYER);
    setPhase('playing');
  };

  useEffect(() => {
    if (
      mode !== 'solo' ||
      phase !== 'playing' ||
      feedback === 'found' ||
      feedback === 'timeout'
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setFeedback('timeout');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, phase, feedback, roundNumber]);

  const advanceSoloRound = () => {
    if (roundNumber >= TOTAL_ROUNDS) {
      setPhase('done');
      return;
    }
    setRoundNumber((prev) => prev + 1);
    setSecondsLeft(ROUND_SECONDS);
    setFeedback('idle');
    setWrongIndex(null);
  };

  const handleBackToSetup = () => {
    clearAllTimers();
    playSfx('pop');
    setPhase('setup');
  };

  const handleSoloClick = (index: number) => {
    const round = rounds[roundNumber - 1];
    if (!round || feedback === 'found') return;

    if (index === round.oddIndex) {
      playSfx('chime');
      setFeedback('found');
      setFoundCount((prev) => prev + 1);
      addStars(0.1, {
        kind: 'odd-one-out',
        title: `Cari yang Berbeda (${gridSize}×${gridSize})`,
        topic: `Fokus Visual · Solo (${round.label})`,
        emoji: round.odd,
      });
      scheduleTimer(advanceSoloRound, 700);
    } else {
      playSfx('softWrong');
      setWrongIndex(index);
      setFeedback('nudge');
      scheduleTimer(() => {
        setWrongIndex(null);
        setFeedback((curr) => (curr === 'nudge' ? 'idle' : curr));
      }, 420);
    }
  };

  const handleVsClick = (player: 'kakak' | 'tamu', cellIndex: number) => {
    if (phase !== 'playing' || vsFinishedRef.current) return;
    const state = player === 'kakak' ? kakak : tamu;
    const setter = player === 'kakak' ? setKakak : setTamu;
    const round = rounds[state.index];
    if (!round || state.locked) return;

    if (cellIndex === round.oddIndex) {
      playSfx('chime');
      const nextScore = state.score + 1;
      const nextIndex = state.index + 1;
      vsScoresRef.current[player] = nextScore;
      setter({ ...state, score: nextScore, locked: true, wrongIdx: null });

      scheduleTimer(() => {
        if (vsFinishedRef.current) return;
        if (nextIndex >= TOTAL_ROUNDS) {
          vsFinishedRef.current = true;
          clearAllTimers();
          const finalKakak = vsScoresRef.current.kakak;
          const finalTamu = vsScoresRef.current.tamu;
          const earned = roundStars(finalKakak * 0.1);
          if (finalKakak >= finalTamu && earned > 0) {
            addStars(earned, {
              kind: 'odd-one-out',
              title: `Cari yang Berbeda VS (${gridSize}×${gridSize})`,
              topic: `Fokus Visual · VS (Skor ${finalKakak}–${finalTamu})`,
              emoji: '🔍',
            });
          }
          setKakak((prev) => ({
            ...prev,
            index: player === 'kakak' ? nextIndex : prev.index,
            score: finalKakak,
            locked: false,
          }));
          setTamu((prev) => ({
            ...prev,
            index: player === 'tamu' ? nextIndex : prev.index,
            score: finalTamu,
            locked: false,
          }));
          setPhase('done');
        } else {
          setter((prev) => ({ ...prev, index: nextIndex, locked: false }));
        }
      }, 300);
    } else {
      playSfx('softWrong');
      setter((prev) => ({ ...prev, wrongIdx: cellIndex, locked: true }));
      scheduleTimer(() => {
        if (vsFinishedRef.current) return;
        setter((prev) => ({ ...prev, wrongIdx: null, locked: false }));
      }, 350);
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
              gameTitle: `Cari yang Berbeda VS (${gridSize}×${gridSize})`,
              mode: 'vs',
              winner,
              kakakScore: kakak.score,
              tamuScore: tamu.score,
              starsEarned:
                winner === 'tamu' ? 0 : roundStars(kakak.score * 0.1),
              scoreLabel: `Adu cepat ${TOTAL_ROUNDS} ronde selesai! (+0.1 ⭐ / soal)`,
            }}
            onPlayAgain={() => startGame('vs', gridSize)}
            onChangeSetup={handleBackToSetup}
          />
        </div>
      );
    }

    return (
      <div className="flex flex-1 items-center justify-center px-4 py-6">
        <GameResultCard
          result={{
            gameTitle: `Cari yang Berbeda (${gridSize}×${gridSize})`,
            mode: 'solo',
            starsEarned: roundStars(foundCount * 0.1),
            scoreLabel: `Ketemu ${foundCount} dari ${TOTAL_ROUNDS} ronde! (+0.1 ⭐ / soal)`,
          }}
          onPlayAgain={() => startGame('solo', gridSize)}
          onChangeSetup={handleBackToSetup}
        />
      </div>
    );
  }

  if (phase === 'setup' || rounds.length === 0) {
    return (
      <div className="px-safe pb-safe mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 py-3 text-center sm:gap-6 sm:py-6">
        <div className="clay-card flex w-full flex-col items-center gap-4 rounded-[2rem] border-2 border-emerald-100 bg-gradient-to-br from-emerald-50/85 via-white to-teal-50/85 p-5 sm:gap-5 sm:rounded-[2.25rem] sm:p-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-4xl shadow-xs sm:h-24 sm:w-24 sm:rounded-[2rem] sm:text-6xl">
            🔍
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-emerald-950 sm:text-4xl">
              Cari yang Berbeda
            </h1>
            <p className="mt-1 text-sm font-bold text-emerald-800/85 sm:mt-1.5 sm:text-base">
              Temukan gambar unik di 3 ronde — bisa Solo atau VS!
            </p>
          </div>

          {/* Solo / VS toggle */}
          <div className="grid w-full grid-cols-2 gap-2 rounded-2xl bg-white/85 p-1.5 shadow-inner sm:gap-3 sm:rounded-3xl">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setMode('solo');
              }}
              className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-sm font-bold transition sm:gap-2 sm:rounded-2xl sm:py-3 sm:text-base ${
                mode === 'solo'
                  ? 'bg-emerald-400 text-emerald-950 shadow-xs'
                  : 'text-slate-600 hover:bg-emerald-50'
              }`}
            >
              <User className="h-4 w-4 sm:h-5 sm:w-5" />
              Solo
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setMode('vs');
              }}
              className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-sm font-bold transition sm:gap-2 sm:rounded-2xl sm:py-3 sm:text-base ${
                mode === 'vs'
                  ? 'bg-orange-400 text-orange-950 shadow-xs'
                  : 'text-slate-600 hover:bg-orange-50'
              }`}
            >
              <Swords className="h-4 w-4 sm:h-5 sm:w-5" />
              VS (2 Pemain)
            </button>
          </div>

          <div className="grid w-full grid-cols-2 gap-2.5 sm:gap-3.5">
            {([3, 4] as const).map((size) => {
              const active = gridSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    setGridSize(size);
                  }}
                  className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 p-3 font-display transition sm:rounded-3xl sm:p-4 ${
                    active
                      ? 'border-emerald-400 bg-emerald-100 text-emerald-950 shadow-xs'
                      : 'border-slate-200 bg-white text-[#2d3142] hover:bg-emerald-50'
                  }`}
                >
                  {size === 3 ? (
                    <Grid2x2 className="h-5 w-5 text-emerald-600 sm:h-6 sm:w-6" />
                  ) : (
                    <Grid3x3 className="h-5 w-5 text-emerald-600 sm:h-6 sm:w-6" />
                  )}
                  <span className="text-lg font-bold sm:text-xl">
                    {size}×{size}
                  </span>
                  <span className="text-[11px] font-semibold opacity-75 sm:text-xs">
                    {size === 3 ? 'Level 1' : 'Level 2'}
                  </span>
                </button>
              );
            })}
          </div>

          <TactileButton
            variant={mode === 'vs' ? 'peach' : 'mint'}
            sound="chime"
            onClick={() => startGame(mode, gridSize)}
            className="w-full py-3.5 text-lg sm:py-4 sm:text-xl"
          >
            <Play className="h-5 w-5 fill-current sm:h-6 sm:w-6" />
            {mode === 'vs' ? 'Mulai Adu Cepat!' : 'Mulai Mencari!'}
          </TactileButton>
        </div>
      </div>
    );
  }

  // VS Split-Screen Layout — 1 full screen with 180° flip toggle in portrait
  if (mode === 'vs') {
    const renderSide = (
      player: 'kakak' | 'tamu',
      label: string,
      state: VsPlayerState,
      toneClass: string,
      badgeClass: string,
      isTopInPortrait: boolean
    ) => {
      const round = rounds[Math.min(state.index, rounds.length - 1)];
      return (
        <div
          className={`clay-card flex min-h-0 flex-1 flex-col justify-between gap-1 overflow-hidden rounded-[1.75rem] border-2 border-white p-2.5 transition-transform duration-300 sm:gap-2.5 sm:rounded-[2rem] sm:p-4 ${toneClass} ${
            isTopInPortrait && flipTopPlayer ? 'rotate-180 lg:rotate-0' : ''
          }`}
        >
          <div className="flex shrink-0 items-center justify-between gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 font-display text-[11px] font-bold sm:px-3.5 sm:py-1 sm:text-sm ${badgeClass}`}
            >
              {label}
            </span>
            <span className="font-display text-xs font-bold text-[#2d3142] sm:text-base">
              Skor: {state.score}/{TOTAL_ROUNDS}
            </span>
          </div>

          <p className="shrink-0 text-center font-display text-[11px] leading-tight font-bold text-slate-600 sm:text-sm">
            Cari {round.odd} di antara {round.base}
          </p>

          <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden">
            <div
              className={`grid w-full gap-1 sm:gap-2 ${
                gridSize === 3
                  ? 'max-w-[168px] grid-cols-3 min-[390px]:max-w-[196px] sm:max-w-[260px] lg:max-w-sm'
                  : 'max-w-[176px] grid-cols-4 min-[390px]:max-w-[212px] sm:max-w-[300px] lg:max-w-md'
              }`}
            >
              {round.cells.map((emoji, idx) => {
                const isWrong = state.wrongIdx === idx;
                return (
                  <motion.button
                    key={`${player}-${state.index}-${idx}`}
                    type="button"
                    onClick={() => handleVsClick(player, idx)}
                    whileTap={{ scale: 0.9 }}
                    animate={isWrong ? { x: [0, -6, 6, 0] } : undefined}
                    className={`clay-card flex aspect-square cursor-pointer items-center justify-center rounded-xl border-2 border-white border-b-[3px] border-b-slate-200 bg-white/95 select-none sm:rounded-2xl sm:border-b-[4px] ${
                      gridSize === 3
                        ? 'text-xl min-[390px]:text-2xl sm:text-4xl lg:text-5xl'
                        : 'text-lg min-[390px]:text-xl sm:text-3xl lg:text-4xl'
                    }`}
                  >
                    {emoji}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      );
    };

    return (
      <div className="px-safe pb-safe mx-auto flex h-[calc(100dvh-4.75rem)] w-full max-w-6xl flex-col gap-2 py-2 sm:gap-3 sm:py-3 lg:flex-row lg:gap-5">
        {renderSide(
          'tamu',
          '🤝 Tamu',
          tamu,
          'bg-gradient-to-br from-orange-50 via-amber-50/90 to-orange-100/80',
          'bg-orange-300 text-orange-950',
          true
        )}

        {/* Center divider with Ganti Grid (all viewports) & 180° flip toggle (portrait) */}
        <div className="flex shrink-0 items-center justify-center gap-2 lg:flex-col">
          <span className="h-px flex-1 bg-slate-200 lg:h-auto lg:w-px" />
          <button
            type="button"
            onClick={handleBackToSetup}
            aria-label="Ganti grid atau mode"
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border-2 border-slate-200 bg-white px-3 py-1 font-display text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-600" />
            Grid
          </button>
          <button
            type="button"
            onClick={() => {
              playSfx('pop');
              setFlipTopPlayer((v) => !v);
            }}
            aria-pressed={flipTopPlayer}
            className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 py-1 font-display text-xs font-bold shadow-xs transition lg:hidden ${
              flipTopPlayer
                ? 'border-orange-400 bg-orange-200 text-orange-950'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <FlipVertical2 className="h-3.5 w-3.5" />
            {flipTopPlayer ? 'Atas Terbalik' : 'Putar 180°'}
          </button>
          <span className="h-px flex-1 bg-slate-200 lg:h-auto lg:w-px" />
        </div>

        {renderSide(
          'kakak',
          '🚀 Kakak',
          kakak,
          'bg-gradient-to-br from-sky-50 via-emerald-50/90 to-sky-100/80',
          'bg-sky-300 text-sky-950',
          false
        )}
      </div>
    );
  }

  // Solo Layout
  const round = rounds[roundNumber - 1];
  const timePercent = Math.max(0, (secondsLeft / ROUND_SECONDS) * 100);

  return (
    <div className="px-safe pb-safe mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-4 py-4 sm:gap-5 sm:py-6">
      <div className="clay-card flex w-full flex-col gap-2 rounded-3xl border-2 border-emerald-100 bg-white/95 p-3.5 sm:gap-2.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-emerald-900 sm:text-base">
            <Search className="h-4 w-4 text-emerald-500 sm:h-5 sm:w-5" />
            Ronde {roundNumber} / {TOTAL_ROUNDS}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleBackToSetup}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-emerald-200 bg-emerald-50 px-2.5 py-1 font-display text-xs font-bold text-emerald-900 transition hover:bg-emerald-100"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-600" />
              Ganti Grid
            </button>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 font-display text-xs font-bold text-amber-900 sm:px-3 sm:text-sm">
              <Timer className="h-3.5 w-3.5 text-amber-600 sm:h-4 sm:w-4" />
              {secondsLeft} dtk
            </span>
          </div>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-emerald-100 sm:h-3.5">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              secondsLeft <= 4
                ? 'bg-gradient-to-r from-amber-300 to-orange-400'
                : 'bg-gradient-to-r from-emerald-300 to-teal-400'
            }`}
            style={{ width: `${timePercent}%` }}
          />
        </div>
        <p className="text-center text-xs font-bold text-[#5c637a] sm:text-sm">
          {feedback === 'found'
            ? `Ketemu! Itu ${round.label}! ✨`
            : feedback === 'timeout'
              ? `Ini dia yang berbeda: ${round.odd}! Ketuk atau lanjut ya.`
              : feedback === 'nudge'
                ? 'Belum yang itu, coba lihat lebih dekat lagi 😊'
                : `Cari satu ${round.odd} di antara ${round.base}!`}
        </p>
      </div>

      <div
        className={`grid w-full gap-2.5 sm:gap-4 ${
          gridSize === 3 ? 'max-w-sm grid-cols-3 sm:max-w-md' : 'max-w-md grid-cols-4 sm:max-w-lg'
        }`}
      >
        {round.cells.map((emoji, idx) => {
          const isOdd = idx === round.oddIndex;
          const highlightOdd =
            (feedback === 'found' || feedback === 'timeout') && isOdd;
          const isWrong = wrongIndex === idx;
          return (
            <motion.button
              key={`${roundNumber}-${idx}`}
              type="button"
              onClick={() => handleSoloClick(idx)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.92 }}
              animate={
                highlightOdd
                  ? { scale: [1, 1.14, 1.05], rotate: [0, -6, 6, 0] }
                  : isWrong
                    ? { x: [0, -6, 6, 0] }
                    : undefined
              }
              className={`clay-card flex aspect-square cursor-pointer items-center justify-center rounded-2xl border-2 border-b-[5px] transition select-none sm:rounded-3xl sm:border-b-[6px] ${
                highlightOdd
                  ? 'border-amber-300 border-b-amber-500 bg-yellow-100 ring-4 ring-amber-300/60'
                  : 'border-white border-b-emerald-200 bg-white/95 hover:bg-emerald-50'
              } ${gridSize === 3 ? 'text-4xl sm:text-6xl' : 'text-3xl sm:text-5xl'}`}
            >
              {emoji}
            </motion.button>
          );
        })}
      </div>

      {feedback === 'timeout' ? (
        <TactileButton
          variant="mint"
          onClick={advanceSoloRound}
          className="px-8"
        >
          {roundNumber >= TOTAL_ROUNDS
            ? 'Lihat Hasil!'
            : 'Lanjut Ronde Berikutnya →'}
        </TactileButton>
      ) : null}
    </div>
  );
}
