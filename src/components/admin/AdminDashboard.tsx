'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight,
  Blocks,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Database,
  Eye,
  EyeOff,
  FolderOpen,
  Home,
  Layers,
  Loader2,
  LogOut,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { MainFokusLogo } from '@/components/StorybookDecorations';
import type {
  AuthUser,
  BarModelCategory,
  BarModelDifficulty,
  BarModelProblem,
  SakamotoCategory,
  SakamotoDifficulty,
  SakamotoProblem,
  StoryCard,
  ToddlerCard,
} from '@/lib/types';

const STORY_CATEGORIES = [
  { id: 'Sebab-Akibat & Pemahaman Alur', label: 'Sebab-Akibat', emoji: '🌱' },
  { id: 'Kejujuran & Tanggung Jawab', label: 'Kejujuran', emoji: '💛' },
  { id: 'Berbagi & Empati', label: 'Berbagi', emoji: '🤝' },
  { id: 'Hewan & Alam', label: 'Hewan & Alam', emoji: '🐾' },
  { id: 'Sains Sederhana', label: 'Sains Seru', emoji: '🔬' },
];

const TODDLER_CATEGORIES = [
  { id: 'hewan', label: 'Hewan', emoji: '🐱' },
  { id: 'buah', label: 'Buah', emoji: '🍎' },
  { id: 'kendaraan', label: 'Kendaraan', emoji: '🚗' },
  { id: 'warna', label: 'Warna', emoji: '🎨' },
  { id: 'benda', label: 'Benda Rumah', emoji: '🏠' },
] as const;

const BAR_MODEL_CATEGORIES: {
  id: BarModelCategory;
  label: string;
  emoji: string;
}[] = [
  { id: 'part-whole', label: 'Bagian–Utuh', emoji: '🧩' },
  { id: 'comparison', label: 'Perbandingan', emoji: '⚖️' },
  { id: 'equal-parts', label: 'Bagian Sama', emoji: '📦' },
  { id: 'two-step', label: 'Dua Langkah', emoji: '🪜' },
];

const BAR_MODEL_DIFFICULTIES: {
  id: BarModelDifficulty;
  label: string;
}[] = [
  { id: 'dasar', label: 'Dasar' },
  { id: 'menengah', label: 'Menengah' },
  { id: 'tantangan', label: 'Tantangan' },
];

const SAKAMOTO_CATEGORIES: {
  id: SakamotoCategory;
  label: string;
  emoji: string;
}[] = [
  { id: 'sum-difference', label: 'Jumlah & Selisih', emoji: '⚖️' },
  { id: 'part-whole', label: 'Bagian & Utuh', emoji: '🔗' },
  { id: 'comparison-ratio', label: 'Perbandingan', emoji: '📐' },
];

type AdminContentKind = 'story' | 'toddler' | 'bar-model' | 'sakamoto';
type ProviderPreference = 'auto' | 'deepseek' | 'gemini';
type AdminSection = 'generator' | 'library';

interface AdminDashboardProps {
  user: AuthUser;
  initialGeminiConfigured: boolean;
  initialDeepseekConfigured: boolean;
  initialPrimaryProvider: 'deepseek' | 'gemini';
}

