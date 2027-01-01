import type {
  RestTimerOption,
  RestTimerState,
  StarActivityEntry,
  StarActivityKind,
} from './types';

export const STORAGE_KEYS = {
  stars: 'mainfokus_kakak_stars',
  muted: 'mainfokus_sound_muted',
  restTimer: 'mainfokus_rest_timer',
  completedStories: 'mainfokus_completed_stories',
  completedBarModels: 'mainfokus_completed_bar_models',
  completedSakamoto: 'mainfokus_completed_sakamoto',
  starHistory: 'mainfokus_star_history',
} as const;

export const MAX_STAR_HISTORY_ITEMS = 100;

function hasStorage(): boolean {
  return (
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  );
}

export function roundStars(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.round(value * 10) / 10;
}

export function formatStars(value: number): string {
  const safe = roundStars(value);
  return Number.isInteger(safe) ? String(safe) : safe.toFixed(1);
}

export function readStars(): number {
  if (!hasStorage()) return 0;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.stars);
    const parsed = Number(raw);
    return roundStars(parsed);
  } catch {
    return 0;
  }
}

export function writeStars(stars: number): number {
  const safe = roundStars(stars);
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

export function readCompletedSakamoto(): string[] {
  return readStringIdList(STORAGE_KEYS.completedSakamoto);
}

export function writeCompletedSakamoto(ids: string[]): string[] {
  return writeStringIdList(STORAGE_KEYS.completedSakamoto, ids);
}

export function isValidStarActivityKind(val: unknown): val is StarActivityKind {
  return (
    val === 'story' ||
    val === 'bar-model' ||
    val === 'sakamoto' ||
    val === 'math' ||
    val === 'odd-one-out' ||
    val === 'memory'
  );
}

export function normalizeStarHistory(raw: unknown): StarActivityEntry[] {
  if (!Array.isArray(raw)) return [];
  const valid: StarActivityEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const candidate = item as Partial<StarActivityEntry>;
    const id = typeof candidate.id === 'string' ? candidate.id.trim() : '';
    const title =
      typeof candidate.title === 'string' ? candidate.title.trim() : '';
    const topic =
      typeof candidate.topic === 'string' ? candidate.topic.trim() : '';
    const emoji =
      typeof candidate.emoji === 'string' ? candidate.emoji.trim() : '';
    const completedAt =
      typeof candidate.completedAt === 'string'
        ? candidate.completedAt.trim()
        : '';
    const stars =
      typeof candidate.stars === 'number' ? roundStars(candidate.stars) : 0;

    if (
      !id ||
      !isValidStarActivityKind(candidate.kind) ||
      !title ||
      !topic ||
      !emoji ||
      !completedAt ||
      stars <= 0
    ) {
      continue;
    }

    const entry: StarActivityEntry = {
      id,
      kind: candidate.kind,
      title,
      topic,
      emoji,
      stars,
      completedAt,
    };
    if (typeof candidate.itemId === 'string' && candidate.itemId.trim()) {
      entry.itemId = candidate.itemId.trim();
    }
    valid.push(entry);
    if (valid.length >= MAX_STAR_HISTORY_ITEMS) break;
  }
  return valid;
}

export function readStarHistory(): StarActivityEntry[] {
  if (!hasStorage()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.starHistory);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return normalizeStarHistory(parsed);
  } catch {
    return [];
  }
}

export function writeStarHistory(
  entries: StarActivityEntry[]
): StarActivityEntry[] {
  const normalized = normalizeStarHistory(entries);
  if (!hasStorage()) return normalized;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.starHistory,
      JSON.stringify(normalized)
    );
  } catch {
    // Ignore storage quota errors
  }
  return normalized;
}
