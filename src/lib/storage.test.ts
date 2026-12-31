import { afterEach, describe, expect, it } from 'vitest';
import {
  MAX_STAR_HISTORY_ITEMS,
  STORAGE_KEYS,
  createRestTimerState,
  formatRemainingTime,
  formatStars,
  isValidRestTimerOption,
  readCompletedBarModels,
  readCompletedStories,
  readStarHistory,
  readStars,
  roundStars,
  writeCompletedBarModels,
  writeCompletedStories,
  writeStarHistory,
  writeStars,
} from './storage';
import type { StarActivityEntry } from './types';

function installMockLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { localStorage: mockStorage },
  });
  return mockStorage;
}

describe('storage helpers', () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  it('validates allowed rest timer options', () => {
    expect(isValidRestTimerOption(0)).toBe(true);
    expect(isValidRestTimerOption(10)).toBe(true);
    expect(isValidRestTimerOption(15)).toBe(true);
    expect(isValidRestTimerOption(20)).toBe(true);
    expect(isValidRestTimerOption(5)).toBe(false);
    expect(isValidRestTimerOption('10')).toBe(false);
  });

  it('creates rest timer state with accurate future end timestamp', () => {
    const now = 1_700_000_000_000;
    expect(createRestTimerState(0, now)).toEqual({
      durationMinutes: 0,
      endsAt: null,
    });
    expect(createRestTimerState(10, now)).toEqual({
      durationMinutes: 10,
      endsAt: now + 600_000,
    });
  });

  it('formats remaining milliseconds as mm:ss', () => {
    expect(formatRemainingTime(0)).toBe('00:00');
    expect(formatRemainingTime(65_000)).toBe('01:05');
    expect(formatRemainingTime(600_000)).toBe('10:00');
  });

  it('deduplicates, trims, resets, and handles malformed JSON for completed IDs', () => {
    const storage = installMockLocalStorage();

    expect(
      writeCompletedStories([' story-01 ', 'story-01', '', 'story-02'])
    ).toEqual(['story-01', 'story-02']);
    expect(readCompletedStories()).toEqual(['story-01', 'story-02']);

    expect(writeCompletedStories([])).toEqual([]);
    expect(readCompletedStories()).toEqual([]);

    expect(
      writeCompletedBarModels(['bm-01', ' bm-02 ', 'bm-01'])
    ).toEqual(['bm-01', 'bm-02']);
    expect(readCompletedBarModels()).toEqual(['bm-01', 'bm-02']);

    storage.setItem(STORAGE_KEYS.completedStories, '{bad-json');
    expect(readCompletedStories()).toEqual([]);

    storage.setItem(STORAGE_KEYS.completedBarModels, '"not-an-array"');
    expect(readCompletedBarModels()).toEqual([]);
  });

  it('persists, filters invalid entries, caps, and resets star history', () => {
    const storage = installMockLocalStorage();
    const validEntry: StarActivityEntry = {
      id: 'story-1',
      kind: 'story',
      title: 'Miko & Tanaman Tomat',
      topic: 'Sebab-Akibat & Pemahaman Alur',
      emoji: '🪴🍅',
      stars: 1,
      completedAt: '2026-12-30T10:00:00.000Z',
      itemId: 'story-01',
    };

    const invalidEntries = [
      { id: '', kind: 'story', title: 'Kosong', topic: 'A', emoji: '⭐', stars: 1, completedAt: '2026-12-30T10:00:00.000Z' },
      { id: 'bad-kind', kind: 'unknown', title: 'Salah', topic: 'A', emoji: '⭐', stars: 1, completedAt: '2026-12-30T10:00:00.000Z' },
      { id: 'zero-stars', kind: 'math', title: 'Nol', topic: 'A', emoji: '🚀', stars: 0, completedAt: '2026-12-30T10:00:00.000Z' },
      null,
    ] as unknown as StarActivityEntry[];

    expect(writeStarHistory([validEntry, ...invalidEntries])).toEqual([
      validEntry,
    ]);
    expect(readStarHistory()).toEqual([validEntry]);

    const manyEntries: StarActivityEntry[] = Array.from(
      { length: MAX_STAR_HISTORY_ITEMS + 15 },
      (_, idx) => ({
        ...validEntry,
        id: `item-${idx}`,
        title: `Cerita ${idx}`,
      })
    );
    expect(writeStarHistory(manyEntries)).toHaveLength(MAX_STAR_HISTORY_ITEMS);
    expect(readStarHistory()).toHaveLength(MAX_STAR_HISTORY_ITEMS);

    storage.setItem(STORAGE_KEYS.starHistory, '{broken');
    expect(readStarHistory()).toEqual([]);

    expect(writeStarHistory([])).toEqual([]);
    expect(readStarHistory()).toEqual([]);
  });

  it('rounds and formats tenth-star rewards accurately (10 x 0.1 = 1)', () => {
    installMockLocalStorage();

    expect(roundStars(0.1 + 0.2)).toBe(0.3);
    expect(formatStars(0)).toBe('0');
    expect(formatStars(0.1)).toBe('0.1');
    expect(formatStars(0.30000000000000004)).toBe('0.3');
    expect(formatStars(1)).toBe('1');
    expect(formatStars(1.0)).toBe('1');
    expect(formatStars(2.5)).toBe('2.5');

    let total = 0;
    for (let i = 0; i < 10; i += 1) {
      total = writeStars(roundStars(total + 0.1));
    }
    expect(total).toBe(1);
    expect(readStars()).toBe(1);

    const decimalEntry: StarActivityEntry = {
      id: 'mem-1',
      kind: 'memory',
      title: 'Kartu Kembar',
      topic: 'Mode Gambar · 6 Kartu · Solo',
      emoji: '🃏',
      stars: 0.1,
      completedAt: '2026-12-31T07:00:00.000Z',
    };
    expect(writeStarHistory([decimalEntry])).toEqual([decimalEntry]);
    expect(readStarHistory()[0]?.stars).toBe(0.1);
  });
});
