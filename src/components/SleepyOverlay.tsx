'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { MoonStar, ShieldCheck } from 'lucide-react';
import { useApp } from './AppProvider';
import { MascotCompanion } from './MascotCompanion';
import { TactileButton } from './TactileButton';

export function SleepyOverlay() {
  const { isSleepy, openParental } = useApp();

  return (
    <AnimatePresence>
      {isSleepy ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-gradient-to-b from-[#1e2a4a] via-[#2c3c6b] to-[#3f4f85] p-6 text-center text-white"
          role="dialog"
          aria-modal="true"
          aria-label="Waktunya istirahat mata"
        >
          {/* Floating gentle stars */}
          <span className="animate-twinkle absolute top-16 left-[18%] text-3xl">
            ✨
          </span>
          <span
            className="animate-twinkle absolute top-24 right-[16%] text-4xl"
            style={{ animationDelay: '0.8s' }}
          >
            🌟
          </span>
          <span
            className="animate-twinkle absolute bottom-24 left-[22%] text-2xl"
            style={{ animationDelay: '1.4s' }}
          >
            ⭐
          </span>
          <span
            className="animate-twinkle absolute right-[20%] bottom-28 text-3xl"
            style={{ animationDelay: '0.4s' }}
          >
            💤
          </span>

          <motion.div
            initial={{ scale: 0.85, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="flex max-w-md flex-col items-center gap-5"
          >
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-amber-200/20 ring-4 ring-amber-200/40">
              <MoonStar className="h-12 w-12 text-amber-200" />
            </div>

            <MascotCompanion mood="sleepy" size="lg" />

            <h1 className="font-display text-3xl font-bold text-amber-100 sm:text-4xl">
              Hebat sekali hari ini!
            </h1>
            <p className="text-lg leading-relaxed font-semibold text-sky-100">
              Sekarang waktunya istirahat mata ya. Minum air dan bermain di luar
              layar bersama Ayah &amp; Bunda!
            </p>

            <div className="pt-4">
              <TactileButton
                variant="white"
                onClick={() => openParental('sleepy')}
                className="text-sm"
              >
                <ShieldCheck className="h-5 w-5 text-amber-600" />
                Pengaturan Orang Tua
              </TactileButton>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
