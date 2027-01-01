'use client';

import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Lightbulb, Sparkles, X } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { SAKAMOTO_CATEGORY_META } from '@/lib/sakamoto';
import type { SakamotoProblem } from '@/lib/types';

interface ParentSakamotoGuideProps {
  open: boolean;
  onClose: () => void;
  problem?: SakamotoProblem;
}

const THREE_STEPS = [
  {
    step: '1',
    title: 'Pahami Soal (Grasp)',
    desc: 'Temukan fakta kunci dari cerita: siapa yang lebih banyak, berapa totalnya, atau apa yang sedang dicari.',
    tone: 'bg-sky-50 border-sky-200 text-sky-950',
  },
  {
    step: '2',
    title: 'Diagram Relasi (Diagram)',
    desc: 'Hubungkan angka dengan panah (+, −, ×, selisih, atau total). Jika nilai awal kosong, balik arah panahnya!',
    tone: 'bg-teal-50 border-teal-200 text-teal-950',
  },
  {
    step: '3',
    title: 'Hitung & Cek (Compute)',
    desc: 'Selesaikan hitungan akhir lalu cek kembali apakah jawaban masuk akal sesuai kondisi awal soal.',
    tone: 'bg-amber-50 border-amber-200 text-amber-950',
  },
];

export function ParentSakamotoGuide({
  open,
  onClose,
  problem,
}: ParentSakamotoGuideProps) {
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#1e2438]/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Panduan Orang Tua Metode Sakamoto"
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="clay-card pb-safe relative max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-[2rem] rounded-b-none border-x-2 border-t-2 border-b-0 border-white bg-[#fffdf7] p-5 sm:rounded-[2.25rem] sm:border-2 sm:p-6"
          >
            <div className="sheet-handle mx-auto mb-3 sm:hidden" aria-hidden="true" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panduan orang tua"
              className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="pr-10">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-1 font-display text-xs font-bold text-teal-900">
                <Compass className="h-4 w-4" />
                Panduan Orang Tua
              </div>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#2d3142]">
                Cara Belajar Metode Sakamoto
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#5c637a]">
                Berbeda dari balok Bar Model, Sakamoto mengajak anak membaca
                hubungan sebab-akibat dengan panah relasi sebelum menghitung.
              </p>
            </div>

            {problem ? (
              <div className="mt-4 rounded-2xl border-2 border-amber-200 bg-amber-50/90 p-4">
                <p className="font-display flex items-center gap-1.5 text-sm font-bold text-amber-950">
                  <Lightbulb className="h-4 w-4 text-amber-600" />
                  Tip Soal Ini: {problem.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed font-semibold text-amber-900 sm:text-sm">
                  {problem.parentTip}
                </p>
              </div>
            ) : null}

            <div className="mt-4 space-y-2.5">
              {THREE_STEPS.map((item) => (
                <div
                  key={item.step}
                  className={`flex items-start gap-3 rounded-2xl border-2 p-3.5 ${item.tone}`}
                >
                  <span className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-bold shadow-xs">
                    {item.step}
                  </span>
                  <div>
                    <p className="font-display text-sm font-bold">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold opacity-85">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {Object.entries(SAKAMOTO_CATEGORY_META).map(([key, meta]) => (
                <div
                  key={key}
                  className="rounded-2xl border border-slate-200 bg-white p-3 text-xs"
                >
                  <p className="font-display font-bold text-[#2d3142]">
                    {meta.emoji} {meta.shortLabel}
                  </p>
                  <p className="mt-1 font-semibold text-[#5c637a]">
                    {meta.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-b-4 border-teal-700 bg-teal-600 px-5 py-3 font-display text-sm font-bold text-white transition hover:bg-teal-700 active:translate-y-0.5 sm:w-auto"
              >
                <Sparkles className="h-4 w-4" />
                Mengerti, Yuk Dampingi!
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
