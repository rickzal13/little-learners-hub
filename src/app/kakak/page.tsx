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
    badge: '+1 ⭐ / ronde',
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
    badge: '+2 ⭐ / ronde',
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

      <section className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-4 sm:px-6 sm:py-6">
        {/* Hero strip: Stars + Sticker Drawer trigger + Mascot */}
        <div className="clay-card flex flex-col gap-4 rounded-[2.25rem] border-4 border-white bg-gradient-to-r from-sky-100 via-white to-amber-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-300 to-emerald-300 text-white shadow-sm">
              <Rocket className="h-9 w-9" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#2d3142] sm:text-3xl">
                Hai Kakak! Pilih Misi Hari Ini
              </h1>
              <p className="text-sm font-bold text-[#5c637a]">
                {progress.next
                  ? `${progress.next.requiredStars - safeStars} bintang lagi untuk membuka stiker ${progress.next.emoji} ${progress.next.name}`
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
            className="clay-button flex cursor-pointer items-center justify-center gap-2.5 rounded-3xl border-2 border-amber-300 border-b-[6px] border-b-amber-500 bg-gradient-to-b from-yellow-200 to-amber-300 px-5 py-3 font-display text-base font-bold text-amber-950 shadow-sm"
          >
            <Sparkles className="h-5 w-5 text-amber-700" />
            Koleksi Stiker ({progress.unlocked}/{progress.total})
          </button>
        </div>

        {/* 5 Game Cards (2x2 + 1 featured full-width card) */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6">
          {KAKAK_GAMES.map((game, idx) => {
            const Icon = game.icon;
            return (
              <motion.div
                key={game.href}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 280,
                  damping: 22,
                  delay: idx * 0.06,
                }}
                whileHover={{ y: -5, scale: 1.015 }}
                whileTap={{ y: 3, scale: 0.98 }}
                className={game.featured ? 'sm:col-span-2' : undefined}
              >
                <Link
                  href={game.href}
                  onClick={() => playSfx('pop')}
                  className={`clay-card flex h-full flex-col justify-between gap-4 rounded-[2.25rem] border-4 border-white border-b-[10px] bg-gradient-to-br p-6 sm:p-7 ${game.cardClass}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/90 text-5xl shadow-sm">
                      {game.emoji}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 font-display text-xs font-bold text-amber-800 shadow-sm">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                      {game.badge}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-2xl font-bold sm:text-3xl">
                      {game.title}
                    </h2>
                    <p className="mt-1 text-sm font-bold opacity-80 sm:text-base">
                      {game.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${game.iconClass}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {game.levelNote}
                    </span>
                    <span className="font-display text-sm font-bold opacity-85">
                      Main →
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <div className="pb-safe flex justify-center pt-1">
          <MascotCompanion
            size="sm"
            message="Kumpulkan Bintang Emas untuk membuka stiker keren!"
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
