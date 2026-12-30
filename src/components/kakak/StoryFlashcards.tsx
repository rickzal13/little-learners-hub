'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Star,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { GameResultCard } from '@/components/GameResultCard';
import { TactileButton } from '@/components/TactileButton';
import { STATIC_STORY_CARDS } from '@/data/storyCards';
import type { StoryCard } from '@/lib/types';
import { playSfx } from '@/utils/sound';

export function StoryFlashcards() {
  const { hydrated, completedStoryIds, claimStoryCompletion } = useApp();
  const [stories, setStories] = useState<StoryCard[]>(STATIC_STORY_CARDS);
  const [storyIndex, setStoryIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [revealedIds, setRevealedIds] = useState<number[]>([]);
  const [completedCard, setCompletedCard] = useState<StoryCard | null>(null);
  const [lastEarnedStars, setLastEarnedStars] = useState<0 | 1>(0);
  const activePillRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/cards/stories')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: StoryCard[] } | null) => {
        if (active && data?.items && data.items.length > 0) {
          setStories(data.items);
        }
      })
      .catch(() => {
        // Keep static fallback stories when offline
      });
    return () => {
      active = false;
    };
  }, []);

  const safeCompletedIds = hydrated ? completedStoryIds : [];
  const safeIndex = stories.length > 0 ? storyIndex % stories.length : 0;

  useEffect(() => {
    activePillRef.current?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [safeIndex, stories.length]);
  const currentStory = stories[safeIndex] ?? STATIC_STORY_CARDS[0];
  const completedCount = stories.filter((s) =>
    safeCompletedIds.includes(s.id)
  ).length;
  const isCurrentCompleted = safeCompletedIds.includes(currentStory.id);
  const allRevealed =
    currentStory.questions.length > 0 &&
    revealedIds.length >= currentStory.questions.length;

  const resetCardState = (nextIndex: number) => {
    setStoryIndex(nextIndex);
    setFlipped(false);
    setRevealedIds([]);
    setCompletedCard(null);
    setLastEarnedStars(0);
  };

  const handleToggleAnswer = (qId: number) => {
    playSfx('pop');
    setRevealedIds((prev) =>
      prev.includes(qId) ? prev : [...prev, qId]
    );
  };

  const handleClaimReward = () => {
    const awarded = claimStoryCompletion(currentStory.id, 1, {
      title: currentStory.title,
      topic: currentStory.focus,
      emoji: currentStory.illustration,
    });
    setLastEarnedStars(awarded ? 1 : 0);
    playSfx('chime');
    setCompletedCard(currentStory);
  };

  const handleReplayComplete = () => {
    setLastEarnedStars(0);
    playSfx('chime');
    setCompletedCard(currentStory);
  };

  const handleNextAfterComplete = () => {
    const nextUnanswered = stories.findIndex(
      (s, idx) => idx !== safeIndex && !safeCompletedIds.includes(s.id)
    );
    const nextIndex =
      nextUnanswered >= 0 ? nextUnanswered : (safeIndex + 1) % stories.length;
    resetCardState(nextIndex);
  };

  if (completedCard) {
    return (
      <div className="flex flex-1 items-center justify-center px-4 py-6">
        <GameResultCard
          result={{
            gameTitle: `Cerita: ${completedCard.title}`,
            mode: 'solo',
            starsEarned: lastEarnedStars,
            scoreLabel:
              lastEarnedStars > 0
                ? 'Semua pertanyaan cerita sudah berhasil kamu pahami!'
                : 'Latihan ulang selesai! Bintang cerita ini sudah diklaim sebelumnya (1× per cerita).',
          }}
          onPlayAgain={handleNextAfterComplete}
          playAgainLabel="Cerita Berikutnya"
        />
      </div>
    );
  }

  return (
    <div className="px-safe pb-safe mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-3 py-3 sm:gap-4 sm:py-5">
      {/* Story selector header */}
      <div className="flex w-full items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            playSfx('pop');
            resetCardState((safeIndex - 1 + stories.length) % stories.length);
          }}
          aria-label="Cerita sebelumnya"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 border-white bg-white/95 text-amber-800 shadow-xs hover:bg-amber-50 sm:h-11 sm:w-11"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-amber-200 bg-white/95 px-3 py-1 font-display text-xs font-bold text-amber-900 shadow-xs sm:px-4 sm:py-1.5 sm:text-sm">
            <BookOpen className="h-3.5 w-3.5 text-amber-500 sm:h-4 sm:w-4" />
            Cerita {safeIndex + 1} / {stories.length}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border-2 border-emerald-200 bg-emerald-50 px-3 py-1 font-display text-xs font-bold text-emerald-900 shadow-xs sm:px-3.5 sm:py-1.5 sm:text-sm">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 sm:h-4 sm:w-4" />
            {completedCount}/{stories.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            playSfx('pop');
            resetCardState((safeIndex + 1) % stories.length);
          }}
          aria-label="Cerita berikutnya"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 border-white bg-white/95 text-amber-800 shadow-xs hover:bg-amber-50 sm:h-11 sm:w-11"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* 1-row swipeable story status pills */}
      <div className="no-scrollbar flex w-full snap-x flex-nowrap items-center gap-1.5 overflow-x-auto px-1 py-1 sm:gap-2">
        {stories.map((story, idx) => {
          const isDone = safeCompletedIds.includes(story.id);
          const isActive = idx === safeIndex;
          return (
            <button
              key={story.id}
              ref={isActive ? activePillRef : null}
              type="button"
              onClick={() => {
                playSfx('pop');
                resetCardState(idx);
              }}
              aria-label={`Cerita ${idx + 1} (${isDone ? 'Sudah selesai' : 'Belum dijawab'})`}
              title={`${story.title} — ${isDone ? 'Sudah selesai' : 'Belum dijawab'}`}
              className={`inline-flex h-9 min-w-[2.5rem] shrink-0 snap-center cursor-pointer items-center justify-center gap-1 rounded-full border-2 px-3 font-display text-xs font-bold transition ${
                isDone
                  ? 'border-emerald-300 bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
                  : 'border-amber-200 bg-white/95 text-amber-900 hover:bg-amber-50'
              } ${isActive ? 'ring-2 ring-amber-400 ring-offset-1' : ''}`}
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

      {/* 3D Flip Card */}
      <div className="perspective-1200 w-full">
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 180, damping: 20 }}
          className="preserve-3d grid w-full"
        >
          {/* FRONT: Story */}
          <div className="backface-hidden clay-card col-start-1 row-start-1 flex min-h-[370px] flex-col justify-between gap-4 rounded-[2rem] border-2 border-amber-200/80 border-b-[8px] border-b-amber-400 bg-gradient-to-br from-amber-50/75 via-white to-yellow-50/80 p-5 sm:min-h-[450px] sm:gap-5 sm:rounded-[2.25rem] sm:p-8">
            <div className="flex flex-col items-center gap-3 text-center sm:gap-4">
              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-800 sm:px-3.5 sm:text-xs">
                  {currentStory.focus}
                </span>
                {isCurrentCompleted ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-100 px-2.5 py-1 text-[11px] font-extrabold text-emerald-900 sm:px-3 sm:text-xs">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Sudah Selesai · ⭐ Diklaim
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-extrabold text-sky-900 sm:px-3 sm:text-xs">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                    Belum Dijawab · +1 ⭐
                  </span>
                )}
              </div>

              <div className="flex h-24 w-full max-w-[15rem] items-center justify-center rounded-[1.75rem] bg-white/95 text-5xl tracking-widest shadow-inner sm:h-28 sm:max-w-xs sm:rounded-[2rem] sm:text-6xl">
                {currentStory.illustration}
              </div>

              <h1 className="font-display text-2xl font-bold text-amber-950 sm:text-3xl">
                {currentStory.title}
              </h1>

              <p className="max-w-lg text-left text-base leading-relaxed font-semibold text-[#2d3142] sm:text-center sm:text-xl">
                {currentStory.story}
              </p>
            </div>

            <TactileButton
              variant="peach"
              sound="flip"
              onClick={() => setFlipped(true)}
              className="w-full py-3.5 text-sm sm:py-4 sm:text-lg"
            >
              Sudah Selesai Baca
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
              Lihat Pertanyaan
            </TactileButton>
          </div>

          {/* BACK: 3 Comprehension Questions */}
          <div className="backface-hidden rotate-y-180 clay-card col-start-1 row-start-1 flex min-h-[370px] flex-col justify-between gap-3.5 rounded-[2rem] border-2 border-sky-200/80 border-b-[8px] border-b-sky-400 bg-gradient-to-br from-sky-50/75 via-white to-emerald-50/70 p-4 sm:min-h-[450px] sm:gap-4 sm:rounded-[2.25rem] sm:p-7">
            <div className="space-y-2.5 sm:space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-sky-950 sm:text-2xl">
                  Ayo Jawab!
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('flip');
                    setFlipped(false);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-sky-100 bg-white px-3 py-1.5 font-display text-xs font-bold text-sky-700 shadow-2xs hover:bg-sky-100 sm:px-3.5 sm:py-2 sm:text-sm"
                >
                  <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  Balik ke Cerita
                </button>
              </div>

              <div className="space-y-2.5 sm:space-y-3">
                {currentStory.questions.map((q, idx) => {
                  const revealed = revealedIds.includes(q.id);
                  return (
                    <div
                      key={q.id}
                      className={`rounded-2xl border-2 bg-white p-3 shadow-2xs transition sm:p-3.5 ${
                        revealed ? 'border-emerald-200' : 'border-sky-100'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-sm leading-snug font-semibold text-[#2d3142] sm:text-base">
                          <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-sky-200 text-[11px] font-bold text-sky-950 sm:h-6 sm:w-6 sm:text-xs">
                            {idx + 1}
                          </span>
                          {q.question}
                        </p>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold sm:text-[11px] ${
                            revealed
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {revealed ? (
                            <>
                              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                              Dicek
                            </>
                          ) : (
                            'Belum'
                          )}
                        </span>
                      </div>

                      {!revealed ? (
                        <button
                          type="button"
                          onClick={() => handleToggleAnswer(q.id)}
                          className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-100 px-3.5 py-1.5 font-display text-xs font-bold text-amber-900 transition hover:bg-amber-200"
                        >
                          <ChevronDown className="h-4 w-4" />
                          Cek Jawaban
                        </button>
                      ) : (
                        <AnimatePresence>
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-2 flex items-start gap-2 rounded-xl bg-emerald-50 p-2.5 text-sm font-bold text-emerald-900"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                            <span>{q.answer}</span>
                          </motion.div>
                        </AnimatePresence>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {allRevealed ? (
              isCurrentCompleted ? (
                <div className="space-y-2 text-center">
                  <p className="text-xs font-bold text-emerald-800">
                    Bintang cerita ini sudah diklaim sebelumnya (1× per cerita).
                  </p>
                  <TactileButton
                    variant="sky"
                    sound="none"
                    onClick={handleReplayComplete}
                    className="w-full py-3.5 text-base sm:text-lg"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    Selesai Latihan Ulang
                  </TactileButton>
                </div>
              ) : (
                <TactileButton
                  variant="mint"
                  sound="none"
                  onClick={handleClaimReward}
                  className="w-full py-4 text-lg"
                >
                  <Star className="h-5 w-5 fill-amber-400 text-amber-600" />
                  Selesai! (+1 Bintang)
                </TactileButton>
              )
            ) : (
              <p className="text-center font-display text-sm font-semibold text-sky-700">
                Jawab lisan dulu, lalu buka semua jawaban ({revealedIds.length}/
                {currentStory.questions.length}) untuk klaim ⭐
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
