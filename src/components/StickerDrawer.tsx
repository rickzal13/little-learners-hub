'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Lock, Sparkles, Star, X } from 'lucide-react';
import { STICKER_COLLECTION, getStickerProgress } from '@/lib/stickers';

interface StickerDrawerProps {
  open: boolean;
  onClose: () => void;
  totalStars: number;
}

export function StickerDrawer({
  open,
  onClose,
  totalStars,
}: StickerDrawerProps) {
  const progress = getStickerProgress(totalStars);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#1e2438]/50 p-3 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Koleksi Stiker Kakak"
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="clay-card relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-[2.25rem] border-4 border-white bg-[#fffdf7] p-6"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup laci stiker"
              className="absolute top-4 right-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-5 pr-12">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 font-display text-xs font-bold text-amber-800">
                <Sparkles className="h-4 w-4 text-amber-500" />
                {progress.unlocked}/{progress.total} Stiker Terbuka
              </div>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#2d3142] sm:text-3xl">
                Laci Koleksi Stiker
              </h2>
              <p className="text-sm font-semibold text-[#5c637a]">
                {progress.next
                  ? `Kumpulkan ${progress.next.requiredStars - totalStars} bintang lagi untuk membuka "${progress.next.name}"!`
                  : 'Luar biasa! Semua stiker sudah berhasil kamu kumpulkan! 🎉'}
              </p>

              {/* Progress bar */}
              <div className="mt-3 h-4 w-full overflow-hidden rounded-full bg-amber-100 p-0.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress.progressPercent}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-400"
                />
              </div>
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
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
