'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  MessageCircleQuestion,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import type { BarModelProblem } from '@/lib/types';

interface ParentBarModelGuideProps {
  open: boolean;
  onClose: () => void;
  activeProblem?: BarModelProblem | null;
}

const FOUR_STEPS = [
  {
    step: 1,
    title: 'Baca & Tandai',
    desc: 'Ajak anak membaca cerita pelan-pelan, lalu kenali siapa/apa tokohnya dan angka apa saja yang sudah diketahui.',
    color: 'border-sky-200 bg-sky-50/80 text-sky-950',
    badge: 'bg-sky-200 text-sky-900',
  },
  {
    step: 2,
    title: 'Lihat Model Batang',
    desc: 'Perhatikan panjang setiap balok dan di mana posisi tanda tanya (?). Balok yang lebih besar nilainya juga harus lebih besar.',
    color: 'border-violet-200 bg-violet-50/80 text-violet-950',
    badge: 'bg-violet-200 text-violet-900',
  },
  {
    step: 3,
    title: 'Pilih Operasi dari Gambar',
    desc: 'Gabung beberapa bagian → tambah (+). Cari sisa atau selisih → kurang (-). Bagian sama berulang → kali/bagi (× / ÷).',
    color: 'border-emerald-200 bg-emerald-50/80 text-emerald-950',
    badge: 'bg-emerald-200 text-emerald-900',
  },
  {
    step: 4,
    title: 'Hitung & Cek Masuk Akal',
    desc: 'Setelah berhitung, cocokkan lagi dengan cerita: "Kalau jawabannya segini, masuk akal tidak?"',
    color: 'border-amber-200 bg-amber-50/80 text-amber-950',
    badge: 'bg-amber-200 text-amber-900',
  },
];

const GUIDING_QUESTIONS = [
  '"Dari gambar balok ini, bagian mana yang sudah kita tahu angkanya?"',
  '"Menurutmu, jawaban akhirnya nanti lebih besar atau lebih kecil dari angka ini?"',
  '"Kalau kedua kotak digabung menjadi satu batang utuh, kita tambah atau kurangi?"',
  '"Di soal dua langkah, apa yang perlu kita cari duluan sebelum menjawab pertanyaan akhir?"',
];

