import { describe, expect, it } from 'vitest';
import {
  STICKER_COLLECTION,
  getNextSticker,
  getStickerProgress,
  getUnlockedStickers,
} from './stickers';

describe('stickers', () => {
  it('unlocks zero stickers at 0 stars and targets the first sticker', () => {
    expect(getUnlockedStickers(0)).toHaveLength(0);
    expect(getNextSticker(0)?.id).toBe(STICKER_COLLECTION[0].id);
  });

  it('unlocks stickers cumulatively as stars increase', () => {
    const unlockedAt6 = getUnlockedStickers(6);
    expect(unlockedAt6.map((s) => s.requiredStars)).toEqual([1, 3, 6]);
    expect(getNextSticker(6)?.requiredStars).toBe(10);
  });

  it('reports 100% progress once all stickers are unlocked', () => {
    const maxReq = STICKER_COLLECTION[STICKER_COLLECTION.length - 1].requiredStars;
    const progress = getStickerProgress(maxReq + 5);
    expect(progress.unlocked).toBe(STICKER_COLLECTION.length);
    expect(progress.next).toBeNull();
    expect(progress.progressPercent).toBe(100);
  });

  it('tracks decimal star progress accurately toward the first sticker', () => {
    expect(getStickerProgress(0.1).unlocked).toBe(0);
    expect(getStickerProgress(0.1).progressPercent).toBe(10);
    expect(getStickerProgress(0.9).unlocked).toBe(0);
    expect(getStickerProgress(0.9).progressPercent).toBe(90);
    expect(getStickerProgress(1.0).unlocked).toBe(1);
  });
});
