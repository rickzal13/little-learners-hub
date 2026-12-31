'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Blocks,
  BookOpen,
  Calculator,
  Grid3x3,
  Rocket,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { MascotCompanion } from '@/components/MascotCompanion';
import { MinimalHeader } from '@/components/MinimalHeader';
import { StickerDrawer } from '@/components/StickerDrawer';
import { StorybookDecorations } from '@/components/StorybookDecorations';
import { KAKAK_GUIDE_TIPS } from '@/data/mascotGuide';
import { formatStars, roundStars } from '@/lib/storage';
import { getStickerProgress } from '@/lib/stickers';
import { playSfx } from '@/utils/sound';

const KAKAK_GAMES = [
  {
    href: '/kakak/math',
    title: 'Space Math',
    subtitle: 'Tantangan tambah & kurang seru di luar angkasa',
    emoji: '🚀',
    badge: '+1 ⭐ / ronde',
    levelNote: 'Level 1–10 & 1–20',
    icon: Calculator,
    cardClass:
      'from-sky-100 via-blue-50 to-indigo-100 border-b-sky-400 text-sky-950',
    iconClass: 'text-sky-600 bg-sky-100',
  },
  {
    href: '/kakak/odd-one-out',
    title: 'Cari yang Berbeda',
    subtitle: 'Latih fokus matamu mencari gambar yang unik',
    emoji: '🔍',
    badge: '+0.1 ⭐ / soal',
    levelNote: 'Grid 3×3 & 4×4',
    icon: Search,
    cardClass:
      'from-emerald-100 via-mint-50 to-teal-100 border-b-emerald-400 text-emerald-950',
    iconClass: 'text-emerald-600 bg-emerald-100',
  },
  {
    href: '/kakak/memory',
    title: 'Kartu Kembar',
    subtitle: 'Cocokkan gambar atau soal berhitung yang pas',
    emoji: '🃏',
    badge: '+0.1 ⭐ / papan',
    levelNote: 'Mode Gambar & Cerdas',
    icon: Grid3x3,
    cardClass:
      'from-violet-100 via-purple-50 to-pink-100 border-b-violet-400 text-violet-950',
    iconClass: 'text-violet-600 bg-violet-100',
  },
  {
    href: '/kakak/story',
    title: 'Flashcard Cerita',
    subtitle: 'Baca cerita pendek lalu balik kartu untuk jawab kuis',
    emoji: '📖',
    badge: '+1 ⭐ / cerita baru',
    levelNote: 'Kartu 3D Interaktif',
    icon: BookOpen,
    cardClass:
      'from-amber-100 via-yellow-50 to-orange-100 border-b-amber-400 text-amber-950',
    iconClass: 'text-amber-600 bg-amber-100',
  },
  {
    href: '/bar-model',
    title: 'Singapore Math',
    subtitle: 'Pahami soal cerita langkah demi langkah dengan Bar Model',
    emoji: '🧱',
    badge: '+2 ⭐ / soal baru',
    levelNote: 'Bar Model & Panduan Ortu',
    icon: Blocks,
    cardClass:
      'from-indigo-100 via-violet-50 to-sky-100 border-b-indigo-400 text-indigo-950',
    iconClass: 'text-indigo-600 bg-indigo-100',
    featured: true,
  },
];

