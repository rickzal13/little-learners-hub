'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Baby,
  Eye,
  Heart,
  Layers,
  Music,
  Sparkles,
} from 'lucide-react';
import { MascotCompanion } from '@/components/MascotCompanion';
import { MinimalHeader } from '@/components/MinimalHeader';
import { StorybookDecorations } from '@/components/StorybookDecorations';
import { playSfx } from '@/utils/sound';

const ADIK_ACTIVITIES = [
  {
    href: '/adik/flashcards',
    title: 'Kartu Hewan & Benda',
    subtitle: 'Sentuh kartu untuk mendengar suara',
    emoji: '🐱',
    icon: Layers,
    iconColor: 'text-orange-500',
    cardClass:
      'from-yellow-100 via-amber-50 to-orange-100 border-b-amber-400 text-amber-950',
    subClass: 'text-amber-800',
    sfx: 'pop' as const,
  },
  {
    href: '/adik/bubbles',
    title: 'Gelembung Ajaib',
    subtitle: 'Pecahkan gelembung berbunyi merdu',
    emoji: '🫧',
    icon: Music,
    iconColor: 'text-pink-500',
    cardClass:
      'from-pink-100 via-purple-50 to-sky-100 border-b-pink-400 text-pink-950',
    subClass: 'text-pink-800',
    sfx: 'boing' as const,
    sparkle: true,
  },
  {
    href: '/adik/peekaboo',
    title: 'Cilukba!',
    subtitle: 'Ketuk semak & kado untuk mencari hewan',
    emoji: '🎁',
    icon: Eye,
    iconColor: 'text-emerald-600',
    cardClass:
      'from-emerald-100 via-teal-50 to-lime-100 border-b-emerald-400 text-emerald-950',
    subClass: 'text-emerald-800',
    sfx: 'peekaboo' as const,
  },
  {
    href: '/adik/feed',
    title: 'Beri Makan Hewan',
    subtitle: 'Suapi teman hewan yang lucu & lapar',
    emoji: '🥕',
    icon: Heart,
    iconColor: 'text-rose-500',
    cardClass:
      'from-orange-100 via-rose-50 to-yellow-100 border-b-orange-400 text-orange-950',
    subClass: 'text-orange-800',
    sfx: 'munch' as const,
  },
];

export default function AdikDashboardPage() {
  return (
    <main className="storybook-bg dot-pattern relative flex min-h-dvh flex-col overflow-x-hidden">
      <StorybookDecorations />
      <MinimalHeader title="Ruang Adik" tone="peach" />

      <section className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-4 py-5 sm:px-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-orange-200 bg-white/90 px-4 py-1.5 font-display text-sm font-bold text-orange-700 shadow-sm">
            <Baby className="h-4 w-4 text-orange-500" />
            Toddler · Sentuh &amp; Bunyi
          </span>
          <h1 className="font-display text-3xl font-bold text-orange-950 sm:text-5xl">
            Halo Adik! Mau main apa?
          </h1>
        </div>

        {/* Balanced 2x2 grid of giant tactile toddler cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6">
          {ADIK_ACTIVITIES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 22,
                  delay: idx * 0.05,
                }}
                whileHover={{ y: -6, scale: 1.015 }}
                whileTap={{ y: 4, scale: 0.98 }}
              >
                <Link
                  href={item.href}
                  onClick={() => playSfx(item.sfx)}
                  className={`clay-card flex h-full min-h-[220px] flex-col items-center justify-between gap-4 rounded-[2.5rem] border-4 border-white border-b-[12px] bg-gradient-to-br p-7 text-center ${item.cardClass}`}
                >
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-[2rem] bg-white/90 text-6xl shadow-sm">
                    {item.emoji}
                    {item.sparkle ? (
                      <Sparkles className="absolute -top-2 -right-2 h-7 w-7 text-pink-400" />
                    ) : null}
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-bold sm:text-3xl">
                      {item.title}
                    </h2>
                    <p
                      className={`mt-1.5 inline-flex items-center justify-center gap-2 text-sm font-bold sm:text-base ${item.subClass}`}
                    >
                      <Icon className={`h-5 w-5 shrink-0 ${item.iconColor}`} />
                      {item.subtitle}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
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
