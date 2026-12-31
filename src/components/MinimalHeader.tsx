'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock, Lock, Star, Volume2, VolumeX } from 'lucide-react';
import { formatRemainingTime, formatStars } from '@/lib/storage';
import { playSfx } from '@/utils/sound';
import { useApp } from './AppProvider';
import { StickerDrawer } from './StickerDrawer';

interface MinimalHeaderProps {
  title?: string;
  backHref?: string;
  backLabel?: string;
  showStars?: boolean;
  tone?: 'sky' | 'peach' | 'lavender';
}

export function MinimalHeader({
  title,
  backHref,
  backLabel = 'Kembali',
  showStars = false,
  tone = 'sky',
}: MinimalHeaderProps) {
  const { hydrated, stars, muted, toggleMuted, remainingMs, openParental } =
    useApp();
  const [stickerOpen, setStickerOpen] = useState(false);
  const safeMuted = hydrated ? muted : false;
  const safeStars = hydrated ? stars : 0;

  const accentBg =
    tone === 'peach'
      ? 'bg-orange-100/90 text-orange-900 border-orange-200'
      : tone === 'lavender'
        ? 'bg-violet-100/90 text-violet-900 border-violet-200'
        : 'bg-sky-100/90 text-sky-900 border-sky-200';

  return (
    <>
      <header className="pt-safe px-safe relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-1.5 pb-2 sm:gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {backHref ? (
            <Link
              href={backHref}
              onClick={() => playSfx('pop')}
              className={`font-display inline-flex h-11 shrink-0 items-center gap-1.5 rounded-2xl border-2 border-b-[3px] px-3 text-xs font-semibold shadow-xs transition active:translate-y-0.5 sm:h-12 sm:gap-2 sm:px-4 sm:text-sm ${accentBg}`}
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="hidden min-[420px]:inline">{backLabel}</span>
            </Link>
          ) : null}
          {title ? (
            <span className="font-display truncate text-base font-bold text-[#2d3142] sm:text-xl">
              {title}
            </span>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {hydrated && remainingMs !== null && remainingMs > 0 ? (
            <span
              className="inline-flex items-center gap-1 rounded-2xl border-2 border-emerald-200 bg-white/95 px-2 py-1.5 text-[11px] font-extrabold text-emerald-700 shadow-xs sm:gap-1.5 sm:px-3 sm:py-2 sm:text-xs"
              title="Sisa waktu bermain"
            >
              <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              {formatRemainingTime(remainingMs)}
            </span>
          ) : null}

          {showStars ? (
            <button
              type="button"
              onClick={() => {
                playSfx('chime');
                setStickerOpen(true);
              }}
              aria-label="Lihat detail soal selesai dan koleksi bintang"
              title="Lihat Detail Soal & Bintang"
              className="font-display inline-flex h-11 cursor-pointer items-center gap-1 rounded-2xl border-2 border-amber-300 border-b-[3px] border-b-amber-400 bg-gradient-to-b from-yellow-100 to-amber-200 px-2.5 text-sm font-bold text-amber-950 shadow-xs transition hover:brightness-105 active:translate-y-0.5 sm:h-12 sm:gap-1.5 sm:px-3.5 sm:text-base"
            >
              <Star className="h-4 w-4 fill-amber-400 text-amber-500 sm:h-5 sm:w-5" />
              <span>{formatStars(safeStars)}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={toggleMuted}
            aria-label={safeMuted ? 'Nyalakan suara' : 'Matikan suara'}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl border-2 border-slate-200 border-b-[3px] border-b-slate-300 bg-white text-[#2d3142] shadow-xs transition hover:bg-slate-50 active:translate-y-0.5 sm:h-12 sm:w-12"
          >
            {safeMuted ? (
              <VolumeX className="h-4 w-4 text-rose-500 sm:h-5 sm:w-5" />
            ) : (
              <Volume2 className="h-4 w-4 text-emerald-600 sm:h-5 sm:w-5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => openParental('menu')}
            aria-label="Kunci Orang Tua"
            title="Menu Orang Tua"
            className="font-display inline-flex h-11 cursor-pointer items-center justify-center gap-1 rounded-2xl border-2 border-amber-200 border-b-[3px] border-b-amber-300 bg-amber-50 px-2.5 text-xs font-bold text-amber-900 shadow-xs transition hover:bg-amber-100 active:translate-y-0.5 sm:h-12 sm:gap-1.5 sm:px-3.5 sm:text-sm"
          >
            <Lock className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>Ortu</span>
          </button>
        </div>
      </header>
      {showStars ? (
        <StickerDrawer
          open={stickerOpen}
          onClose={() => setStickerOpen(false)}
          totalStars={safeStars}
          initialTab="history"
        />
      ) : null}
    </>
  );
}
