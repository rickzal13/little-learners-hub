import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createSession,
  setSessionCookie,
  verifyPassword,
} from '@/lib/server/auth';
import { getDb, isDatabaseConfigured } from '@/lib/server/db';
import { jsonError, readJsonBody, requireSameOrigin } from '@/lib/server/http';
import {
  checkAdminLoginLockout,
  clearAdminLoginAttempts,
  DUMMY_SCRYPT_HASH,
  extractClientIp,
  hashAttemptKey,
  recordFailedAdminLogin,
  verifyTurnstileToken,
} from '@/lib/server/loginSecurity';

const adminLoginSchema = z.object({
  identifier: z.string().trim().min(1, 'Masukkan username atau email admin.'),
  password: z.string().min(1, 'Masukkan password admin.'),
  turnstileToken: z.string().optional(),
});

interface AdminUserRow {
  id: string;
  username: string;
  email: string;
  role: string;
  password_hash: string | null;
}

function lockedResponse(retryAfterSeconds: number): NextResponse {
  const mins = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  const res = NextResponse.json(
    {
      error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${mins} menit.`,
      code: 'RATE_LIMITED',
      retryAfterSeconds,
    },
    { status: 429 }
  );
  res.headers.set('Retry-After', String(retryAfterSeconds));
  return res;
}

export async function POST(request: Request) {
  const csrfError = requireSameOrigin(request);
  if (csrfError) return csrfError;

  if (!isDatabaseConfigured()) {
    return jsonError(
      'DATABASE_URL belum dikonfigurasi. Hubungkan ke database bersama personal-growth-hub terlebih dahulu.',
      503,
      'DB_NOT_CONFIGURED'
    );
  }

  const bodyResult = await readJsonBody(request);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminLoginSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? 'Data login tidak valid.',
      400,
      'VALIDATION_ERROR'
    );
  }

  const { identifier, password, turnstileToken } = parsed.data;
  const clientIp = extractClientIp(request);
  const attemptKeys = [
    hashAttemptKey('ip', clientIp),
    hashAttemptKey('user', identifier),
  ];

  try {
    const sql = getDb();

    const lockout = await checkAdminLoginLockout(sql, attemptKeys);
    if (lockout.locked) {
      return lockedResponse(lockout.retryAfterSeconds);
    }

    const captcha = await verifyTurnstileToken(turnstileToken, clientIp);
    if (!captcha.ok) {
      return jsonError(
        captcha.message ?? 'Verifikasi CAPTCHA gagal.',
        403,
        'CAPTCHA_FAILED'
      );
    }

    const rows = await sql<AdminUserRow[]>`
      select id, username, email, role, password_hash
      from public.users
      where lower(username) = lower(${identifier})
         or lower(email) = lower(${identifier})
      limit 1
    `;

    const row = rows[0];
    if (!row || row.role !== 'super_admin' || !row.password_hash) {
      await verifyPassword(password, DUMMY_SCRYPT_HASH);
      const nextLockout = await recordFailedAdminLogin(sql, attemptKeys);
      if (nextLockout.locked) {
        return lockedResponse(nextLockout.retryAfterSeconds);
      }
      return jsonError(
        'Username/email atau password tidak sesuai.',
        401,
        'INVALID_CREDENTIALS'
      );
    }

    const valid = await verifyPassword(password, row.password_hash);
    if (!valid) {
      const nextLockout = await recordFailedAdminLogin(sql, attemptKeys);
      if (nextLockout.locked) {
        return lockedResponse(nextLockout.retryAfterSeconds);
      }
      return jsonError(
        'Username/email atau password tidak sesuai.',
        401,
        'INVALID_CREDENTIALS'
      );
    }

    await clearAdminLoginAttempts(sql, attemptKeys);

    const { rawToken } = await createSession(row.id);
    const response = NextResponse.json(
      {
        user: {
          id: row.id,
          email: row.email,
          role: row.role,
        },
      },
      { status: 200 }
    );
    setSessionCookie(response, rawToken);
    return response;
  } catch (error) {
    console.error('Admin login error:', error);
    return jsonError('Gagal login saat ini.', 500, 'INTERNAL_ERROR');
  }
}
