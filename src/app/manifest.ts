import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MainFokus — Belajar & Bermain Sehat',
    short_name: 'MainFokus',
    description:
      'Aplikasi web belajar interaktif yang tenang dan menyenangkan untuk Anak dan Toddler.',
    start_url: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#fffbf2',
    theme_color: '#fffbf2',
    lang: 'id',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
    ],
  };
}
