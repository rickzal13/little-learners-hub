'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Baby, Layers, Music, Sparkles } from 'lucide-react';
import { MascotCompanion } from '@/components/MascotCompanion';
import { MinimalHeader } from '@/components/MinimalHeader';
import { StorybookDecorations } from '@/components/StorybookDecorations';
import { playSfx } from '@/utils/sound';

export default function AdikDashboardPage() {
  return (
    <main className="storybook-bg dot-pattern relative flex min-h-dvh flex-col overflow-x-hidden">
      <StorybookDecorations />
      <MinimalHeader title="Ruang Adik" tone="peach" />

      <section className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-7 px-4 py-6 sm:px-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-orange-200 bg-white/90 px-4 py-1.5 font-display text-sm font-bold text-orange-700 shadow-sm">
            <Baby className="h-4 w-4 text-orange-500" />
            Toddler · Sentuh &amp; Bunyi
          </span>
          <h1 className="font-display text-3xl font-bold text-orange-950 sm:text-5xl">
            Halo Adik! Mau main apa?
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Card 1: Smart Flashcard */}
          <motion.div
            whileHover={{ y: -6, scale: 1.015 }}
            whileTap={{ y: 4, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          >
            <Link
              href="/adik/flashcards"
              onClick={() => playSfx('pop')}
              className="clay-card flex min-h-[260px] flex-col items-center justify-between gap-4 rounded-[2.5rem] border-4 border-white border-b-[12px] border-b-amber-400 bg-gradient-to-br from-yellow-100 via-amber-50 to-orange-100 p-8 text-center"
            >
              <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] bg-white/90 text-7xl shadow-sm">
                🐱
              </div>
              <div>
                <h2 className="font-display text-3xl font-bold text-amber-950">
                  Kartu Hewan &amp; Benda
                </h2>
                <p className="mt-1.5 inline-flex items-center gap-2 text-base font-bold text-amber-800">
                  <Layers className="h-5 w-5 text-orange-500" />
                  Sentuh kartu untuk mendengar suara
                </p>
              </div>
            </Link>
          </motion.div>

          {/* Card 2: Bubble Pop */}
          <motion.div
            whileHover={{ y: -6, scale: 1.015 }}
            whileTap={{ y: 4, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          >
            <Link
              href="/adik/bubbles"
              onClick={() => playSfx('boing')}
              className="clay-card flex min-h-[260px] flex-col items-center justify-between gap-4 rounded-[2.5rem] border-4 border-white border-b-[12px] border-b-pink-400 bg-gradient-to-br from-pink-100 via-purple-50 to-sky-100 p-8 text-center"
            >
              <div className="relative flex h-28 w-28 items-center justify-center rounded-[2rem] bg-white/90 text-7xl shadow-sm">
                🫧
                <Sparkles className="absolute -top-2 -right-2 h-8 w-8 text-pink-400" />
              </div>
              <div>
                <h2 className="font-display text-3xl font-bold text-pink-950">
                  Gelembung Ajaib
                </h2>
                <p className="mt-1.5 inline-flex items-center gap-2 text-base font-bold text-pink-800">
                  <Music className="h-5 w-5 text-pink-500" />
                  Pecahkan gelembung berbunyi merdu
                </p>
              </div>
            </Link>
          </motion.div>
        </div>

        <div className="pb-safe flex justify-center">
          <MascotCompanion
            size="sm"
            message="Yuk ketuk gambarnya bersama Adik! 🎈"
          />
        </div>
      </section>
    </main>
  );
}
