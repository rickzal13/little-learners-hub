'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  Image as ImageIcon,
  Play,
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
            addStars(2, {
              kind: 'memory',
              title: 'Kartu Kembar',
              topic: `${modeLabel} · ${totalCards} Kartu · Solo`,
              emoji: '🃏',
            });
          } else if (nextKakakScore >= nextTamuScore) {
            addStars(2, {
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
              starsEarned: winner === 'tamu' ? 0 : 2,
              scoreLabel: `Semua pasangan ditemukan dalam ${moves} giliran!`,
            }}
            onPlayAgain={() => startGame('vs', mode, totalCards)}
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
            starsEarned: 2,
            scoreLabel: `Selesai dalam ${moves} langkah!`,
          }}
          onPlayAgain={() => startGame('solo', mode, totalCards)}
        />
      </div>
    );
  }

  if (phase === 'setup') {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 px-4 py-6 text-center">
        <div className="clay-card flex w-full flex-col items-center gap-5 rounded-[2.5rem] border-4 border-white bg-gradient-to-br from-violet-100 via-white to-pink-100 p-7 sm:p-9">
          <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-white text-6xl shadow-sm">
            🃏
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-violet-950 sm:text-4xl">
              Kartu Kembar
            </h1>
            <p className="mt-1.5 text-base font-bold text-violet-800/85">
              Temukan semua pasangan kartu — bisa Solo atau bergantian VS!
            </p>
          </div>

          {/* Solo / VS toggle */}
          <div className="grid w-full grid-cols-2 gap-3 rounded-3xl bg-white/80 p-1.5 shadow-inner">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setGameMode('solo');
              }}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 font-display text-base font-bold transition ${
                gameMode === 'solo'
                  ? 'bg-violet-400 text-violet-950 shadow-sm'
                  : 'text-slate-600 hover:bg-violet-50'
              }`}
            >
              <User className="h-5 w-5" />
              Solo
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setGameMode('vs');
              }}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 font-display text-base font-bold transition ${
                gameMode === 'vs'
                  ? 'bg-orange-400 text-orange-950 shadow-sm'
                  : 'text-slate-600 hover:bg-orange-50'
              }`}
            >
              <Swords className="h-5 w-5" />
              VS (Giliran)
            </button>
          </div>

          {/* Mode toggle */}
          <div className="grid w-full grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setMode('gambar');
              }}
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-3xl border-4 p-4 font-display transition ${
                mode === 'gambar'
                  ? 'border-violet-400 bg-violet-200 text-violet-950 shadow-sm'
                  : 'border-white bg-white text-[#2d3142]'
              }`}
            >
              <ImageIcon className="h-6 w-6 text-violet-600" />
              <span className="text-lg font-bold">Mode Gambar</span>
              <span className="text-xs font-semibold opacity-75">
                Pasangan emoji
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setMode('cerdas');
              }}
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-3xl border-4 p-4 font-display transition ${
                mode === 'cerdas'
                  ? 'border-pink-400 bg-pink-200 text-pink-950 shadow-sm'
                  : 'border-white bg-white text-[#2d3142]'
              }`}
            >
              <Brain className="h-6 w-6 text-pink-600" />
              <span className="text-lg font-bold">Mode Cerdas</span>
              <span className="text-xs font-semibold opacity-75">
                4 + 3 ↔ 7
              </span>
            </button>
          </div>

          {/* Card count */}
          <div className="grid w-full grid-cols-3 gap-2.5">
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
                  className={`cursor-pointer rounded-2xl border-2 px-3 py-3 font-display text-base font-bold transition ${
                    active
                      ? 'border-amber-400 bg-amber-200 text-amber-950 shadow-sm'
                      : 'border-white bg-white text-[#2d3142] hover:bg-amber-50'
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
            className="w-full py-4 text-xl"
          >
            <Play className="h-6 w-6 fill-current" />
            {gameMode === 'vs' ? 'Mulai Bergiliran!' : 'Mulai Bermain!'}
          </TactileButton>
        </div>
      </div>
    );
  }

  const gridCols =
    totalCards === 6
      ? 'grid-cols-3 max-w-sm sm:max-w-md'
      : totalCards === 8
        ? 'grid-cols-4 max-w-md sm:max-w-lg'
        : 'grid-cols-3 sm:grid-cols-4 max-w-sm sm:max-w-xl';

  return (
    <div className="px-safe pb-safe mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-3.5 py-3 sm:gap-5 sm:py-5">
      {gameMode === 'vs' ? (
        <div className="grid w-full max-w-lg grid-cols-2 gap-2.5 sm:gap-3">
          <div
            className={`clay-card flex items-center justify-between rounded-2xl border-2 px-3.5 py-2 font-display transition sm:px-4 sm:py-2.5 ${
              turn === 'kakak'
                ? 'scale-[1.02] border-sky-400 bg-sky-100 text-sky-950'
                : 'border-white bg-white/85 text-slate-500'
            }`}
          >
            <span className="truncate text-xs font-bold sm:text-base">
              🚀 Kakak {turn === 'kakak' ? '• Giliran' : ''}
            </span>
            <span className="text-lg font-bold sm:text-xl">{kakakScore}</span>
          </div>
          <div
            className={`clay-card flex items-center justify-between rounded-2xl border-2 px-3.5 py-2 font-display transition sm:px-4 sm:py-2.5 ${
              turn === 'tamu'
                ? 'scale-[1.02] border-orange-400 bg-orange-100 text-orange-950'
                : 'border-white bg-white/85 text-slate-500'
            }`}
          >
            <span className="truncate text-xs font-bold sm:text-base">
              🤝 Tamu {turn === 'tamu' ? '• Giliran' : ''}
            </span>
            <span className="text-lg font-bold sm:text-xl">{tamuScore}</span>
          </div>
        </div>
      ) : (
        <div className="clay-card flex w-full max-w-lg items-center justify-between rounded-2xl border-2 border-violet-100 bg-white/95 px-4 py-2.5 font-display text-xs font-bold text-violet-950 sm:rounded-3xl sm:px-5 sm:py-3 sm:text-base">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-violet-500" />
            Pasangan: {matchedPairIds.length} / {deck.length / 2}
          </span>
          <span className="rounded-full bg-violet-100 px-3 py-0.5 text-violet-800 sm:py-1">
            Langkah: {moves}
          </span>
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
              className="perspective-1200 aspect-square cursor-pointer focus:outline-none"
            >
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                className="preserve-3d relative h-full w-full"
              >
                {/* Face down */}
                <div className="backface-hidden clay-card absolute inset-0 flex items-center justify-center rounded-2xl border-2 border-white border-b-[5px] border-b-violet-400 bg-gradient-to-br from-violet-200 via-purple-200 to-pink-200 text-3xl font-bold text-white shadow-xs sm:rounded-3xl sm:border-b-[6px] sm:text-4xl">
                  ⭐
                </div>

                {/* Face up */}
                <div
                  className={`backface-hidden rotate-y-180 clay-card absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-b-[5px] p-1.5 text-center sm:rounded-3xl sm:border-b-[6px] sm:p-2 ${
                    isMatched
                      ? 'border-emerald-300 border-b-emerald-500 bg-emerald-50'
                      : 'border-white border-b-sky-300 bg-white'
                  }`}
                >
                  {card.kind === 'emoji' ? (
                    <>
                      <span className="text-3xl sm:text-5xl">
                        {card.display}
                      </span>
                      {card.sublabel ? (
                        <span className="mt-0.5 truncate text-[10px] font-extrabold text-slate-600 sm:mt-1 sm:text-xs">
                          {card.sublabel}
                        </span>
                      ) : null}
                    </>
                  ) : (
                    <span
                      className={`font-display leading-tight font-bold ${
                        card.kind === 'equation'
                          ? 'text-lg text-indigo-900 sm:text-2xl md:text-3xl'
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