export function ParentBarModelGuide({
  open,
  onClose,
  activeProblem,
}: ParentBarModelGuideProps) {
  const { hydrated } = useApp();
  const [tipExpanded, setTipExpanded] = useState(true);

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
          aria-label="Panduan Orang Tua Singapore Math Bar Model"
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="clay-card pb-safe relative max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-t-[2rem] rounded-b-none border-x-2 border-t-2 border-b-0 border-white bg-[#fffdf7] p-5 sm:rounded-[2.25rem] sm:border-2 sm:p-7"
          >
            <div className="sheet-handle mx-auto mb-3 sm:hidden" aria-hidden="true" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panduan orang tua"
              className="sticky top-0 float-right flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 sm:h-11 sm:w-11"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Title */}
            <div className="mb-5 pr-12">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3.5 py-1 font-display text-xs font-bold text-violet-800">
                <BookOpenCheck className="h-4 w-4 text-violet-600" />
                Panduan Orang Tua · Tanpa Kunci
              </span>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#2d3142] sm:text-3xl">
                Cara Mendampingi Bar Model
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#5c637a]">
                Ringkas, praktis, dan bebas istilah rumit untuk sesi awal bersama si kecil.
              </p>
            </div>

            <div className="space-y-5">
              {/* Active Problem Parent Tip (collapsible) */}
              {activeProblem ? (
                <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-yellow-50 p-4 shadow-sm">
                  <button
                    type="button"
                    onClick={() => setTipExpanded((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 text-left"
                  >
                    <span className="inline-flex items-center gap-2 font-display text-base font-bold text-amber-950">
                      <Lightbulb className="h-5 w-5 text-amber-600" />
                      Tips Soal Ini: {activeProblem.title}
                    </span>
                    {tipExpanded ? (
                      <ChevronUp className="h-5 w-5 text-amber-700" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-amber-700" />
                    )}
                  </button>
                  {tipExpanded ? (
                    <p className="mt-2.5 rounded-2xl bg-white/85 p-3 text-sm leading-relaxed font-bold text-amber-950">
                      {activeProblem.parentTip}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {/* 1. Apa itu Bar Model? */}
              <section className="rounded-3xl border-2 border-sky-100 bg-sky-50/70 p-4 sm:p-5">
                <h3 className="font-display flex items-center gap-2 text-lg font-bold text-sky-950">
                  <Sparkles className="h-5 w-5 text-sky-600" />
                  1. Apa itu Bar Model?
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed font-semibold text-sky-900/90">
                  <strong>Bar Model</strong> adalah cara menggambar soal cerita menjadi balok persegi panjang.
                  Balok membantu anak <em>melihat hubungan angka</em>—jadi anak tidak sekadar menebak kata kunci
                  (&ldquo;kalau ada kata <em>lebih</em> berarti pasti tambah&rdquo;), melainkan paham dari gambarnya.
                </p>
              </section>

              {/* 2. 4 Langkah Mendampingi Anak */}
              <section className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#2d3142]">
                  2. Empat Langkah Mendampingi Anak
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {FOUR_STEPS.map((item) => (
                    <div
                      key={item.step}
                      className={`rounded-2xl border-2 p-3.5 ${item.color}`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold ${item.badge}`}
                        >
                          {item.step}
                        </span>
                        <h4 className="font-display text-base font-bold">
                          {item.title}
                        </h4>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed font-semibold opacity-90 sm:text-sm">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* 3. 4 Pola Utama dengan Mini-Diagram Batang Visual */}
              <section className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#2d3142]">
                  3. Empat Pola Utama &amp; Gambar Batangnya
                </h3>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {/* Pattern 1: part-whole */}
                  <div className="rounded-3xl border-2 border-slate-200 bg-white p-4 shadow-xs">
                    <span className="inline-block rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-extrabold text-sky-800">
                      Bagian–Keseluruhan (Part–Whole)
                    </span>
                    <p className="mt-1.5 text-xs font-semibold text-[#5c637a]">
                      1 batang utuh terbagi menjadi beberapa bagian. Gabung → tambah (+); cari salah satu bagian → kurang (-).
                    </p>
                    <div className="mt-3 rounded-2xl bg-slate-50 p-2.5">
                      <div className="flex gap-1">
                        <div className="flex h-8 w-[60%] items-center justify-center rounded-lg border-2 border-sky-400 bg-sky-200 text-xs font-extrabold text-sky-950">
                          14
                        </div>
                        <div className="flex h-8 w-[40%] items-center justify-center rounded-lg border-2 border-emerald-400 bg-emerald-200 text-xs font-extrabold text-emerald-950">
                          9
                        </div>
                      </div>
                      <div className="mt-1 h-2 w-full rounded-b-lg border-x-2 border-b-2 border-violet-300" />
                      <p className="mt-0.5 text-center text-[11px] font-extrabold text-violet-900">
                        Total: ? (14 + 9)
                      </p>
                    </div>
                  </div>

                  {/* Pattern 2: comparison */}
                  <div className="rounded-3xl border-2 border-slate-200 bg-white p-4 shadow-xs">
                    <span className="inline-block rounded-full bg-pink-100 px-2.5 py-0.5 text-[11px] font-extrabold text-pink-800">
                      Perbandingan (Comparison)
                    </span>
                    <p className="mt-1.5 text-xs font-semibold text-[#5c637a]">
                      2 batang sejajar untuk melihat selisih lebih panjang atau lebih pendek.
                    </p>
                    <div className="mt-3 space-y-1.5 rounded-2xl bg-slate-50 p-2.5">
                      <div className="flex items-center gap-2">
                        <span className="w-10 text-[11px] font-bold text-slate-600">A</span>
                        <div className="flex h-7 w-[60%] items-center justify-center rounded-lg border-2 border-rose-400 bg-pink-200 text-xs font-extrabold text-rose-950">
                          16
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-10 text-[11px] font-bold text-slate-600">B</span>
                        <div className="flex w-[85%] gap-1">
                          <div className="flex h-7 w-[70%] items-center justify-center rounded-lg border-2 border-amber-400 bg-amber-100 text-xs font-extrabold text-amber-950">
                            ?
                          </div>
                          <div className="flex h-7 w-[30%] items-center justify-center rounded-lg border-2 border-dashed border-violet-400 bg-violet-100 text-[10px] font-extrabold text-violet-900">
                            +5
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pattern 3: equal-parts */}
                  <div className="rounded-3xl border-2 border-slate-200 bg-white p-4 shadow-xs">
                    <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                      Bagian Sama (Equal Parts)
                    </span>
                    <p className="mt-1.5 text-xs font-semibold text-[#5c637a]">
                      1 batang terbagi menjadi beberapa kotak sama besar. Memudahkan anak melihat perkalian/pembagian.
                    </p>
                    <div className="mt-3 rounded-2xl bg-slate-50 p-2.5">
                      <div className="grid grid-cols-4 gap-1">
                        {[6, 6, 6, 6].map((val, idx) => (
                          <div
                            key={idx}
                            className="flex h-8 items-center justify-center rounded-lg border-2 border-orange-400 bg-orange-200 text-xs font-extrabold text-orange-950"
                          >
                            {val}
                          </div>
                        ))}
                      </div>
                      <p className="mt-1 text-center text-[11px] font-extrabold text-orange-900">
                        4 kotak × 6 = ?
                      </p>
                    </div>
                  </div>

                  {/* Pattern 4: two-step */}
                  <div className="rounded-3xl border-2 border-slate-200 bg-white p-4 shadow-xs">
                    <span className="inline-block rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-extrabold text-violet-800">
                      Dua Langkah (Two-Step)
                    </span>
                    <p className="mt-1.5 text-xs font-semibold text-[#5c637a]">
                      Selesaikan langkah pertama lebih dulu (mencari nilai antara), baru hitung total atau sisa akhir.
                    </p>
                    <div className="mt-3 space-y-1.5 rounded-2xl bg-slate-50 p-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-sky-200 px-1.5 py-0.5 text-[10px] font-extrabold text-sky-900">
                          1
                        </span>
                        <div className="flex h-6 flex-1 items-center justify-center rounded-lg border-2 border-sky-400 bg-sky-100 text-[11px] font-extrabold text-sky-950">
                          Rak B = 25 + 10
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-emerald-200 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-900">
                          2
                        </span>
                        <div className="flex h-6 flex-1 items-center justify-center rounded-lg border-2 border-emerald-400 bg-emerald-100 text-[11px] font-extrabold text-emerald-950">
                          Total = 25 + 35 = ?
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 4. Pertanyaan Pemantik */}
              <section className="rounded-3xl border-2 border-emerald-200 bg-emerald-50/75 p-4 sm:p-5">
                <h3 className="font-display flex items-center gap-2 text-lg font-bold text-emerald-950">
                  <MessageCircleQuestion className="h-5 w-5 text-emerald-600" />
                  4. Pertanyaan Pemantik untuk Orang Tua
                </h3>
                <p className="mt-1 text-xs font-semibold text-emerald-900/80">
                  Ucapkan pertanyaan ini agar anak berpikir mandiri tanpa langsung diberi jawabannya:
                </p>
                <ul className="mt-2.5 space-y-1.5 text-sm font-bold text-emerald-950">
                  {GUIDING_QUESTIONS.map((q) => (
                    <li
                      key={q}
                      className="rounded-xl bg-white/85 px-3 py-2 shadow-2xs"
                    >
                      {q}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
