import type { RestTimerOption, RestTimerState } from './types';

export const STORAGE_KEYS = {
  stars: 'mainfokus_kakak_stars',
  muted: 'mainfokus_sound_muted',
  restTimer: 'mainfokus_rest_timer',
  completedStories: 'mainfokus_completed_stories',
  completedBarModels: 'mainfokus_completed_bar_models',
} as const;

function hasStorage(): boolean {
  return (
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  );
}

export function readStars(): number {
  if (!hasStorage()) return 0;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.stars);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

export function writeStars(stars: number): number {
  const safe = Number.isFinite(stars) && stars > 0 ? Math.floor(stars) : 0;
  if (!hasStorage()) return safe;
  try {
    window.localStorage.setItem(STORAGE_KEYS.stars, String(safe));
  } catch {
    // Ignore storage quota errors
  }
  return safe;
}

export function readMuted(): boolean {
  if (!hasStorage()) return false;
  try {
    return window.localStorage.getItem(STORAGE_KEYS.muted) === '1';
  } catch {
    return false;
  }
}

export function writeMuted(muted: boolean): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.muted, muted ? '1' : '0');
  } catch {
    // Ignore storage quota errors
  }
}

export function isValidRestTimerOption(val: unknown): val is RestTimerOption {
  return val === 0 || val === 10 || val === 15 || val === 20;
}

export function readRestTimer(): RestTimerState {
  if (!hasStorage()) return { durationMinutes: 0, endsAt: null };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.restTimer);
    if (!raw) return { durationMinutes: 0, endsAt: null };
    const parsed = JSON.parse(raw) as Partial<RestTimerState>;
    const durationMinutes = isValidRestTimerOption(parsed.durationMinutes)
      ? parsed.durationMinutes
      : 0;
    const endsAt =
      typeof parsed.endsAt === 'number' && Number.isFinite(parsed.endsAt)
        ? parsed.endsAt
        : null;
    return { durationMinutes, endsAt };
  } catch {
    return { durationMinutes: 0, endsAt: null };
  }
}

export function writeRestTimer(state: RestTimerState): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.restTimer, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function createRestTimerState(
  durationMinutes: RestTimerOption,
  nowMs: number = Date.now()
): RestTimerState {
  if (durationMinutes === 0) {
    return { durationMinutes: 0, endsAt: null };
  }
  return {
    durationMinutes,
    endsAt: nowMs + durationMinutes * 60 * 1000,
  };
}

export function formatRemainingTime(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function normalizeIdList(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  const seen = new Set<string>();
  for (const raw of ids) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (trimmed.length > 0) {
      seen.add(trimmed);
    }
  }
  return Array.from(seen);
}

export function readStringIdList(key: string): string[] {
  if (!hasStorage()) return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return normalizeIdList(parsed);
  } catch {
    return [];
  }
}

export function writeStringIdList(key: string, ids: string[]): string[] {
  const normalized = normalizeIdList(ids);
  if (!hasStorage()) return normalized;
  try {
    window.localStorage.setItem(key, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors
  }
  return normalized;
}

export function readCompletedStories(): string[] {
  return readStringIdList(STORAGE_KEYS.completedStories);
}

export function writeCompletedStories(ids: string[]): string[] {
  return writeStringIdList(STORAGE_KEYS.completedStories, ids);
}

export function readCompletedBarModels(): string[] {
  return readStringIdList(STORAGE_KEYS.completedBarModels);
}

export function writeCompletedBarModels(ids: string[]): string[] {
  return writeStringIdList(STORAGE_KEYS.completedBarModels, ids);
}
