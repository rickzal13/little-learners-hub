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
import { ADIK_GUIDE_TIPS } from '@/data/mascotGuide';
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
    <main className="storybook-bg dot-pattern relative flex h-dvh flex-col overflow-hidden">
      <StorybookDecorations />
      <MinimalHeader title="Ruang Adik" tone="peach" />

      <section className="px-safe relative z-10 mx-auto flex w-full max-w-4xl flex-1 min-h-0 flex-col justify-center gap-3 py-3 sm:gap-5 sm:px-6 sm:py-5">
        <div className="flex flex-col items-center gap-1.5 text-center sm:gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-white/95 px-3 py-1 font-display text-xs font-bold text-orange-700 shadow-xs sm:px-4 sm:py-1.5 sm:text-sm">
            <Baby className="h-3.5 w-3.5 text-orange-500 sm:h-4 sm:w-4" />
            Toddler · Sentuh &amp; Bunyi
          </span>
          <h1 className="font-display text-2xl font-bold text-orange-950 sm:text-4xl lg:text-5xl">
            Halo Adik! Mau main apa?
          </h1>
        </div>

        {/* Balanced 2x2 grid on both mobile & tablet so all 4 activities fit 1 screen */}
        <div className="grid w-full grid-cols-2 gap-3 sm:gap-5">
          {ADIK_ACTIVITIES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 22,
                  delay: idx * 0.05,
                }}
                whileHover={{ y: -4, scale: 1.015 }}
                whileTap={{ y: 3, scale: 0.97 }}
              >
                <Link
                  href={item.href}
                  onClick={() => playSfx(item.sfx)}
                  className={`clay-card flex h-full min-h-[168px] flex-col items-center justify-center gap-2.5 rounded-[1.75rem] border-2 border-white border-b-[6px] bg-gradient-to-br p-4 text-center sm:min-h-[220px] sm:gap-4 sm:rounded-[2.25rem] sm:border-b-[8px] sm:p-6 ${item.cardClass}`}
                >
                  <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-white/95 text-4xl shadow-xs sm:h-24 sm:w-24 sm:rounded-[2rem] sm:text-6xl">
                    {item.emoji}
                    {item.sparkle ? (
                      <Sparkles className="absolute -top-1.5 -right-1.5 h-5 w-5 text-pink-400 sm:-top-2 sm:-right-2 sm:h-7 sm:w-7" />
                    ) : null}
                  </div>
                  <div>
                    <h2 className="font-display text-base leading-tight font-bold sm:text-2xl lg:text-3xl">
                      {item.title}
                    </h2>
                    <p
                      className={`mt-1 inline-flex items-center justify-center gap-1 text-[11px] leading-snug font-bold sm:mt-1.5 sm:gap-1.5 sm:text-sm ${item.subClass}`}
                    >
                      <Icon className={`hidden h-4 w-4 shrink-0 sm:inline ${item.iconColor}`} />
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
            tips={ADIK_GUIDE_TIPS}
            message="Ketuk aku untuk info mainan Adik! 🎈"
          />
        </div>
      </section>
    </main>
  );
}
