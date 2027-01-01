'use client';

import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  Info,
  Lock,
  RotateCcw,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { formatStars, roundStars } from '@/lib/storage';
import { STICKER_COLLECTION, getStickerProgress } from '@/lib/stickers';
import type { StarActivityEntry, StarActivityKind } from '@/lib/types';
import { playSfx } from '@/utils/sound';
import { useApp } from './AppProvider';

type DrawerTab = 'stickers' | 'history';
type HistoryFilter = 'semua' | 'story' | 'bar-model' | 'sakamoto' | 'games';

interface StickerDrawerProps {
  open: boolean;
  onClose: () => void;
  totalStars: number;
  initialTab?: DrawerTab;
}

const KIND_META: Record<
  StarActivityKind,
  { label: string; badgeClass: string }
> = {
  story: {
    label: 'Flashcard Cerita',
    badgeClass: 'bg-amber-100 text-amber-900',
  },
  'bar-model': {
    label: 'Singapore Math',
    badgeClass: 'bg-indigo-100 text-indigo-900',
  },
  sakamoto: {
    label: 'Sakamoto Math',
    badgeClass: 'bg-teal-100 text-teal-900',
  },
  math: {
    label: 'Space Math',
    badgeClass: 'bg-sky-100 text-sky-900',
  },
  'odd-one-out': {
    label: 'Cari yang Berbeda',
    badgeClass: 'bg-emerald-100 text-emerald-900',
  },
  memory: {
    label: 'Kartu Kembar',
    badgeClass: 'bg-violet-100 text-violet-900',
  },
};

const HISTORY_FILTERS: { id: HistoryFilter; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'story', label: 'Cerita' },
  { id: 'bar-model', label: 'Singapore Math' },
  { id: 'sakamoto', label: 'Sakamoto' },
  { id: 'games', label: 'Game Latihan' },
];

function formatActivityTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '';
  }
}

function matchesFilter(
  entry: StarActivityEntry,
  filter: HistoryFilter
): boolean {
  if (filter === 'semua') return true;
  if (filter === 'games') {
    return (
      entry.kind === 'math' ||
      entry.kind === 'odd-one-out' ||
      entry.kind === 'memory'
    );
  }
  return entry.kind === filter;
}

