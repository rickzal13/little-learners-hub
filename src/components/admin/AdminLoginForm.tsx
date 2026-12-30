'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { MainFokusLogo } from '@/components/StorybookDecorations';

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
          theme?: 'light' | 'dark' | 'auto';
        }
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

interface AdminLoginFormProps {
  turnstileSiteKey: string | null;
  dbConfigured: boolean;
}

export function AdminLoginForm({
  turnstileSiteKey,
  dbConfigured,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!turnstileSiteKey || !widgetRef.current) return;

    const renderWidget = () => {
      if (!window.turnstile || !widgetRef.current || widgetIdRef.current) return;
      widgetIdRef.current = window.turnstile.render(widgetRef.current, {
        sitekey: turnstileSiteKey,
        theme: 'light',
        callback: (token) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    if (window.turnstile) {
      renderWidget();
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-turnstile="true"]'
    );
    if (existingScript) {
      existingScript.addEventListener('load', renderWidget);
      return () => existingScript.removeEventListener('load', renderWidget);
    }

    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.dataset.turnstile = 'true';
    script.addEventListener('load', renderWidget);
    document.head.appendChild(script);
    return () => script.removeEventListener('load', renderWidget);
  }, [turnstileSiteKey]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier,
          password,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setError(data.error ?? 'Gagal masuk. Periksa kembali kredensial admin.');
        if (window.turnstile && widgetIdRef.current) {
          window.turnstile.reset(widgetIdRef.current);
          setTurnstileToken('');
        }
        return;
      }

      router.replace('/admin');
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="storybook-bg dot-pattern px-safe flex min-h-dvh flex-col items-center justify-center py-6">
      <div className="clay-card w-full max-w-md rounded-[2rem] border-2 border-white bg-white/95 p-5 sm:rounded-[2.25rem] sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <MainFokusLogo className="mb-3 h-14 w-14" />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 font-display text-xs font-bold text-amber-800">
            <ShieldCheck className="h-4 w-4 text-amber-600" />
            Portal Admin · Database Bersama
          </span>
          <h1 className="font-display mt-2.5 text-2xl font-bold text-[#2d3142]">
            Masuk Admin MainFokus
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#5c637a]">
            Gunakan akun super_admin yang sama dengan personal-growth-hub.
          </p>
        </div>

        {!dbConfigured ? (
          <div className="mb-4 rounded-2xl border-2 border-amber-200 bg-amber-50 p-3.5 text-xs font-bold text-amber-900">
            DATABASE_URL belum diset di environment ini. Isi DATABASE_URL yang
            sama dengan personal-growth-hub agar login admin &amp; generator AI
            aktif.
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-identifier"
              className="mb-1.5 block font-display text-sm font-bold text-[#2d3142]"
            >
              Username atau Email
            </label>
            <input
              id="admin-identifier"
              type="text"
              autoComplete="username"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="admin"
              className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-[#2d3142] focus:border-sky-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block font-display text-sm font-bold text-[#2d3142]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-[#2d3142] focus:border-sky-400 focus:bg-white focus:outline-none"
            />
          </div>

          {turnstileSiteKey ? (
            <div className="flex justify-center pt-1">
              <div ref={widgetRef} />
            </div>
          ) : (
            <p className="rounded-xl bg-slate-100 px-3 py-2 text-center text-xs font-semibold text-slate-500">
              CAPTCHA Turnstile nonaktif di dev (isi NEXT_PUBLIC_TURNSTILE_SITE_KEY &amp; TURNSTILE_SECRET_KEY di produksi).
            </p>
          )}

          {error ? (
            <p className="rounded-2xl bg-rose-50 px-4 py-2.5 text-center text-sm font-bold text-rose-600">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={
              submitting ||
              (Boolean(turnstileSiteKey) && !turnstileToken)
            }
            className="clay-button flex w-full cursor-pointer items-center justify-center gap-2 rounded-3xl border-b-[6px] border-sky-600 bg-gradient-to-b from-sky-300 to-sky-400 px-5 py-3.5 font-display text-base font-bold text-sky-950 shadow-md disabled:cursor-not-allowed disabled:opacity-55"
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Memeriksa...
              </>
            ) : (
              <>
                <Lock className="h-5 w-5" />
                Masuk ke Panel AI
              </>
            )}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-sky-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke MainFokus
          </Link>
        </div>
      </div>
    </main>
  );
}