export function AdminDashboard({
  user,
  initialGeminiConfigured,
  initialDeepseekConfigured,
  initialPrimaryProvider,
}: AdminDashboardProps) {
  const router = useRouter();

  // Top-level section switcher (keeps Generator AI & Daftar Konten completely separate)
  const [section, setSection] = useState<AdminSection>('generator');

  // Independent state for Generator AI section
  const [genKind, setGenKind] = useState<AdminContentKind>('bar-model');
  const [provider, setProvider] = useState<ProviderPreference>('auto');
  const [storyCategory, setStoryCategory] = useState(STORY_CATEGORIES[0].id);
  const [toddlerCategory, setToddlerCategory] =
    useState<(typeof TODDLER_CATEGORIES)[number]['id']>('hewan');
  const [barModelCategory, setBarModelCategory] =
    useState<BarModelCategory>('part-whole');
  const [barModelDifficulty, setBarModelDifficulty] =
    useState<BarModelDifficulty>('dasar');
  const [sakamotoCategory, setSakamotoCategory] =
    useState<SakamotoCategory>('sum-difference');
  const [sakamotoDifficulty, setSakamotoDifficulty] =
    useState<SakamotoDifficulty>('dasar');
  const [count, setCount] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    tone: 'ok' | 'error';
    text: string;
    targetKind?: AdminContentKind;
  } | null>(null);

  // Independent state for Daftar Konten (Library) section
  const [listKind, setListKind] = useState<AdminContentKind>('bar-model');
  const [page, setPage] = useState(1);
  const [stories, setStories] = useState<StoryCard[]>([]);
  const [toddlerCards, setToddlerCards] = useState<ToddlerCard[]>([]);
  const [barModels, setBarModels] = useState<BarModelProblem[]>([]);
  const [sakamotoProblems, setSakamotoProblems] = useState<SakamotoProblem[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const [geminiConfigured, setGeminiConfigured] = useState(
    initialGeminiConfigured
  );
  const [deepseekConfigured, setDeepseekConfigured] = useState(
    initialDeepseekConfigured
  );
  const [primaryProvider, setPrimaryProvider] = useState<'deepseek' | 'gemini'>(
    initialPrimaryProvider
  );

  const anyAiConfigured = deepseekConfigured || geminiConfigured;

  const loadContent = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/content');
      if (res.status === 401) {
        router.replace('/admin-login');
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as {
        geminiConfigured?: boolean;
        deepseekConfigured?: boolean;
        primaryProvider?: 'deepseek' | 'gemini';
        stories?: StoryCard[];
        toddlerCards?: ToddlerCard[];
        barModels?: BarModelProblem[];
        sakamotoProblems?: SakamotoProblem[];
      };
      if (typeof data.geminiConfigured === 'boolean') {
        setGeminiConfigured(data.geminiConfigured);
      }
      if (typeof data.deepseekConfigured === 'boolean') {
        setDeepseekConfigured(data.deepseekConfigured);
      }
      if (data.primaryProvider) {
        setPrimaryProvider(data.primaryProvider);
      }
      setStories(data.stories ?? []);
      setToddlerCards(data.toddlerCards ?? []);
      setBarModels(data.barModels ?? []);
      setSakamotoProblems(data.sakamotoProblems ?? []);
    } finally {
      setLoadingList(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/content')
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          router.replace('/admin-login');
          return;
        }
        if (!res.ok) return;
        const data = (await res.json()) as {
          geminiConfigured?: boolean;
          deepseekConfigured?: boolean;
          primaryProvider?: 'deepseek' | 'gemini';
          stories?: StoryCard[];
          toddlerCards?: ToddlerCard[];
          barModels?: BarModelProblem[];
          sakamotoProblems?: SakamotoProblem[];
        };
        if (!active) return;
        if (typeof data.geminiConfigured === 'boolean') {
          setGeminiConfigured(data.geminiConfigured);
        }
        if (typeof data.deepseekConfigured === 'boolean') {
          setDeepseekConfigured(data.deepseekConfigured);
        }
        if (data.primaryProvider) {
          setPrimaryProvider(data.primaryProvider);
        }
        setStories(data.stories ?? []);
        setToddlerCards(data.toddlerCards ?? []);
        setBarModels(data.barModels ?? []);
        setSakamotoProblems(data.sakamotoProblems ?? []);
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleSelectGenKind = (next: AdminContentKind) => {
    setGenKind(next);
    setCount(next === 'toddler' ? 3 : 1);
    setStatusMsg(null);
  };

  const handleSelectListKind = (next: AdminContentKind) => {
    setListKind(next);
    setPage(1);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setStatusMsg(null);
    try {
      const payload =
        genKind === 'story'
          ? { kind: 'story', category: storyCategory, count, provider }
          : genKind === 'toddler'
            ? { kind: 'toddler', category: toddlerCategory, count, provider }
            : genKind === 'sakamoto'
              ? {
                  kind: 'sakamoto',
                  category: sakamotoCategory,
                  difficulty: sakamotoDifficulty,
                  count,
                  provider,
                }
              : {
                  kind: 'bar-model',
                  category: barModelCategory,
                  difficulty: barModelDifficulty,
                  count,
                  provider,
                };

      const res = await fetch('/api/admin/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        inserted?: unknown[];
        providerUsed?: string;
        modelUsed?: string;
      };

      if (!res.ok) {
        setStatusMsg({
          tone: 'error',
          text: data.error ?? 'Gagal menghasilkan konten AI.',
        });
        return;
      }

      const added = data.inserted?.length ?? 0;
      const kindLabel =
        genKind === 'story'
          ? 'cerita'
          : genKind === 'toddler'
            ? 'kartu toddler'
            : genKind === 'sakamoto'
              ? 'soal Sakamoto Math'
              : 'soal bar model';
      const providerLabel = data.providerUsed
        ? `${data.providerUsed === 'deepseek' ? 'DeepSeek' : 'Gemini'} · ${data.modelUsed ?? ''}`
        : data.modelUsed ?? 'AI';
      setStatusMsg({
        tone: 'ok',
        text: `Berhasil menambahkan ${added} ${kindLabel} baru lewat AI (${providerLabel})!`,
        targetKind: genKind,
      });
      await loadContent();
    } catch {
      setStatusMsg({
        tone: 'error',
        text: 'Terjadi gangguan jaringan saat memanggil AI.',
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleToggle = async (
    type: AdminContentKind,
    id: string,
    currentActive: boolean
  ) => {
    const res = await fetch(`/api/admin/content/${type}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !currentActive }),
    });
    if (res.ok) {
      await loadContent();
    }
  };

  const handleDelete = async (type: AdminContentKind, id: string) => {
    const res = await fetch(`/api/admin/content/${type}/${id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      await loadContent();
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin-login');
  };

  // Pagination for Library section only
  const pageSize = listKind === 'toddler' ? 9 : 6;
  const activeTotal =
    listKind === 'story'
      ? stories.length
      : listKind === 'toddler'
        ? toddlerCards.length
        : listKind === 'sakamoto'
          ? sakamotoProblems.length
          : barModels.length;
  const totalPages = Math.max(1, Math.ceil(activeTotal / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pagedStories = stories.slice(startIdx, startIdx + pageSize);
  const pagedToddlerCards = toddlerCards.slice(startIdx, startIdx + pageSize);
  const pagedBarModels = barModels.slice(startIdx, startIdx + pageSize);
  const pagedSakamoto = sakamotoProblems.slice(startIdx, startIdx + pageSize);
  const totalAllItems =
    stories.length +
    toddlerCards.length +
    barModels.length +
    sakamotoProblems.length;

  return (
    <main className="storybook-bg dot-pattern min-h-dvh pb-14">
      {/* Header */}
      <header className="pt-safe px-safe mx-auto flex w-full max-w-5xl items-center justify-between gap-2 pb-4 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <MainFokusLogo className="h-10 w-10 shrink-0 sm:h-11 sm:w-11" />
          <div className="min-w-0">
            <h1 className="font-display truncate text-lg font-bold text-[#2d3142] sm:text-xl">
              Admin MainFokus
            </h1>
            <p className="max-w-[165px] truncate text-[11px] font-bold text-[#5c637a] sm:max-w-none sm:text-xs">
              {user.email}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-1.5 rounded-2xl border-2 border-white bg-white/95 px-3 font-display text-xs font-bold text-[#2d3142] shadow-xs hover:bg-slate-50 sm:px-3.5 sm:text-sm"
          >
            <Home className="h-4 w-4" />
            <span className="hidden min-[420px]:inline">Beranda</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-rose-200 bg-rose-50 px-3 font-display text-xs font-bold text-rose-700 hover:bg-rose-100 sm:px-3.5 sm:text-sm"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 sm:px-6">
        {/* Status pills */}
        <div className="flex flex-wrap gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-extrabold text-emerald-800">
            <Database className="h-3.5 w-3.5" />
            Database Bersama Terhubung
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1 text-xs font-extrabold ${
              deepseekConfigured
                ? 'border-indigo-200 bg-indigo-50 text-indigo-800'
                : 'border-slate-200 bg-slate-50 text-slate-600'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {deepseekConfigured
              ? 'DeepSeek AI Siap'
              : 'DEEPSEEK_API_KEY belum diset'}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1 text-xs font-extrabold ${
              geminiConfigured
                ? 'border-sky-200 bg-sky-50 text-sky-800'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {geminiConfigured
              ? 'Gemini AI Siap'
              : 'GEMINI_API_KEY belum diset'}
          </span>
        </div>

        {/* Dedicated Top-Level Section Tabs: Generator AI vs Daftar Konten */}
        <div className="clay-card grid grid-cols-2 gap-2.5 rounded-3xl border-4 border-white bg-white/90 p-2">
          <button
            type="button"
            onClick={() => setSection('generator')}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3.5 font-display text-base font-bold transition ${
              section === 'generator'
                ? 'bg-gradient-to-b from-emerald-300 to-emerald-400 text-emerald-950 shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="h-5 w-5" />
            Generator AI
          </button>
          <button
            type="button"
            onClick={() => setSection('library')}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3.5 font-display text-base font-bold transition ${
              section === 'library'
                ? 'bg-gradient-to-b from-sky-300 to-sky-400 text-sky-950 shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FolderOpen className="h-5 w-5" />
            Daftar Konten ({totalAllItems})
          </button>
        </div>

        {/* SECTION 1: GENERATOR AI */}
        {section === 'generator' ? (
          <section className="clay-card rounded-[2.25rem] border-4 border-white bg-white/95 p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-[#2d3142]">
                Generator Konten AI
              </h2>
              <p className="text-sm font-semibold text-[#5c637a]">
                Buat soal &amp; kartu baru otomatis menggunakan AI. Hasilnya
                langsung tersimpan ke database dan muncul di tab Daftar Konten.
              </p>
            </div>

            {/* Step 1: Jenis Konten */}
            <div className="mb-5">
              <p className="mb-2 font-display text-sm font-bold text-[#2d3142]">
                1. Pilih Jenis Konten
              </p>
              <div className="grid grid-cols-1 gap-2 rounded-3xl bg-slate-100 p-1.5 sm:grid-cols-2 lg:grid-cols-4 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSelectGenKind('bar-model')}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 font-display text-sm font-bold transition sm:text-base ${
                    genKind === 'bar-model'
                      ? 'bg-violet-300 text-violet-950 shadow-sm'
                      : 'text-slate-600 hover:bg-white/70'
                  }`}
                >
                  <Blocks className="h-5 w-5" />
                  Singapore Math
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectGenKind('sakamoto')}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 font-display text-sm font-bold transition sm:text-base ${
                    genKind === 'sakamoto'
                      ? 'bg-teal-300 text-teal-950 shadow-sm'
                      : 'text-slate-600 hover:bg-white/70'
                  }`}
                >
                  <Compass className="h-5 w-5" />
                  Sakamoto Math
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectGenKind('story')}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 font-display text-sm font-bold transition sm:text-base ${
                    genKind === 'story'
                      ? 'bg-sky-400 text-sky-950 shadow-sm'
                      : 'text-slate-600 hover:bg-white/70'
                  }`}
                >
                  <BookOpen className="h-5 w-5" />
                  Cerita Anak
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectGenKind('toddler')}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 font-display text-sm font-bold transition sm:text-base ${
                    genKind === 'toddler'
                      ? 'bg-amber-300 text-amber-950 shadow-sm'
                      : 'text-slate-600 hover:bg-white/70'
                  }`}
                >
                  <Layers className="h-5 w-5" />
                  Kartu Toddler
                </button>
              </div>
            </div>

            {/* Step 2: Kategori / Pola & Level */}
            <div className="mb-5">
              <p className="mb-2 font-display text-sm font-bold text-[#2d3142]">
                {genKind === 'bar-model' || genKind === 'sakamoto'
                  ? '2. Pilih Pola & Level'
                  : '2. Pilih Kategori'}
              </p>
              {genKind === 'story' ? (
                <div className="flex flex-wrap gap-2.5">
                  {STORY_CATEGORIES.map((cat) => {
                    const active = storyCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setStoryCategory(cat.id)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 px-4 py-2.5 font-display text-sm font-bold transition ${
                          active
                            ? 'border-sky-400 bg-sky-100 text-sky-950 shadow-sm'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-sky-50'
                        }`}
                      >
                        <span>{cat.emoji}</span>
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              ) : genKind === 'toddler' ? (
                <div className="flex flex-wrap gap-2.5">
                  {TODDLER_CATEGORIES.map((cat) => {
                    const active = toddlerCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setToddlerCategory(cat.id)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 px-4 py-2.5 font-display text-sm font-bold transition ${
                          active
                            ? 'border-amber-400 bg-amber-100 text-amber-950 shadow-sm'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-amber-50'
                        }`}
                      >
                        <span>{cat.emoji}</span>
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              ) : genKind === 'sakamoto' ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2.5">
                    {SAKAMOTO_CATEGORIES.map((cat) => {
                      const active = sakamotoCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setSakamotoCategory(cat.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 px-4 py-2.5 font-display text-sm font-bold transition ${
                            active
                              ? 'border-teal-400 bg-teal-100 text-teal-950 shadow-sm'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-teal-50'
                          }`}
                        >
                          <span>{cat.emoji}</span>
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-xs font-bold text-[#5c637a]">
                      Level:
                    </span>
                    {BAR_MODEL_DIFFICULTIES.map((diff) => {
                      const active = sakamotoDifficulty === diff.id;
                      return (
                        <button
                          key={diff.id}
                          type="button"
                          onClick={() => setSakamotoDifficulty(diff.id)}
                          className={`cursor-pointer rounded-xl border-2 px-3.5 py-1.5 font-display text-xs font-bold transition ${
                            active
                              ? 'border-teal-400 bg-teal-100 text-teal-950 shadow-xs'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-teal-50'
                          }`}
                        >
                          {diff.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2.5">
                    {BAR_MODEL_CATEGORIES.map((cat) => {
                      const active = barModelCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setBarModelCategory(cat.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 px-4 py-2.5 font-display text-sm font-bold transition ${
                            active
                              ? 'border-violet-400 bg-violet-100 text-violet-950 shadow-sm'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-violet-50'
                          }`}
                        >
                          <span>{cat.emoji}</span>
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-xs font-bold text-[#5c637a]">
                      Level:
                    </span>
                    {BAR_MODEL_DIFFICULTIES.map((diff) => {
                      const active = barModelDifficulty === diff.id;
                      return (
                        <button
                          key={diff.id}
                          type="button"
                          onClick={() => setBarModelDifficulty(diff.id)}
                          className={`cursor-pointer rounded-xl border-2 px-3.5 py-1.5 font-display text-xs font-bold transition ${
                            active
                              ? 'border-indigo-400 bg-indigo-100 text-indigo-950 shadow-xs'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-indigo-50'
                          }`}
                        >
                          {diff.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Provider & Jumlah Generate */}
            <div className="mb-6 space-y-4 rounded-3xl border-2 border-slate-100 bg-slate-50/80 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-bold text-[#2d3142]">
                  3. Provider AI:
                </span>
                {(
                  [
                    {
                      id: 'auto',
                      label: `Otomatis (${primaryProvider === 'deepseek' ? 'DeepSeek → Gemini' : 'Gemini → DeepSeek'})`,
                      disabled: !anyAiConfigured,
                    },
                    {
                      id: 'deepseek',
                      label: 'DeepSeek',
                      disabled: !deepseekConfigured,
                    },
                    {
                      id: 'gemini',
                      label: 'Gemini',
                      disabled: !geminiConfigured,
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={opt.disabled}
                    onClick={() => setProvider(opt.id)}
                    className={`cursor-pointer rounded-xl border-2 px-3 py-1.5 font-display text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                      provider === opt.id
                        ? 'border-[#2d3142] bg-[#2d3142] text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold text-[#2d3142]">
                    Jumlah yang dibuat:
                  </span>
                  {(genKind === 'toddler' ? [3, 4, 5] : [1, 2, 3]).map((n) => {
                    const unitLabel =
                      genKind === 'toddler'
                        ? 'kartu'
                        : genKind === 'story'
                          ? 'cerita'
                          : 'soal';
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setCount(n)}
                        className={`h-10 cursor-pointer rounded-xl px-3.5 font-display text-sm font-bold transition ${
                          count === n
                            ? 'bg-[#2d3142] text-white shadow-xs'
                            : 'border-2 border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {n} {unitLabel}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={generating || !anyAiConfigured}
                  onClick={handleGenerate}
                  className="clay-button inline-flex cursor-pointer items-center justify-center gap-2 rounded-3xl border-b-[6px] border-emerald-600 bg-gradient-to-b from-emerald-300 to-emerald-400 px-6 py-3.5 font-display text-base font-bold text-emerald-950 shadow-md disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {generating ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Sedang Membuat...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" />
                      Generate {count}{' '}
                      {genKind === 'toddler'
                        ? 'Kartu'
                        : genKind === 'story'
                          ? 'Cerita'
                          : 'Soal'}{' '}
                      dengan AI
                    </>
                  )}
                </button>
              </div>
            </div>

            {statusMsg ? (
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-bold ${
                  statusMsg.tone === 'ok'
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                <span>{statusMsg.text}</span>
                {statusMsg.tone === 'ok' && statusMsg.targetKind ? (
                  <button
                    type="button"
                    onClick={() => {
                      setListKind(statusMsg.targetKind!);
                      setPage(1);
                      setSection('library');
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 font-display text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    Lihat di Daftar Konten
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            ) : null}
          </section>
        ) : (
          /* SECTION 2: DAFTAR KONTEN (LIBRARY + PAGINATION) */
          <section className="clay-card rounded-[2rem] border-2 border-white bg-white/95 p-4 sm:rounded-[2.25rem] sm:p-7">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#2d3142]">
                  Daftar Konten Database
                </h2>
                <p className="text-sm font-semibold text-[#5c637a]">
                  Aktifkan, nonaktifkan, atau hapus konten yang tersimpan di
                  Neon Postgres.
                </p>
              </div>
            </div>

            {/* Library category filter tabs */}
            <div className="mb-5 grid grid-cols-1 gap-2 rounded-3xl bg-slate-100 p-1.5 sm:grid-cols-2 lg:grid-cols-4 sm:gap-2.5">
              <button
                type="button"
                onClick={() => handleSelectListKind('bar-model')}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-2.5 font-display text-sm font-bold transition ${
                  listKind === 'bar-model'
                    ? 'bg-violet-300 text-violet-950 shadow-sm'
                    : 'text-slate-600 hover:bg-white/70'
                }`}
              >
                <Blocks className="h-4 w-4" />
                Singapore Math ({barModels.length})
              </button>
              <button
                type="button"
                onClick={() => handleSelectListKind('sakamoto')}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-2.5 font-display text-sm font-bold transition ${
                  listKind === 'sakamoto'
                    ? 'bg-teal-300 text-teal-950 shadow-sm'
                    : 'text-slate-600 hover:bg-white/70'
                }`}
              >
                <Compass className="h-4 w-4" />
                Sakamoto ({sakamotoProblems.length})
              </button>
              <button
                type="button"
                onClick={() => handleSelectListKind('story')}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-2.5 font-display text-sm font-bold transition ${
                  listKind === 'story'
                    ? 'bg-sky-400 text-sky-950 shadow-sm'
                    : 'text-slate-600 hover:bg-white/70'
                }`}
              >
                <BookOpen className="h-4 w-4" />
                Cerita Anak ({stories.length})
              </button>
              <button
                type="button"
                onClick={() => handleSelectListKind('toddler')}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-2.5 font-display text-sm font-bold transition ${
                  listKind === 'toddler'
                    ? 'bg-amber-300 text-amber-950 shadow-sm'
                    : 'text-slate-600 hover:bg-white/70'
                }`}
              >
                <Layers className="h-4 w-4" />
                Kartu Toddler ({toddlerCards.length})
              </button>
            </div>

            {loadingList ? (
              <p className="py-8 text-center text-sm font-bold text-slate-400">
                Memuat daftar konten...
              </p>
            ) : listKind === 'story' ? (
              stories.length === 0 ? (
                <p className="py-8 text-center text-sm font-semibold text-slate-500">
                  Belum ada cerita di database. Buka tab Generator AI untuk
                  membuat cerita baru!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {pagedStories.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-3.5 ${
                        item.isActive
                          ? 'border-sky-100 bg-sky-50/40'
                          : 'border-slate-200 bg-slate-50 opacity-65'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 font-display text-sm leading-snug font-bold text-[#2d3142] sm:text-base">
                          {item.illustration} {item.title}
                        </p>
                        <p className="line-clamp-1 text-xs font-semibold text-[#5c637a]">
                          {item.focus} · {item.questions.length} pertanyaan
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggle('story', item.id, Boolean(item.isActive))
                          }
                          aria-label={item.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white text-slate-600 shadow-xs hover:bg-slate-100"
                        >
                          {item.isActive ? (
                            <Eye className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <EyeOff className="h-4 w-4 text-slate-400" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete('story', item.id)}
                          aria-label="Hapus cerita"
                          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white text-rose-500 shadow-xs hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : listKind === 'toddler' ? (
              toddlerCards.length === 0 ? (
                <p className="py-8 text-center text-sm font-semibold text-slate-500">
                  Belum ada kartu toddler di database. Buka tab Generator AI
                  untuk membuat kartu baru!
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                  {pagedToddlerCards.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-2 rounded-2xl border-2 p-3 ${
                        item.isActive
                          ? 'border-amber-100 bg-amber-50/40'
                          : 'border-slate-200 bg-slate-50 opacity-65'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="text-3xl">{item.illustration}</span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-bold text-[#2d3142]">
                            {item.label}
                          </p>
                          <p className="text-[11px] font-bold text-amber-700 capitalize">
                            {item.category}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggle(
                              'toddler',
                              item.id,
                              Boolean(item.isActive)
                            )
                          }
                          aria-label={item.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-white shadow-sm hover:bg-slate-100"
                        >
                          {item.isActive ? (
                            <Eye className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete('toddler', item.id)}
                          aria-label="Hapus kartu"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-white text-rose-500 shadow-sm hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : listKind === 'sakamoto' ? (
              sakamotoProblems.length === 0 ? (
                <p className="py-8 text-center text-sm font-semibold text-slate-500">
                  Belum ada soal Sakamoto Math di database. Buka tab Generator AI
                  untuk membuat soal baru!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {pagedSakamoto.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-3.5 ${
                        item.isActive
                          ? 'border-teal-100 bg-teal-50/40'
                          : 'border-slate-200 bg-slate-50 opacity-65'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 font-display text-sm leading-snug font-bold text-[#2d3142] sm:text-base">
                          {item.illustration} {item.title}
                        </p>
                        <p className="line-clamp-2 text-xs font-semibold text-[#5c637a]">
                          {SAKAMOTO_CATEGORIES.find((c) => c.id === item.category)
                            ?.label ?? item.category}{' '}
                          · Level {item.difficulty} · {item.steps.length} langkah ·
                          Jawaban: {item.finalAnswer} {item.unit}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggle(
                              'sakamoto',
                              item.id,
                              Boolean(item.isActive)
                            )
                          }
                          aria-label={item.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white text-slate-600 shadow-xs hover:bg-slate-100"
                        >
                          {item.isActive ? (
                            <Eye className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <EyeOff className="h-4 w-4 text-slate-400" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete('sakamoto', item.id)}
                          aria-label="Hapus soal sakamoto"
                          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white text-rose-500 shadow-xs hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : barModels.length === 0 ? (
              <p className="py-8 text-center text-sm font-semibold text-slate-500">
                Belum ada soal Singapore Math di database. Buka tab Generator AI
                untuk membuat soal baru!
              </p>
            ) : (
              <div className="space-y-2.5">
                {pagedBarModels.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-3.5 ${
                      item.isActive
                        ? 'border-violet-100 bg-violet-50/40'
                        : 'border-slate-200 bg-slate-50 opacity-65'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 font-display text-sm leading-snug font-bold text-[#2d3142] sm:text-base">
                        {item.illustration} {item.title}
                      </p>
                      <p className="line-clamp-2 text-xs font-semibold text-[#5c637a]">
                        {BAR_MODEL_CATEGORIES.find((c) => c.id === item.category)
                          ?.label ?? item.category}{' '}
                        · Level {item.difficulty} · {item.steps.length} langkah ·
                        Jawaban: {item.finalAnswer} {item.unit}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggle(
                            'bar-model',
                            item.id,
                            Boolean(item.isActive)
                          )
                        }
                        aria-label={item.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white text-slate-600 shadow-xs hover:bg-slate-100"
                      >
                        {item.isActive ? (
                          <Eye className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-slate-400" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete('bar-model', item.id)}
                        aria-label="Hapus soal bar model"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white text-rose-500 shadow-xs hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loadingList && totalPages > 1 ? (
              <div className="mt-5 flex flex-col gap-3 border-t-2 border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-center text-xs font-bold text-[#5c637a] sm:text-left">
                  Menampilkan {startIdx + 1}–
                  {Math.min(startIdx + pageSize, activeTotal)} dari {activeTotal}{' '}
                  item · Halaman {safePage} / {totalPages}
                </p>
                <div className="flex items-center justify-center gap-1.5 sm:justify-end">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Halaman sebelumnya"
                    className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border-2 border-slate-200 bg-white px-3 font-display text-xs font-bold text-[#2d3142] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:h-9"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>
                  <span className="inline-flex h-10 items-center rounded-xl bg-slate-100 px-3 font-display text-xs font-bold text-[#2d3142] sm:hidden">
                    Hal {safePage} / {totalPages}
                  </span>
                  <div className="hidden items-center gap-1.5 sm:flex">
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                      (pageNum) => (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => setPage(pageNum)}
                          className={`h-9 min-w-[2.25rem] cursor-pointer rounded-xl px-2 font-display text-xs font-bold transition ${
                            pageNum === safePage
                              ? 'bg-[#2d3142] text-white shadow-xs'
                              : 'border-2 border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      )
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Halaman berikutnya"
                    className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border-2 border-slate-200 bg-white px-3 font-display text-xs font-bold text-[#2d3142] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:h-9"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : null}
          </section>
        )}
      </div>
    </main>
  );
}
