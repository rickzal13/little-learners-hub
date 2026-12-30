'use client';

import { useEffect, useState } from 'react';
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
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-4 px-4 py-5 sm:px-6">
      {/* Story selector header */}
      <div className="flex w-full items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            playSfx('pop');
            resetCardState((safeIndex - 1 + stories.length) % stories.length);
          }}
          aria-label="Cerita sebelumnya"
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 border-white bg-white/95 text-amber-800 shadow-sm hover:bg-amber-50"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-amber-200 bg-white/95 px-4 py-1.5 font-display text-sm font-bold text-amber-900 shadow-sm">
            <BookOpen className="h-4 w-4 text-amber-500" />
            Cerita {safeIndex + 1} dari {stories.length}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-emerald-200 bg-emerald-50 px-3.5 py-1.5 font-display text-xs font-bold text-emerald-900 shadow-sm sm:text-sm">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Selesai: {completedCount}/{stories.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            playSfx('pop');
            resetCardState((safeIndex + 1) % stories.length);
          }}
          aria-label="Cerita berikutnya"
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 border-white bg-white/95 text-amber-800 shadow-sm hover:bg-amber-50"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Clickable story status pills */}
      <div className="flex w-full flex-wrap items-center justify-center gap-2">
        {stories.map((story, idx) => {
          const isDone = safeCompletedIds.includes(story.id);
          const isActive = idx === safeIndex;
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => {
                playSfx('pop');
                resetCardState(idx);
              }}
              aria-label={`Cerita ${idx + 1} (${isDone ? 'Sudah selesai' : 'Belum dijawab'})`}
              title={`${story.title} — ${isDone ? 'Sudah selesai' : 'Belum dijawab'}`}
              className={`inline-flex h-9 min-w-[2.5rem] cursor-pointer items-center justify-center gap-1 rounded-full border-2 px-3 font-display text-xs font-bold transition ${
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
          <div className="backface-hidden clay-card col-start-1 row-start-1 flex min-h-[440px] flex-col justify-between gap-5 rounded-[2.5rem] border-4 border-white border-b-[12px] border-b-amber-400 bg-gradient-to-br from-amber-50 via-white to-yellow-100 p-6 sm:min-h-[470px] sm:p-9">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold text-amber-800">
                  {currentStory.focus}
                </span>
                {isCurrentCompleted ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Sudah Selesai · ⭐ Diklaim
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-extrabold text-sky-900">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                    Belum Dijawab · +1 ⭐
                  </span>
                )}
              </div>

              <div className="flex h-28 w-full max-w-xs items-center justify-center rounded-[2rem] bg-white/90 text-5xl tracking-widest shadow-inner sm:text-6xl">
                {currentStory.illustration}
              </div>

              <h1 className="font-display text-2xl font-bold text-amber-950 sm:text-3xl">
                {currentStory.title}
              </h1>

              <p className="max-w-lg text-left text-lg leading-relaxed font-semibold text-[#2d3142] sm:text-center sm:text-xl">
                {currentStory.story}
              </p>
            </div>

            <TactileButton
              variant="peach"
              sound="flip"
              onClick={() => setFlipped(true)}
              className="w-full py-4 text-base sm:text-lg"
            >
              Sudah Selesai Baca
              <ArrowRight className="h-5 w-5" />
              Lihat Pertanyaan
            </TactileButton>
          </div>

          {/* BACK: 3 Comprehension Questions */}
          <div className="backface-hidden rotate-y-180 clay-card col-start-1 row-start-1 flex min-h-[440px] flex-col justify-between gap-4 rounded-[2.5rem] border-4 border-white border-b-[12px] border-b-sky-400 bg-gradient-to-br from-sky-50 via-white to-emerald-50 p-6 sm:min-h-[470px] sm:p-8">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-sky-950 sm:text-2xl">
                  Ayo Jawab!
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('flip');
                    setFlipped(false);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-white px-3.5 py-2 font-display text-xs font-bold text-sky-700 shadow-sm hover:bg-sky-100 sm:text-sm"
                >
                  <RotateCcw className="h-4 w-4" />
                  Balik ke Cerita
                </button>
              </div>

              <div className="space-y-3">
                {currentStory.questions.map((q, idx) => {
                  const revealed = revealedIds.includes(q.id);
                  return (
                    <div
                      key={q.id}
                      className={`rounded-2xl border-2 bg-white p-3.5 shadow-sm transition ${
                        revealed ? 'border-emerald-200' : 'border-sky-100'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-base leading-snug font-semibold text-[#2d3142]">
                          <span className="mr-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-200 text-xs font-bold text-sky-950">
                            {idx + 1}
                          </span>
                          {q.question}
                        </p>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                            revealed
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {revealed ? (
                            <>
                              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                              Sudah dicek
                            </>
                          ) : (
                            'Belum dicek'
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
