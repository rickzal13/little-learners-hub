'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  Image as ImageIcon,
  Play,
  SlidersHorizontal,
  Sparkles,
  Swords,
  User,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { GameResultCard } from '@/components/GameResultCard';
import { TactileButton } from '@/components/TactileButton';
import {
  generateMemoryDeck,
  type MemoryCardItem,
  type MemoryMode,
} from '@/lib/games';
import type { GameMode } from '@/lib/types';
import { playSfx } from '@/utils/sound';

export function MemoryMatchGame() {
  const { addStars } = useApp();
  const [phase, setPhase] = useState<'setup' | 'playing' | 'done'>('setup');
  const [gameMode, setGameMode] = useState<GameMode>('solo');
  const [mode, setMode] = useState<MemoryMode>('gambar');
  const [totalCards, setTotalCards] = useState<6 | 8 | 12>(6);
  const [deck, setDeck] = useState<MemoryCardItem[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  // VS turn-based state
  const [turn, setTurn] = useState<'kakak' | 'tamu'>('kakak');
  const [kakakScore, setKakakScore] = useState(0);
  const [tamuScore, setTamuScore] = useState(0);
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

  const startGame = (
    chosenGameMode: GameMode = gameMode,
    chosenMode: MemoryMode = mode,
    chosenCount: 6 | 8 | 12 = totalCards
  ) => {
    clearAllTimers();
    setGameMode(chosenGameMode);
    setMode(chosenMode);
    setTotalCards(chosenCount);
    setDeck(generateMemoryDeck(chosenCount, chosenMode));
    setFlippedIds([]);
    setMatchedPairIds([]);
    setMoves(0);
    setLocked(false);
    setTurn('kakak');
    setKakakScore(0);
    setTamuScore(0);
    setPhase('playing');
  };

  const handleBackToSetup = () => {
    clearAllTimers();
    playSfx('pop');
    setPhase('setup');
  };

  const handleCardClick = (card: MemoryCardItem) => {
    if (
      locked ||
      flippedIds.includes(card.uid) ||
      matchedPairIds.includes(card.pairId)
    ) {
      return;
    }

    playSfx('flip');
    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length < 2) return;

    setMoves((prev) => prev + 1);
    setLocked(true);

    const first = deck.find((c) => c.uid === nextFlipped[0]);
    if (first && first.pairId === card.pairId) {
      const nextMatched = [...matchedPairIds, card.pairId];
      const nextKakakScore =
        gameMode === 'vs' && turn === 'kakak' ? kakakScore + 1 : kakakScore;
      const nextTamuScore =
        gameMode === 'vs' && turn === 'tamu' ? tamuScore + 1 : tamuScore;

      scheduleTimer(() => {
        playSfx('chime');
        setMatchedPairIds(nextMatched);
        setFlippedIds([]);
        setLocked(false);

        if (gameMode === 'vs') {
          setKakakScore(nextKakakScore);
          setTamuScore(nextTamuScore);
        }

        if (nextMatched.length >= deck.length / 2) {
          const modeLabel =
            mode === 'gambar' ? 'Mode Gambar' : 'Mode Cerdas (Berhitung)';
          if (gameMode === 'solo') {
            addStars(0.1, {
              kind: 'memory',
              title: 'Kartu Kembar',
              topic: `${modeLabel} · ${totalCards} Kartu · Solo`,
              emoji: '🃏',
            });
          } else if (nextKakakScore >= nextTamuScore) {
            addStars(0.1, {
              kind: 'memory',
              title: 'Kartu Kembar VS',
              topic: `${modeLabel} · ${totalCards} Kartu · VS (${nextKakakScore}–${nextTamuScore})`,
              emoji: '🃏',
            });
          }
          setPhase('done');
        }
        // In VS mode, matching a pair keeps the current player's turn!
      }, 450);
    } else {
      scheduleTimer(() => {
        playSfx('softWrong');
        setFlippedIds([]);
        setLocked(false);
        if (gameMode === 'vs') {
          setTurn((prev) => (prev === 'kakak' ? 'tamu' : 'kakak'));
        }
      }, 850);
    }
  };

  if (phase === 'done') {
    if (gameMode === 'vs') {
      const winner =
        kakakScore > tamuScore
          ? 'kakak'
          : tamuScore > kakakScore
            ? 'tamu'
            : 'seri';
      return (
        <div className="flex flex-1 items-center justify-center px-4 py-6">
          <GameResultCard
            result={{
              gameTitle:
                mode === 'gambar'
                  ? 'Kartu Kembar VS (Gambar)'
                  : 'Kartu Kembar VS (Cerdas)',
              mode: 'vs',
              winner,
              kakakScore,
              tamuScore,
              starsEarned: winner === 'tamu' ? 0 : 0.1,
              scoreLabel: `Semua pasangan ditemukan dalam ${moves} giliran! (+0.1 ⭐ / papan)`,
            }}
            onPlayAgain={() => startGame('vs', mode, totalCards)}
            onChangeSetup={handleBackToSetup}
          />
        </div>
      );
    }

    return (
      <div className="flex flex-1 items-center justify-center px-4 py-6">
        <GameResultCard
          result={{
            gameTitle:
              mode === 'gambar'
                ? 'Kartu Kembar (Mode Gambar)'
                : 'Kartu Kembar (Mode Cerdas)',
            mode: 'solo',
            starsEarned: 0.1,
            scoreLabel: `Selesai dalam ${moves} langkah! (+0.1 ⭐ / papan)`,
          }}
          onPlayAgain={() => startGame('solo', mode, totalCards)}
          onChangeSetup={handleBackToSetup}
        />
      </div>
    );
  }

  if (phase === 'setup') {
    return (
      <div className="px-safe pb-safe mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 py-3 text-center sm:gap-6 sm:py-6">
        <div className="clay-card flex w-full flex-col items-center gap-4 rounded-[2rem] border-2 border-violet-100 bg-gradient-to-br from-violet-50/85 via-white to-pink-50/85 p-5 sm:gap-5 sm:rounded-[2.25rem] sm:p-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-4xl shadow-xs sm:h-24 sm:w-24 sm:rounded-[2rem] sm:text-6xl">
            🃏
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-violet-950 sm:text-4xl">
              Kartu Kembar
            </h1>
            <p className="mt-1 text-sm font-bold text-violet-800/85 sm:mt-1.5 sm:text-base">
              Temukan semua pasangan kartu — bisa Solo atau bergantian VS!
            </p>
          </div>

          {/* Solo / VS toggle */}
          <div className="grid w-full grid-cols-2 gap-2 rounded-2xl bg-white/85 p-1.5 shadow-inner sm:gap-3 sm:rounded-3xl">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setGameMode('solo');
              }}
              className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-sm font-bold transition sm:gap-2 sm:rounded-2xl sm:py-3 sm:text-base ${
                gameMode === 'solo'
                  ? 'bg-violet-400 text-violet-950 shadow-xs'
                  : 'text-slate-600 hover:bg-violet-50'
              }`}
            >
              <User className="h-4 w-4 sm:h-5 sm:w-5" />
              Solo
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setGameMode('vs');
              }}
              className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 font-display text-sm font-bold transition sm:gap-2 sm:rounded-2xl sm:py-3 sm:text-base ${
                gameMode === 'vs'
                  ? 'bg-orange-400 text-orange-950 shadow-xs'
                  : 'text-slate-600 hover:bg-orange-50'
              }`}
            >
              <Swords className="h-4 w-4 sm:h-5 sm:w-5" />
              VS (Giliran)
            </button>
          </div>

          {/* Mode toggle */}
          <div className="grid w-full grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setMode('gambar');
              }}
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 p-3 font-display transition sm:rounded-3xl sm:p-4 ${
                mode === 'gambar'
                  ? 'border-violet-400 bg-violet-100 text-violet-950 shadow-xs'
                  : 'border-slate-200 bg-white text-[#2d3142] hover:bg-violet-50'
              }`}
            >
              <ImageIcon className="h-5 w-5 text-violet-600 sm:h-6 sm:w-6" />
              <span className="text-sm font-bold sm:text-lg">Mode Gambar</span>
              <span className="text-[11px] font-semibold opacity-75 sm:text-xs">
                Pasangan emoji
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setMode('cerdas');
              }}
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 p-3 font-display transition sm:rounded-3xl sm:p-4 ${
                mode === 'cerdas'
                  ? 'border-pink-400 bg-pink-100 text-pink-950 shadow-xs'
                  : 'border-slate-200 bg-white text-[#2d3142] hover:bg-pink-50'
              }`}
            >
              <Brain className="h-5 w-5 text-pink-600 sm:h-6 sm:w-6" />
              <span className="text-sm font-bold sm:text-lg">Mode Cerdas</span>
              <span className="text-[11px] font-semibold opacity-75 sm:text-xs">
                4 + 3 ↔ 7
              </span>
            </button>
          </div>

          {/* Card count */}
          <div className="grid w-full grid-cols-3 gap-2 sm:gap-2.5">
            {([6, 8, 12] as const).map((count) => {
              const active = totalCards === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    setTotalCards(count);
                  }}
                  className={`min-h-[44px] cursor-pointer rounded-2xl border-2 px-2 py-2.5 font-display text-sm font-bold transition sm:px-3 sm:py-3 sm:text-base ${
                    active
                      ? 'border-amber-400 bg-amber-200 text-amber-950 shadow-xs'
                      : 'border-slate-200 bg-white text-[#2d3142] hover:bg-amber-50'
                  }`}
                >
                  {count} Kartu
                </button>
              );
            })}
          </div>

          <TactileButton
            variant={gameMode === 'vs' ? 'peach' : 'lavender'}
            sound="chime"
            onClick={() => startGame(gameMode, mode, totalCards)}
            className="w-full py-3.5 text-lg sm:py-4 sm:text-xl"
          >
            <Play className="h-5 w-5 fill-current sm:h-6 sm:w-6" />
            {gameMode === 'vs' ? 'Mulai Bergiliran!' : 'Mulai Bermain!'}
          </TactileButton>
        </div>
      </div>
    );
  }

  const gridCols =
    totalCards === 6
      ? 'grid-cols-3 max-w-[340px] sm:max-w-md'
      : totalCards === 8
        ? 'grid-cols-2 min-[420px]:grid-cols-4 max-w-[290px] min-[420px]:max-w-md sm:max-w-lg'
        : 'grid-cols-3 sm:grid-cols-4 max-w-[340px] sm:max-w-xl';

  return (
    <div className="px-safe pb-safe mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-3 py-2.5 sm:gap-5 sm:py-5">
      {gameMode === 'vs' ? (
        <div className="flex w-full max-w-lg flex-col gap-2">
          <div className="grid w-full grid-cols-2 gap-2.5 sm:gap-3">
            <div
              className={`clay-card flex items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2 font-display transition sm:px-4 sm:py-2.5 ${
                turn === 'kakak'
                  ? 'border-sky-400 bg-sky-100 text-sky-950 ring-2 ring-sky-300/60'
                  : 'border-white bg-white/85 text-slate-500'
              }`}
            >
              <div className="min-w-0 leading-tight">
                <p className="truncate text-xs font-bold sm:text-base">
                  🚀 Kakak
                </p>
                <p className="text-[10px] font-extrabold text-sky-700 sm:text-xs">
                  {turn === 'kakak' ? 'Giliran main' : 'Menunggu'}
                </p>
              </div>
              <span className="shrink-0 text-lg font-bold sm:text-2xl">
                {kakakScore}
              </span>
            </div>
            <div
              className={`clay-card flex items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2 font-display transition sm:px-4 sm:py-2.5 ${
                turn === 'tamu'
                  ? 'border-orange-400 bg-orange-100 text-orange-950 ring-2 ring-orange-300/60'
                  : 'border-white bg-white/85 text-slate-500'
              }`}
            >
              <div className="min-w-0 leading-tight">
                <p className="truncate text-xs font-bold sm:text-base">
                  🤝 Tamu
                </p>
                <p className="text-[10px] font-extrabold text-orange-700 sm:text-xs">
                  {turn === 'tamu' ? 'Giliran main' : 'Menunggu'}
                </p>
              </div>
              <span className="shrink-0 text-lg font-bold sm:text-2xl">
                {tamuScore}
              </span>
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleBackToSetup}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-violet-200 bg-white/95 px-3.5 py-1 font-display text-xs font-bold text-violet-900 shadow-2xs transition hover:bg-violet-50"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-violet-600" />
              Ganti Grid / Mode
            </button>
          </div>
        </div>
      ) : (
        <div className="clay-card flex w-full max-w-lg items-center justify-between gap-2 rounded-2xl border-2 border-violet-100 bg-white/95 px-3.5 py-2 font-display text-xs font-bold text-violet-950 sm:rounded-3xl sm:px-5 sm:py-3 sm:text-sm">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-violet-500" />
            {matchedPairIds.length}/{deck.length / 2} · {moves} lhk
          </span>
          <button
            type="button"
            onClick={handleBackToSetup}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-violet-200 bg-violet-50 px-3 py-1 font-display text-xs font-bold text-violet-900 transition hover:bg-violet-100"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-violet-600" />
            Ganti Grid
          </button>
        </div>
      )}

      <div className={`grid w-full gap-2 sm:gap-3.5 ${gridCols}`}>
        {deck.map((card) => {
          const isMatched = matchedPairIds.includes(card.pairId);
          const isFlipped = isMatched || flippedIds.includes(card.uid);

          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardClick(card)}
              className="perspective-1200 relative block aspect-square w-full min-w-0 cursor-pointer p-0 focus:outline-none"
            >
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                className="preserve-3d relative h-full w-full"
              >
                {/* Face down */}
                <div
                  style={{ transform: 'translateZ(1px)' }}
                  className="backface-hidden clay-card absolute inset-0 flex items-center justify-center rounded-2xl border-2 border-white border-b-[4px] border-b-violet-400 bg-gradient-to-br from-violet-200 via-purple-200 to-pink-200 text-3xl font-bold text-white shadow-xs sm:rounded-3xl sm:border-b-[6px] sm:text-4xl"
                >
                  ⭐
                </div>

                {/* Face up */}
                <div
                  className={`backface-hidden rotate-y-180 clay-card absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-b-[4px] p-1.5 text-center sm:rounded-3xl sm:border-b-[6px] sm:p-2 ${
                    isMatched
                      ? 'border-emerald-300 border-b-emerald-500 bg-emerald-50'
                      : 'border-white border-b-sky-300 bg-white'
                  }`}
                >
                  {card.kind === 'emoji' ? (
                    <>
                      <span className="text-3xl leading-none sm:text-5xl">
                        {card.display}
                      </span>
                      {card.sublabel ? (
                        <span className="mt-1 w-full truncate px-1 text-[10px] leading-tight font-extrabold text-slate-600 sm:text-xs">
                          {card.sublabel}
                        </span>
                      ) : null}
                    </>
                  ) : (
                    <span
                      className={`font-display leading-tight font-bold whitespace-nowrap ${
                        card.kind === 'equation'
                          ? 'text-base text-indigo-900 min-[390px]:text-lg sm:text-2xl md:text-3xl'
                          : 'text-2xl text-pink-600 sm:text-4xl md:text-5xl'
                      }`}
                    >
                      {card.display}
                    </span>
                  )}
                </div>
              </motion.div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
