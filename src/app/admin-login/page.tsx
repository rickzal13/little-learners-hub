import { Suspense } from 'react';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';
import { isDatabaseConfigured } from '@/lib/server/db';

export const metadata: Metadata = {
  title: 'Admin Sign In — MainFokus',
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminLoginContent() {
  await connection();
  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || null;

  return (
    <AdminLoginForm
      turnstileSiteKey={turnstileSiteKey}
      dbConfigured={isDatabaseConfigured()}
    />
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <main className="storybook-bg flex min-h-dvh items-center justify-center p-6 font-display text-lg font-bold text-[#2d3142]">
          Memuat halaman admin...
        </main>
      }
    >
      <AdminLoginContent />
    </Suspense>
  );
}
