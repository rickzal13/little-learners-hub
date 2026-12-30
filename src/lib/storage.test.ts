import { afterEach, describe, expect, it } from 'vitest';
import {
  STORAGE_KEYS,
  createRestTimerState,
  formatRemainingTime,
  isValidRestTimerOption,
  readCompletedBarModels,
  readCompletedStories,
  writeCompletedBarModels,
  writeCompletedStories,
} from './storage';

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
});