export default function KakakDashboardPage() {
  const { hydrated, stars } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const safeStars = hydrated ? stars : 0;
  const progress = getStickerProgress(safeStars);

  return (
    <main className="storybook-bg dot-pattern relative flex min-h-dvh flex-col overflow-x-hidden">
      <StorybookDecorations />
      <MinimalHeader title="Ruang Kakak" showStars tone="sky" />

      <section className="px-safe relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 py-3 sm:gap-6 sm:px-6 sm:py-6">
        {/* Hero strip: Stars + Sticker Drawer trigger */}
        <div className="clay-card flex flex-col gap-3 rounded-[1.75rem] border-2 border-sky-100 bg-gradient-to-r from-sky-50/90 via-white to-amber-50/85 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:rounded-[2rem] sm:p-5">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-300 to-emerald-300 text-white shadow-xs sm:h-14 sm:w-14 sm:rounded-3xl">
              <Rocket className="h-6 w-6 sm:h-8 sm:w-8" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg leading-tight font-bold text-[#2d3142] sm:text-2xl">
                Hai Kakak! Pilih Misi Hari Ini
              </h1>
              <p className="text-xs font-bold text-[#5c637a] sm:text-sm">
                {progress.next
                  ? `${formatStars(roundStars(progress.next.requiredStars - safeStars))} ⭐ lagi untuk membuka ${progress.next.emoji} ${progress.next.name}`
                  : 'Semua stiker hebat sudah terbuka! 🎉'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSfx('chime');
              setDrawerOpen(true);
            }}
            className="clay-button flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 border-b-[4px] border-b-amber-500 bg-gradient-to-b from-yellow-200 to-amber-300 px-4 py-2.5 font-display text-sm font-bold text-amber-950 shadow-xs sm:w-auto sm:shrink-0 sm:rounded-3xl sm:px-5 sm:text-base"
          >
            <Sparkles className="h-4 w-4 text-amber-700 sm:h-5 sm:w-5" />
            Koleksi Stiker ({progress.unlocked}/{progress.total})
          </button>
        </div>

        {/* 5 Game Cards (compact on HP, 2x2 + featured horizontal card on Tablet/Desktop) */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5">
          {KAKAK_GAMES.map((game, idx) => {
            const Icon = game.icon;
            const isFeatured = Boolean(game.featured);
            return (
              <motion.div
                key={game.href}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 280,
                  damping: 22,
                  delay: idx * 0.05,
                }}
                whileHover={{ y: -4, scale: 1.01 }}
                whileTap={{ y: 2, scale: 0.985 }}
                className={isFeatured ? 'sm:col-span-2' : undefined}
              >
                <Link
                  href={game.href}
                  onClick={() => playSfx('pop')}
                  className={`clay-card flex h-full rounded-[1.75rem] border-2 border-white border-b-[6px] bg-gradient-to-br p-4 sm:rounded-[2rem] sm:border-b-[8px] sm:p-6 ${
                    isFeatured
                      ? 'flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6'
                      : 'flex-col justify-between gap-3 sm:gap-4'
                  } ${game.cardClass}`}
                >
                  <div
                    className={`flex items-center gap-3.5 ${
                      isFeatured ? 'sm:gap-5' : 'w-full justify-between sm:flex-col sm:items-start sm:gap-3'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3.5 sm:w-auto">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/95 text-3xl shadow-xs sm:h-16 sm:w-16 sm:rounded-3xl sm:text-4xl">
                        {game.emoji}
                      </div>
                      <div className="min-w-0 sm:hidden">
                        <h2 className="font-display text-lg leading-tight font-bold">
                          {game.title}
                        </h2>
                        <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 font-display text-[11px] font-bold text-amber-800 shadow-2xs">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                          {game.badge}
                        </span>
                      </div>
                    </div>

                    <div className={isFeatured ? 'hidden sm:block' : 'hidden'}>
                      <h2 className="font-display text-2xl font-bold lg:text-3xl">
                        {game.title}
                      </h2>
                      <p className="mt-0.5 text-sm font-bold opacity-80 lg:text-base">
                        {game.subtitle}
                      </p>
                      <span
                        className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${game.iconClass}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {game.levelNote}
                      </span>
                    </div>

                    {!isFeatured ? (
                      <span className="hidden items-center gap-1 self-end rounded-full bg-white/90 px-3 py-1 font-display text-xs font-bold text-amber-800 shadow-2xs sm:inline-flex sm:self-start">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        {game.badge}
                      </span>
                    ) : null}
                  </div>

                  {/* Description & footer */}
                  <div className={isFeatured ? 'flex flex-col gap-2 sm:shrink-0 sm:items-end' : 'flex flex-col gap-2'}>
                    <div className={isFeatured ? 'sm:hidden' : 'hidden sm:block'}>
                      <h2 className={`font-display font-bold ${isFeatured ? 'hidden' : 'text-2xl'}`}>
                        {game.title}
                      </h2>
                      <p className="text-xs font-bold opacity-80 sm:mt-1 sm:text-sm">
                        {game.subtitle}
                      </p>
                    </div>
                    {!isFeatured ? (
                      <p className="text-xs font-bold opacity-80 sm:hidden">
                        {game.subtitle}
                      </p>
                    ) : null}

                    {isFeatured ? (
                      <span className="hidden items-center gap-1 rounded-full bg-white/95 px-3 py-1 font-display text-xs font-bold text-amber-800 shadow-2xs sm:inline-flex">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        {game.badge}
                      </span>
                    ) : null}

                    <div className={`flex items-center justify-between gap-2 pt-0.5 ${isFeatured ? 'sm:justify-end' : ''}`}>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold sm:px-3 sm:text-xs ${game.iconClass} ${
                          isFeatured ? 'sm:hidden' : ''
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {game.levelNote}
                      </span>
                      <span className="inline-flex shrink-0 items-center rounded-full bg-white/90 px-3 py-1 font-display text-xs font-bold shadow-2xs sm:text-sm">
                        Main →
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <div className="pb-safe flex justify-center pt-1">
          <MascotCompanion
            size="sm"
            tips={KAKAK_GUIDE_TIPS}
            message="Ketuk aku untuk tahu info 5 game! 🚀"
          />
        </div>
      </section>

      <StickerDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        totalStars={safeStars}
      />
    </main>
  );
}
