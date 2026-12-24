import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { getServerAdminUser } from '@/lib/server/auth';
import { isGeminiConfigured } from '@/lib/server/gemini';

export const metadata: Metadata = {
  title: 'Admin AI — MainFokus',
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminContent() {
  await connection();
  const user = await getServerAdminUser();
  if (!user) {
    redirect('/admin-login');
  }

  return (
    <AdminDashboard
      user={user}
      initialGeminiConfigured={isGeminiConfigured()}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="storybook-bg flex min-h-dvh items-center justify-center p-6 font-display text-lg font-bold text-[#2d3142]">
          Memeriksa sesi admin...
        </main>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
