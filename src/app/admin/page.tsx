import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { getAiProviderStatus } from '@/lib/server/aiProvider';
import { getServerAdminUser } from '@/lib/server/auth';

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

  const aiStatus = getAiProviderStatus();

  return (
    <AdminDashboard
      user={user}
      initialGeminiConfigured={aiStatus.geminiConfigured}
      initialDeepseekConfigured={aiStatus.deepseekConfigured}
      initialPrimaryProvider={aiStatus.primaryProvider}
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
