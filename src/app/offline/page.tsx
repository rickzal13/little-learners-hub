import Link from 'next/link';
import { Home, WifiOff } from 'lucide-react';
import { MainFokusLogo } from '@/components/StorybookDecorations';

export default function OfflinePage() {
  return (
    <main className="storybook-bg dot-pattern flex min-h-dvh items-center justify-center p-6 text-center">
      <div className="clay-card flex max-w-md flex-col items-center gap-4 rounded-[2.25rem] border-4 border-white bg-white/95 p-8">
        <MainFokusLogo className="h-14 w-14" />
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <WifiOff className="h-7 w-7" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#2d3142]">
          Sedang Offline
        </h1>
        <p className="text-sm font-semibold text-[#5c637a]">
          Tidak ada koneksi internet saat ini, tapi kartu &amp; permainan yang
          sudah tersimpan tetap bisa dimainkan.
        </p>
        <Link
          href="/"
          className="font-display inline-flex items-center gap-2 rounded-3xl border-b-[6px] border-sky-600 bg-sky-400 px-6 py-3 font-bold text-sky-950 shadow-md"
        >
          <Home className="h-5 w-5" />
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}
