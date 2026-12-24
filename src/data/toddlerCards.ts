import type { ToddlerCard } from '@/lib/types';

export const STATIC_TODDLER_CARDS: ToddlerCard[] = [
  // Hewan
  {
    id: 'toddler-hewan-01',
    category: 'hewan',
    label: 'Kucing',
    illustration: '🐱',
    audioText: 'Kucing! Meong, meong!',
    isActive: true,
  },
  {
    id: 'toddler-hewan-02',
    category: 'hewan',
    label: 'Gajah',
    illustration: '🐘',
    audioText: 'Gajah! Telinganya besar!',
    isActive: true,
  },
  {
    id: 'toddler-hewan-03',
    category: 'hewan',
    label: 'Bebek',
    illustration: '🦆',
    audioText: 'Bebek! Kwek, kwek, kwek!',
    isActive: true,
  },
  {
    id: 'toddler-hewan-04',
    category: 'hewan',
    label: 'Singa',
    illustration: '🦁',
    audioText: 'Singa! Roar, singa yang gagah!',
    isActive: true,
  },
  {
    id: 'toddler-hewan-05',
    category: 'hewan',
    label: 'Sapi',
    illustration: '🐮',
    audioText: 'Sapi! Moo, moo!',
    isActive: true,
  },
  {
    id: 'toddler-hewan-06',
    category: 'hewan',
    label: 'Kelinci',
    illustration: '🐰',
    audioText: 'Kelinci! Lompat, lompat!',
    isActive: true,
  },

  // Buah
  {
    id: 'toddler-buah-01',
    category: 'buah',
    label: 'Apel',
    illustration: '🍎',
    audioText: 'Apel! Warnanya merah dan manis!',
    isActive: true,
  },
  {
    id: 'toddler-buah-02',
    category: 'buah',
    label: 'Pisang',
    illustration: '🍌',
    audioText: 'Pisang! Warnanya kuning dan lembut!',
    isActive: true,
  },
  {
    id: 'toddler-buah-03',
    category: 'buah',
    label: 'Semangka',
    illustration: '🍉',
    audioText: 'Semangka! Segar sekali!',
    isActive: true,
  },
  {
    id: 'toddler-buah-04',
    category: 'buah',
    label: 'Jeruk',
    illustration: '🍊',
    audioText: 'Jeruk! Bulat dan segar!',
    isActive: true,
  },
  {
    id: 'toddler-buah-05',
    category: 'buah',
    label: 'Stroberi',
    illustration: '🍓',
    audioText: 'Stroberi! Kecil, merah, dan manis!',
    isActive: true,
  },
  {
    id: 'toddler-buah-06',
    category: 'buah',
    label: 'Anggur',
    illustration: '🍇',
    audioText: 'Anggur! Banyak sekali buahnya!',
    isActive: true,
  },

  // Kendaraan
  {
    id: 'toddler-kendaraan-01',
    category: 'kendaraan',
    label: 'Mobil',
    illustration: '🚗',
    audioText: 'Mobil! Tin tin, brmm!',
    isActive: true,
  },
  {
    id: 'toddler-kendaraan-02',
    category: 'kendaraan',
    label: 'Kereta',
    illustration: '🚂',
    audioText: 'Kereta! Tuut, tuut, gujes gujes!',
    isActive: true,
  },
  {
    id: 'toddler-kendaraan-03',
    category: 'kendaraan',
    label: 'Pesawat',
    illustration: '✈️',
    audioText: 'Pesawat! Terbang tinggi di langit!',
    isActive: true,
  },
  {
    id: 'toddler-kendaraan-04',
    category: 'kendaraan',
    label: 'Kapal',
    illustration: '🚢',
    audioText: 'Kapal! Berlayar di laut!',
    isActive: true,
  },
  {
    id: 'toddler-kendaraan-05',
    category: 'kendaraan',
    label: 'Sepeda',
    illustration: '🚲',
    audioText: 'Sepeda! Kring, kring!',
    isActive: true,
  },
  {
    id: 'toddler-kendaraan-06',
    category: 'kendaraan',
    label: 'Pemadam',
    illustration: '🚒',
    audioText: 'Mobil pemadam! Ngiung, ngiung!',
    isActive: true,
  },
];

export const TODDLER_CATEGORY_META: {
  id: string;
  label: string;
  emoji: string;
}[] = [
  { id: 'semua', label: 'Semua', emoji: '✨' },
  { id: 'hewan', label: 'Hewan', emoji: '🐱' },
  { id: 'buah', label: 'Buah', emoji: '🍎' },
  { id: 'kendaraan', label: 'Kendaraan', emoji: '🚗' },
];