function StickerDrawerContent({
  onClose,
  totalStars,
  initialTab,
}: {
  onClose: () => void;
  totalStars: number;
  initialTab: DrawerTab;
}) {
  const {
    starHistory,
    completedStoryIds,
    completedBarModelIds,
    completedSakamotoIds,
    openParental,
  } = useApp();
  const [activeTab, setActiveTab] = useState<DrawerTab>(initialTab);
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('semua');

  const progress = getStickerProgress(totalStars);
  const safeCompletedStories = completedStoryIds.length;
  const safeCompletedBarModels = completedBarModelIds.length;
  const safeCompletedSakamoto = completedSakamotoIds.length;
  const hasResettableProgress =
    totalStars > 0 ||
    safeCompletedStories > 0 ||
    safeCompletedBarModels > 0 ||
    safeCompletedSakamoto > 0 ||
    starHistory.length > 0;

  const filteredHistory = useMemo(
    () => starHistory.filter((entry) => matchesFilter(entry, historyFilter)),
    [starHistory, historyFilter]
  );

  const counts = useMemo(() => {
    let story = 0;
    let barModel = 0;
    let sakamoto = 0;
    let games = 0;
    for (const entry of starHistory) {
      if (entry.kind === 'story') story += 1;
      else if (entry.kind === 'bar-model') barModel += 1;
      else if (entry.kind === 'sakamoto') sakamoto += 1;
      else games += 1;
    }
    return { story, barModel, sakamoto, games };
  }, [starHistory]);

  const handleOpenResetGate = () => {
    playSfx('pop');
    onClose();
    openParental('reset');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 30, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className="clay-card pb-safe relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] rounded-b-none border-x-2 border-t-2 border-b-0 border-white bg-[#fffdf7] p-5 sm:rounded-[2.25rem] sm:border-2 sm:p-6"
    >
      <div className="sheet-handle mx-auto mb-3 sm:hidden" aria-hidden="true" />
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup detail bintang"
        className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 sm:h-11 sm:w-11"
      >
        <X className="h-5 w-5" />
      </button>

      {/* Header */}
      <div className="mb-4 pr-12">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 font-display text-xs font-bold text-amber-800">
          <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
          {formatStars(totalStars)} Bintang · {progress.unlocked}/{progress.total} Stiker
        </div>
        <h2 className="font-display mt-2 text-2xl font-bold text-[#2d3142] sm:text-3xl">
          {activeTab === 'history'
            ? 'Detail Soal & Bahasan'
            : 'Laci Koleksi Stiker'}
        </h2>
        <p className="text-sm font-semibold text-[#5c637a]">
          {activeTab === 'history'
            ? 'Daftar soal dan permainan yang sudah diselesaikan untuk meraih bintang.'
            : progress.next
              ? `Kumpulkan ${formatStars(roundStars(progress.next.requiredStars - totalStars))} bintang lagi untuk membuka "${progress.next.name}"!`
              : 'Luar biasa! Semua stiker sudah berhasil kamu kumpulkan! 🎉'}
        </p>
      </div>

      {/* Tab switcher */}
      <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5">
        <button
          type="button"
          onClick={() => {
            playSfx('pop');
            setActiveTab('history');
          }}
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 font-display text-xs font-bold transition sm:text-sm ${
            activeTab === 'history'
              ? 'bg-white text-indigo-950 shadow-sm'
              : 'text-slate-600 hover:text-[#2d3142]'
          }`}
        >
          <ClipboardList className="h-4 w-4 text-indigo-500" />
          Soal &amp; Bahasan ({starHistory.length})
        </button>

        <button
          type="button"
          onClick={() => {
            playSfx('pop');
            setActiveTab('stickers');
          }}
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 font-display text-xs font-bold transition sm:text-sm ${
            activeTab === 'stickers'
              ? 'bg-white text-amber-950 shadow-sm'
              : 'text-slate-600 hover:text-[#2d3142]'
          }`}
        >
          <Award className="h-4 w-4 text-amber-500" />
          Koleksi Stiker ({progress.unlocked}/{progress.total})
        </button>
      </div>

      {activeTab === 'history' ? (
        <div className="space-y-4">
          {starHistory.length > 0 ? (
            <>
              {/* Filter chips + counts (1-row swipeable on HP) */}
              <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap">
                {HISTORY_FILTERS.map((item) => {
                  const active = historyFilter === item.id;
                  const count =
                    item.id === 'semua'
                      ? starHistory.length
                      : item.id === 'story'
                        ? counts.story
                        : item.id === 'bar-model'
                          ? counts.barModel
                          : item.id === 'sakamoto'
                            ? counts.sakamoto
                            : counts.games;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        playSfx('pop');
                        setHistoryFilter(item.id);
                      }}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border-2 px-3 py-1 font-display text-xs font-bold transition ${
                        active
                          ? 'border-indigo-300 bg-indigo-100 text-indigo-950'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="rounded-full bg-white/80 px-1.5 text-[10px] font-extrabold">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {filteredHistory.length > 0 ? (
                <div className="max-h-[320px] space-y-2.5 overflow-y-auto pr-1">
                  {filteredHistory.map((entry) => {
                    const meta = KIND_META[entry.kind];
                    const timeLabel = formatActivityTime(entry.completedAt);
                    return (
                      <div
                        key={entry.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border-2 border-slate-100 bg-white p-3.5 shadow-xs"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-50 text-2xl shadow-inner">
                            {entry.emoji}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                            <p className="font-display text-sm leading-snug font-bold text-[#2d3142] sm:text-base">
                              {entry.title}
                            </p>
                            <p className="text-xs font-semibold text-[#5c637a]">
                              Bahasan: {entry.topic}
                            </p>
                            {timeLabel ? (
                              <p className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400">
                                <Clock className="h-3 w-3" />
                                {timeLabel}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 font-display text-xs font-bold text-amber-950">
                          +{formatStars(entry.stars)}
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm font-bold text-slate-500">
                  Belum ada riwayat pada kategori ini.
                </div>
              )}
            </>
          ) : totalStars > 0 ||
            safeCompletedStories > 0 ||
            safeCompletedBarModels > 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-amber-200 bg-amber-50/70 px-5 py-7 text-center">
              <CheckCircle2 className="h-8 w-8 text-amber-500" />
              <p className="font-display text-base font-bold text-amber-950">
                Bintang sebelumnya sudah tersimpan ({formatStars(totalStars)} ⭐)
              </p>
              <p className="max-w-md text-xs font-semibold text-amber-900/80 sm:text-sm">
                Catatan detail otomatis mulai direkam dari sekarang. Setiap
                cerita, soal Bar Model, atau game baru yang diselesaikan akan
                muncul lengkap beserta bahasannya di sini!
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-indigo-200 bg-indigo-50/60 px-5 py-8 text-center">
              <Sparkles className="h-8 w-8 text-indigo-500" />
              <p className="font-display text-base font-bold text-indigo-950">
                Belum ada soal atau game yang selesai
              </p>
              <p className="max-w-sm text-xs font-semibold text-indigo-900/75 sm:text-sm">
                Yuk mulai bermain di Ruang Kakak! Semua soal dan bahasan yang
                sudah tuntas akan tampil di sini.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div>
          {/* Progress bar */}
          <div className="mb-4 h-4 w-full overflow-hidden rounded-full bg-amber-100 p-0.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress.progressPercent}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {STICKER_COLLECTION.map((sticker) => {
              const unlocked = totalStars >= sticker.requiredStars;
              return (
                <motion.div
                  key={sticker.id}
                  whileHover={unlocked ? { y: -4, scale: 1.03 } : undefined}
                  className={`flex flex-col items-center justify-between gap-2 rounded-3xl border-2 p-4 text-center transition ${
                    unlocked
                      ? `bg-gradient-to-br ${sticker.colorClass} shadow-sm`
                      : 'border-dashed border-slate-200 bg-slate-50 opacity-75'
                  }`}
                >
                  <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-white/80 text-4xl shadow-inner">
                    <span className={unlocked ? '' : 'grayscale opacity-35'}>
                      {sticker.emoji}
                    </span>
                    {!unlocked ? (
                      <span className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-slate-500">
                        <Lock className="h-3.5 w-3.5" />
                      </span>
                    ) : null}
                  </div>
                  <div>
                    <p className="font-display text-sm leading-tight font-bold text-[#2d3142]">
                      {sticker.name}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-extrabold text-amber-800">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                      {sticker.requiredStars}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border-2 border-sky-100 bg-sky-50/85 p-3.5 text-xs font-bold text-sky-950 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
        <p>
          Info Bintang: Cerita (+1 ⭐), Singapore Math (+2 ⭐), &amp; Sakamoto
          Math (+2 ⭐) memberi bintang 1× untuk tiap soal baru. Cari yang Berbeda
          (+0.1 ⭐ / soal) &amp; Kartu Kembar (+0.1 ⭐ / papan) terkumpul menjadi
          1 ⭐ setiap 10× selesai. Space Math memberi +1 ⭐ per ronde.
        </p>
      </div>

      <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t-2 border-dashed border-slate-200 pt-4 sm:flex-row">
        <span className="rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-extrabold text-slate-600">
          {safeCompletedStories > 0 ||
          safeCompletedBarModels > 0 ||
          safeCompletedSakamoto > 0 ||
          starHistory.length > 0
            ? `${safeCompletedStories} cerita · ${safeCompletedBarModels} Bar Model · ${safeCompletedSakamoto} Sakamoto selesai`
            : 'Belum ada progres soal selesai'}
        </span>

        <button
          type="button"
          disabled={!hasResettableProgress}
          onClick={handleOpenResetGate}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-rose-200 bg-rose-50 px-4 py-2.5 font-display text-sm font-bold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Bintang &amp; Progres (Orang Tua)
          <Lock className="h-3.5 w-3.5 opacity-80" />
        </button>
      </div>
    </motion.div>
  );
}

export function StickerDrawer({
  open,
  onClose,
  totalStars,
  initialTab = 'stickers',
}: StickerDrawerProps) {
  const { hydrated } = useApp();

  if (!hydrated || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#1e2438]/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Detail Bintang dan Koleksi Stiker"
        >
          <StickerDrawerContent
            onClose={onClose}
            totalStars={totalStars}
            initialTab={initialTab}
          />
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
