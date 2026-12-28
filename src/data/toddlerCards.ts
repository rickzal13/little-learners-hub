import type { ToddlerCard } from '@/lib/types';

export const STATIC_TODDLER_CARDS: ToddlerCard[] = [
  // Hewan
  {
    id: 'toddler-hewan-01',
    category: 'hewan',
    label: 'Kucing',
    illustration: '🐱',
    audioText: 'Kucing! Meong, meong!',
    audioUrl: '/audio/cards/toddler-hewan-01.mp3',
    isActive: true,
  },
  {
    id: 'toddler-hewan-02',
    category: 'hewan',
    label: 'Gajah',
    illustration: '🐘',
    audioText: 'Gajah! Telinganya besar!',
    audioUrl: '/audio/cards/toddler-hewan-02.mp3',
    isActive: true,
  },
  {
    id: 'toddler-hewan-03',
    category: 'hewan',
    label: 'Bebek',
    illustration: '🦆',
    audioText: 'Bebek! Kwek, kwek, kwek!',
    audioUrl: '/audio/cards/toddler-hewan-03.mp3',
    isActive: true,
  },
  {
    id: 'toddler-hewan-04',
    category: 'hewan',
    label: 'Singa',
    illustration: '🦁',
    audioText: 'Singa! Roar, singa yang gagah!',
    audioUrl: '/audio/cards/toddler-hewan-04.mp3',
    isActive: true,
  },
  {
    id: 'toddler-hewan-05',
    category: 'hewan',
    label: 'Sapi',
    illustration: '🐮',
    audioText: 'Sapi! Moo, moo!',
    audioUrl: '/audio/cards/toddler-hewan-05.mp3',
    isActive: true,
  },
  {
    id: 'toddler-hewan-06',
    category: 'hewan',
    label: 'Kelinci',
    illustration: '🐰',
    audioText: 'Kelinci! Lompat, lompat!',
    audioUrl: '/audio/cards/toddler-hewan-06.mp3',
    isActive: true,
  },

  // Buah
  {
    id: 'toddler-buah-01',
    category: 'buah',
    label: 'Apel',
    illustration: '🍎',
    audioText: 'Apel! Warnanya merah dan manis!',
    audioUrl: '/audio/cards/toddler-buah-01.mp3',
    isActive: true,
  },
  {
    id: 'toddler-buah-02',
    category: 'buah',
    label: 'Pisang',
    illustration: '🍌',
    audioText: 'Pisang! Warnanya kuning dan lembut!',
    audioUrl: '/audio/cards/toddler-buah-02.mp3',
    isActive: true,
  },
  {
    id: 'toddler-buah-03',
    category: 'buah',
    label: 'Semangka',
    illustration: '🍉',
    audioText: 'Semangka! Segar sekali!',
    audioUrl: '/audio/cards/toddler-buah-03.mp3',
    isActive: true,
  },
  {
    id: 'toddler-buah-04',
    category: 'buah',
    label: 'Jeruk',
    illustration: '🍊',
    audioText: 'Jeruk! Bulat dan segar!',
    audioUrl: '/audio/cards/toddler-buah-04.mp3',
    isActive: true,
  },
  {
    id: 'toddler-buah-05',
    category: 'buah',
    label: 'Stroberi',
    illustration: '🍓',
    audioText: 'Stroberi! Kecil, merah, dan manis!',
    audioUrl: '/audio/cards/toddler-buah-05.mp3',
    isActive: true,
  },
  {
    id: 'toddler-buah-06',
    category: 'buah',
    label: 'Anggur',
    illustration: '🍇',
    audioText: 'Anggur! Banyak sekali buahnya!',
    audioUrl: '/audio/cards/toddler-buah-06.mp3',
    isActive: true,
  },

  // Kendaraan
  {
    id: 'toddler-kendaraan-01',
    category: 'kendaraan',
    label: 'Mobil',
    illustration: '🚗',
    audioText: 'Mobil! Tin tin, brmm!',
    audioUrl: '/audio/cards/toddler-kendaraan-01.mp3',
    isActive: true,
  },
  {
    id: 'toddler-kendaraan-02',
    category: 'kendaraan',
    label: 'Kereta',
    illustration: '🚂',
    audioText: 'Kereta! Tuut, tuut, gujes gujes!',
    audioUrl: '/audio/cards/toddler-kendaraan-02.mp3',
    isActive: true,
  },
  {
    id: 'toddler-kendaraan-03',
    category: 'kendaraan',
    label: 'Pesawat',
    illustration: '✈️',
    audioText: 'Pesawat! Terbang tinggi di langit!',
    audioUrl: '/audio/cards/toddler-kendaraan-03.mp3',
    isActive: true,
  },
  {
    id: 'toddler-kendaraan-04',
    category: 'kendaraan',
    label: 'Kapal',
    illustration: '🚢',
    audioText: 'Kapal! Berlayar di laut!',
    audioUrl: '/audio/cards/toddler-kendaraan-04.mp3',
    isActive: true,
  },
  {
    id: 'toddler-kendaraan-05',
    category: 'kendaraan',
    label: 'Sepeda',
    illustration: '🚲',
    audioText: 'Sepeda! Kring, kring!',
    audioUrl: '/audio/cards/toddler-kendaraan-05.mp3',
    isActive: true,
  },
  {
    id: 'toddler-kendaraan-06',
    category: 'kendaraan',
    label: 'Pemadam',
    illustration: '🚒',
    audioText: 'Mobil pemadam! Ngiung, ngiung!',
    audioUrl: '/audio/cards/toddler-kendaraan-06.mp3',
    isActive: true,
  },
];

const CARD_AUDIO_BY_LABEL = new Map(
  STATIC_TODDLER_CARDS.map((card) => [
    `${card.category.toLowerCase()}:${card.label.toLowerCase()}`,
    card.audioUrl,
  ])
);

const PEEKABOO_AUDIO_BY_LABEL = new Map(
  STATIC_TODDLER_CARDS.filter((card) => card.category === 'hewan').map(
    (card) => [card.label.toLowerCase(), `/audio/peekaboo/${card.id}.mp3`]
  )
);

export function resolveToddlerCardAudioUrl(card: ToddlerCard): string | undefined {
  if (card.audioUrl) return card.audioUrl;
  return CARD_AUDIO_BY_LABEL.get(
    `${card.category.toLowerCase()}:${card.label.toLowerCase()}`
  );
}

export function resolvePeekabooAudioUrl(card: ToddlerCard): string | undefined {
  return PEEKABOO_AUDIO_BY_LABEL.get(card.label.toLowerCase());
}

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
