'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BookOpen,
  Database,
  Eye,
  EyeOff,
  Home,
  Layers,
  Loader2,
  LogOut,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { MainFokusLogo } from '@/components/StorybookDecorations';
import type { AuthUser, StoryCard, ToddlerCard } from '@/lib/types';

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

interface AdminDashboardProps {
  user: AuthUser;
  initialGeminiConfigured: boolean;
}

export function AdminDashboard({
  user,
  initialGeminiConfigured,
}: AdminDashboardProps) {
  const router = useRouter();
  const [kind, setKind] = useState<'story' | 'toddler'>('story');
  const [storyCategory, setStoryCategory] = useState(STORY_CATEGORIES[0].id);
  const [toddlerCategory, setToddlerCategory] =
    useState<(typeof TODDLER_CATEGORIES)[number]['id']>('hewan');
  const [count, setCount] = useState(1);

  const [stories, setStories] = useState<StoryCard[]>([]);
  const [toddlerCards, setToddlerCards] = useState<ToddlerCard[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState(
    initialGeminiConfigured
  );
  const [statusMsg, setStatusMsg] = useState<{
    tone: 'ok' | 'error';
    text: string;
  } | null>(null);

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
        stories?: StoryCard[];
        toddlerCards?: ToddlerCard[];
      };
      if (typeof data.geminiConfigured === 'boolean') {
        setGeminiConfigured(data.geminiConfigured);
      }
      setStories(data.stories ?? []);
      setToddlerCards(data.toddlerCards ?? []);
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
          stories?: StoryCard[];
          toddlerCards?: ToddlerCard[];
        };
        if (!active) return;
        if (typeof data.geminiConfigured === 'boolean') {
          setGeminiConfigured(data.geminiConfigured);
        }
        setStories(data.stories ?? []);
        setToddlerCards(data.toddlerCards ?? []);
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleSelectKind = (next: 'story' | 'toddler') => {
    setKind(next);
    setCount(next === 'story' ? 1 : 3);
    setStatusMsg(null);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          kind === 'story'
            ? { kind: 'story', category: storyCategory, count }
            : { kind: 'toddler', category: toddlerCategory, count }
        ),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        inserted?: unknown[];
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
      setStatusMsg({
        tone: 'ok',
        text: `Berhasil menambahkan ${added} ${kind === 'story' ? 'cerita' : 'kartu toddler'} baru lewat AI (${data.modelUsed ?? 'Gemini'})!`,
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
    type: 'story' | 'toddler',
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

  const handleDelete = async (type: 'story' | 'toddler', id: string) => {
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

  return (
    <main className="storybook-bg dot-pattern min-h-dvh pb-14">
      {/* Header */}
      <header className="pt-safe mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 pb-4 sm:px-6">
        <div className="flex items-center gap-3">
          <MainFokusLogo className="h-11 w-11" />
          <div>
            <h1 className="font-display text-xl font-bold text-[#2d3142]">
              Admin AI MainFokus
            </h1>
            <p className="text-xs font-bold text-[#5c637a]">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-1.5 rounded-2xl border-2 border-white bg-white/95 px-3.5 font-display text-sm font-bold text-[#2d3142] shadow-sm hover:bg-slate-50"
          >
            <Home className="h-4 w-4" />
            Beranda
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-rose-200 bg-rose-50 px-3.5 font-display text-sm font-bold text-rose-700 hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 sm:px-6">
        {/* Status pills */}
        <div className="flex flex-wrap gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-extrabold text-emerald-800">
            <Database className="h-3.5 w-3.5" />
            Database Bersama Terhubung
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

        {/* AI Generator Card (NO manual CRUD forms) */}
        <section className="clay-card rounded-[2.25rem] border-4 border-white bg-white/95 p-6 sm:p-8">
          <div className="mb-5">
            <h2 className="font-display text-2xl font-bold text-[#2d3142]">
              Generate Konten Baru dengan AI
            </h2>
            <p className="text-sm font-semibold text-[#5c637a]">
              Cukup pilih jenis &amp; kategori — AI akan membuat kartu baru dan
              langsung menyimpannya ke database.
            </p>
          </div>

          {/* Type switch */}
          <div className="mb-5 grid grid-cols-2 gap-3 rounded-3xl bg-slate-100 p-1.5">
            <button
              type="button"
              onClick={() => handleSelectKind('story')}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 font-display text-base font-bold transition ${
                kind === 'story'
                  ? 'bg-sky-400 text-sky-950 shadow-sm'
                  : 'text-slate-600 hover:bg-white/70'
              }`}
            >
              <BookOpen className="h-5 w-5" />
              Cerita Anak
            </button>
            <button
              type="button"
              onClick={() => handleSelectKind('toddler')}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 font-display text-base font-bold transition ${
                kind === 'toddler'
                  ? 'bg-amber-300 text-amber-950 shadow-sm'
                  : 'text-slate-600 hover:bg-white/70'
              }`}
            >
              <Layers className="h-5 w-5" />
              Kartu Toddler
            </button>
          </div>

          {/* Category chips */}
          <div className="mb-5">
            <p className="mb-2 font-display text-sm font-bold text-[#2d3142]">
              Pilih Kategori:
            </p>
            {kind === 'story' ? (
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
            ) : (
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
            )}
          </div>

          {/* Count & Generate Button */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-bold text-[#2d3142]">
                Jumlah:
              </span>
              {(kind === 'story' ? [1, 2, 3] : [3, 4, 5]).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCount(n)}
                  className={`h-10 w-10 cursor-pointer rounded-xl font-display text-sm font-bold transition ${
                    count === n
                      ? 'bg-[#2d3142] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={generating || !geminiConfigured}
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
                  Generate dengan AI
                </>
              )}
            </button>
          </div>

          {statusMsg ? (
            <p
              className={`mt-4 rounded-2xl px-4 py-3 text-sm font-bold ${
                statusMsg.tone === 'ok'
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {statusMsg.text}
            </p>
          ) : null}
        </section>

        {/* Existing Generated Items (toggle active / delete only) */}
        <section className="clay-card rounded-[2.25rem] border-4 border-white bg-white/95 p-6">
          <h2 className="font-display mb-4 text-xl font-bold text-[#2d3142]">
            {kind === 'story'
              ? `Daftar Cerita Anak (${stories.length})`
              : `Daftar Kartu Toddler (${toddlerCards.length})`}
          </h2>

          {loadingList ? (
            <p className="py-6 text-center text-sm font-bold text-slate-400">
              Memuat daftar konten...
            </p>
          ) : kind === 'story' ? (
            stories.length === 0 ? (
              <p className="py-6 text-center text-sm font-semibold text-slate-500">
                Belum ada cerita di database. Pilih kategori lalu klik Generate
                dengan AI!
              </p>
            ) : (
              <div className="space-y-2.5">
                {stories.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-3.5 ${
                      item.isActive
                        ? 'border-sky-100 bg-sky-50/40'
                        : 'border-slate-200 bg-slate-50 opacity-65'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-base font-bold text-[#2d3142]">
                        {item.illustration} {item.title}
                      </p>
                      <p className="truncate text-xs font-semibold text-[#5c637a]">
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
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white text-slate-600 shadow-sm hover:bg-slate-100"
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
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white text-rose-500 shadow-sm hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : toddlerCards.length === 0 ? (
            <p className="py-6 text-center text-sm font-semibold text-slate-500">
              Belum ada kartu toddler di database. Pilih kategori lalu klik
              Generate dengan AI!
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
              {toddlerCards.map((item) => (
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
                        handleToggle('toddler', item.id, Boolean(item.isActive))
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
          )}
        </section>
      </div>
    </main>
  );
}
