import { describe, expect, it } from 'vitest';
import { evaluateLockout, hashAttemptKey } from './loginSecurity';

describe('loginSecurity helpers', () => {
  it('hashes attempt keys deterministically without storing raw values', () => {
    const h1 = hashAttemptKey('user', ' Admin ');
    const h2 = hashAttemptKey('user', 'admin');
    expect(h1).toBe(h2);
    expect(h1.startsWith('user:')).toBe(true);
    expect(h1).not.toContain('admin');
  });

  it('evaluates lockout state based on future locked_until timestamps', () => {
    const now = 1_700_000_000_000;
    expect(evaluateLockout([{ locked_until: null }], now)).toEqual({
      locked: false,
      retryAfterSeconds: 0,
    });

    const past = new Date(now - 5_000).toISOString();
    expect(evaluateLockout([{ locked_until: past }], now)).toEqual({
      locked: false,
      retryAfterSeconds: 0,
    });

    const future = new Date(now + 90_000).toISOString();
    expect(evaluateLockout([{ locked_until: future }], now)).toEqual({
      locked: true,
      retryAfterSeconds: 90,
    });
  });
});
