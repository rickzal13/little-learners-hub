import crypto from 'node:crypto';
import type { Sql } from 'postgres';

export const MAX_FAILED_ATTEMPTS = 5;
export const WINDOW_MS = 15 * 60 * 1000;
export const LOCKOUT_MS = 15 * 60 * 1000;

export const DUMMY_SCRYPT_HASH =
  'scrypt:00112233445566778899aabbccddeeff:' + '00'.repeat(64);

export function hashAttemptKey(kind: 'ip' | 'user', value: string): string {
  const normalized = value.trim().toLowerCase() || 'unknown';
  return `${kind}:${crypto.createHash('sha256').update(normalized).digest('hex')}`;
}

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return 'unknown';
}

export interface LockoutStatus {
  locked: boolean;
  retryAfterSeconds: number;
}

export function evaluateLockout(
  rows: Array<{ locked_until: string | null }>,
  nowMs: number = Date.now()
): LockoutStatus {
  let maxRemainingMs = 0;
  for (const row of rows) {
    if (!row.locked_until) continue;
    const untilMs = new Date(row.locked_until).getTime();
    if (Number.isFinite(untilMs) && untilMs > nowMs) {
      maxRemainingMs = Math.max(maxRemainingMs, untilMs - nowMs);
    }
  }
  if (maxRemainingMs <= 0) {
    return { locked: false, retryAfterSeconds: 0 };
  }
  return {
    locked: true,
    retryAfterSeconds: Math.max(1, Math.ceil(maxRemainingMs / 1000)),
  };
}

export async function checkAdminLoginLockout(
  sql: Sql,
  attemptKeys: string[]
): Promise<LockoutStatus> {
  if (attemptKeys.length === 0) return { locked: false, retryAfterSeconds: 0 };
  const rows = await sql<Array<{ locked_until: string | null }>>`
    select locked_until::text as locked_until
    from public.admin_login_attempts
    where attempt_key = any(${attemptKeys})
  `;
  return evaluateLockout(rows);
}

export async function recordFailedAdminLogin(
  sql: Sql,
  attemptKeys: string[],
  nowMs: number = Date.now()
): Promise<LockoutStatus> {
  const nowIso = new Date(nowMs).toISOString();
  const windowCutoffIso = new Date(nowMs - WINDOW_MS).toISOString();
  const lockUntilIso = new Date(nowMs + LOCKOUT_MS).toISOString();

  let maxRemainingMs = 0;

  for (const key of attemptKeys) {
    const rows = await sql<Array<{ failed_count: number; locked_until: string | null }>>`
      insert into public.admin_login_attempts (
        attempt_key, failed_count, window_started_at, locked_until, updated_at
      )
      values (${key}, 1, ${nowIso}, null, ${nowIso})
      on conflict (attempt_key) do update set
        failed_count = case
          when public.admin_login_attempts.window_started_at < ${windowCutoffIso} then 1
          else public.admin_login_attempts.failed_count + 1
        end,
        window_started_at = case
          when public.admin_login_attempts.window_started_at < ${windowCutoffIso} then ${nowIso}
          else public.admin_login_attempts.window_started_at
        end,
        locked_until = case
          when (
            case
              when public.admin_login_attempts.window_started_at < ${windowCutoffIso} then 1
              else public.admin_login_attempts.failed_count + 1
            end
          ) >= ${MAX_FAILED_ATTEMPTS} then ${lockUntilIso}
          else null
        end,
        updated_at = ${nowIso}
      returning failed_count, locked_until::text as locked_until
    `;

    const lockedUntil = rows[0]?.locked_until;
    if (lockedUntil) {
      const remaining = new Date(lockedUntil).getTime() - nowMs;
      if (remaining > maxRemainingMs) maxRemainingMs = remaining;
    }
  }

  return maxRemainingMs > 0
    ? { locked: true, retryAfterSeconds: Math.max(1, Math.ceil(maxRemainingMs / 1000)) }
    : { locked: false, retryAfterSeconds: 0 };
}

export async function clearAdminLoginAttempts(
  sql: Sql,
  attemptKeys: string[]
): Promise<void> {
  if (attemptKeys.length === 0) return;
  await sql`
    delete from public.admin_login_attempts
    where attempt_key = any(${attemptKeys})
  `;
}

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp: string
): Promise<{ ok: boolean; message?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    // Allow local dev without Turnstile keys; enforce whenever TURNSTILE_SECRET_KEY is configured.
    return { ok: true };
  }

  if (!token || !token.trim()) {
    return {
      ok: false,
      message: 'Harap selesaikan verifikasi CAPTCHA terlebih dahulu.',
    };
  }

  try {
    const form = new URLSearchParams();
    form.set('secret', secret);
    form.set('response', token.trim());
    if (remoteIp && remoteIp !== 'unknown') {
      form.set('remoteip', remoteIp);
    }

    const res = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
      }
    );

    if (!res.ok) {
      return { ok: false, message: 'Gagal memverifikasi CAPTCHA.' };
    }

    const payload = (await res.json()) as { success?: boolean };
    if (!payload.success) {
      return {
        ok: false,
        message: 'Verifikasi CAPTCHA tidak valid atau kedaluwarsa.',
      };
    }

    return { ok: true };
  } catch {
    return { ok: false, message: 'Tidak dapat menghubungi layanan CAPTCHA.' };
  }
}
