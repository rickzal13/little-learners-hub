import type { RestTimerOption, RestTimerState } from './types';

export const STORAGE_KEYS = {
  stars: 'mainfokus_kakak_stars',
  muted: 'mainfokus_sound_muted',
  restTimer: 'mainfokus_rest_timer',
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
