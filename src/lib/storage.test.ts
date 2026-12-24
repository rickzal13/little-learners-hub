import { describe, expect, it } from 'vitest';
import {
  createRestTimerState,
  formatRemainingTime,
  isValidRestTimerOption,
} from './storage';

describe('storage helpers', () => {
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
});
