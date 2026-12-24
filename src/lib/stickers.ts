import type { StickerItem } from './types';

export const STICKER_COLLECTION: StickerItem[] = [
  {
    id: 'sticker-star-spark',
    name: 'Penjelajah Baru',
    emoji: '🌟',
    requiredStars: 1,
    colorClass: 'from-amber-100 to-yellow-200 border-amber-300',
    description: 'Bintang pertamamu di MainFokus!',
  },
  {
    id: 'sticker-rocket',
    name: 'Pilot Roket',
    emoji: '🚀',
    requiredStars: 3,
    colorClass: 'from-sky-100 to-blue-200 border-sky-300',
    description: 'Kumpulkan 3 bintang.',
  },
  {
    id: 'sticker-owl',
    name: 'Burung Hantu Cerdas',
    emoji: '🦉',
    requiredStars: 6,
    colorClass: 'from-emerald-100 to-mint-200 border-emerald-300',
    description: 'Kumpulkan 6 bintang.',
  },
  {
    id: 'sticker-dino',
    name: 'Dino Pemberani',
    emoji: '🦖',
    requiredStars: 10,
    colorClass: 'from-lime-100 to-emerald-200 border-lime-300',
    description: 'Kumpulkan 10 bintang.',
  },
  {
    id: 'sticker-unicorn',
    name: 'Unicorn Pelangi',
    emoji: '🦄',
    requiredStars: 15,
    colorClass: 'from-pink-100 to-purple-200 border-pink-300',
    description: 'Kumpulkan 15 bintang.',
  },
  {
    id: 'sticker-astronaut',
    name: 'Astronot Hebat',
    emoji: '🧑‍🚀',
    requiredStars: 20,
    colorClass: 'from-indigo-100 to-sky-200 border-indigo-300',
    description: 'Kumpulkan 20 bintang.',
  },
  {
    id: 'sticker-trophy',
    name: 'Juara Fokus',
    emoji: '🏆',
    requiredStars: 30,
    colorClass: 'from-yellow-100 to-orange-200 border-amber-400',
    description: 'Kumpulkan 30 bintang.',
  },
  {
    id: 'sticker-crown',
    name: 'Mahkota Bintang',
    emoji: '👑',
    requiredStars: 50,
    colorClass: 'from-amber-100 to-rose-200 border-rose-300',
    description: 'Kumpulkan 50 bintang.',
  },
];

export function getUnlockedStickers(totalStars: number): StickerItem[] {
  return STICKER_COLLECTION.filter((item) => totalStars >= item.requiredStars);
}

export function getNextSticker(totalStars: number): StickerItem | null {
  return (
    STICKER_COLLECTION.find((item) => totalStars < item.requiredStars) ?? null
  );
}

export function getStickerProgress(totalStars: number): {
  unlocked: number;
  total: number;
  next: StickerItem | null;
  progressPercent: number;
} {
  const unlocked = getUnlockedStickers(totalStars).length;
  const total = STICKER_COLLECTION.length;
  const next = getNextSticker(totalStars);
  if (!next) {
    return { unlocked, total, next: null, progressPercent: 100 };
  }
  const previousReq =
    [...STICKER_COLLECTION]
      .reverse()
      .find((item) => totalStars >= item.requiredStars)?.requiredStars ?? 0;
  const span = Math.max(1, next.requiredStars - previousReq);
  const current = Math.max(0, totalStars - previousReq);
  return {
    unlocked,
    total,
    next,
    progressPercent: Math.min(100, Math.round((current / span) * 100)),
  };
}
