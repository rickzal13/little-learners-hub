import type { Metadata, Viewport } from 'next';
import { Fredoka, Nunito } from 'next/font/google';
import { AppProvider } from '@/components/AppProvider';
import { OfflineBanner } from '@/components/OfflineBanner';
import { ParentalGateModal } from '@/components/ParentalGateModal';
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister';
import { SleepyOverlay } from '@/components/SleepyOverlay';
import './globals.css';

const fredoka = Fredoka({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-fredoka',
  display: 'swap',
});

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-nunito',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'MainFokus — Belajar & Bermain Sehat untuk Anak',
  description:
    'Aplikasi web belajar interaktif yang tenang dan menyenangkan untuk kategori Anak dan Toddler.',
  applicationName: 'MainFokus',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'MainFokus',
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#fffbf2',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${fredoka.variable} ${nunito.variable}`}
    >
      <body className="min-h-dvh bg-[#fffbf2] text-[#2d3142] antialiased selection:bg-amber-200 selection:text-[#2d3142]">
        <AppProvider>
          {children}
          <SleepyOverlay />
          <ParentalGateModal />
          <OfflineBanner />
        </AppProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
