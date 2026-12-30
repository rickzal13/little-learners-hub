'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock, Lock, Star, Volume2, VolumeX } from 'lucide-react';
import { formatRemainingTime } from '@/lib/storage';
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
      <header className="pt-safe relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 pb-2 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        {backHref ? (
          <Link
            href={backHref}
            onClick={() => playSfx('pop')}
            className={`font-display inline-flex h-12 shrink-0 items-center gap-2 rounded-2xl border-2 border-b-4 px-4 text-sm font-semibold shadow-sm transition active:translate-y-0.5 ${accentBg}`}
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">{backLabel}</span>
          </Link>
        ) : null}
        {title ? (
          <span className="font-display truncate text-lg font-bold text-[#2d3142] sm:text-xl">
            {title}
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        {hydrated && remainingMs !== null && remainingMs > 0 ? (
          <span
            className="hidden items-center gap-1.5 rounded-2xl border-2 border-emerald-200 bg-white/90 px-3 py-2 text-xs font-extrabold text-emerald-700 shadow-sm sm:inline-flex"
            title="Sisa waktu bermain"
          >
            <Clock className="h-4 w-4" />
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
            className="font-display inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-amber-300 border-b-4 border-b-amber-400 bg-gradient-to-b from-yellow-100 to-amber-200 px-3.5 text-base font-bold text-amber-950 shadow-sm transition hover:brightness-105 active:translate-y-0.5"
          >
            <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
            <span>{safeStars}</span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={toggleMuted}
          aria-label={safeMuted ? 'Nyalakan suara' : 'Matikan suara'}
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border-2 border-slate-200 border-b-4 border-b-slate-300 bg-white text-[#2d3142] shadow-sm transition hover:bg-slate-50 active:translate-y-0.5"
        >
          {safeMuted ? (
            <VolumeX className="h-5 w-5 text-rose-500" />
          ) : (
            <Volume2 className="h-5 w-5 text-emerald-600" />
          )}
        </button>

        <button
          type="button"
          onClick={() => openParental('menu')}
          aria-label="Kunci Orang Tua"
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border-2 border-amber-200 border-b-4 border-b-amber-300 bg-amber-50 text-amber-800 shadow-sm transition hover:bg-amber-100 active:translate-y-0.5"
        >
          <Lock className="h-5 w-5" />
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
