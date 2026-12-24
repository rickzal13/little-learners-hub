import crypto from 'node:crypto';
import { cache } from 'react';
import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import type { AuthUser } from '@/lib/types';
import { getDb, isDatabaseConfigured } from './db';
import { jsonError } from './http';

export const SESSION_COOKIE_NAME = 'mainfokus_session';

const SCRYPT_KEYLEN = 64;
const DEFAULT_SESSION_TTL_DAYS = 30;

function getSessionTtlMs(): number {
  const raw = Number(process.env.SESSION_TTL_DAYS);
  const days =
    Number.isFinite(raw) && raw >= 1 && raw <= 365
      ? Math.floor(raw)
      : DEFAULT_SESSION_TTL_DAYS;
  return days * 24 * 60 * 60 * 1000;
}

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function scryptAsync(
  password: string,
  salt: string,
  keylen: number
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, keylen, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

export async function verifyPassword(
  password: string,
  storedHash: string | null | undefined
): Promise<boolean> {
  if (!storedHash) return false;

  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;

  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (expectedBuf.length !== SCRYPT_KEYLEN) return false;

  const derivedBuf = await scryptAsync(password, salt, SCRYPT_KEYLEN);
  return crypto.timingSafeEqual(expectedBuf, derivedBuf);
}

export function setSessionCookie(res: NextResponse, rawToken: string): void {
  const maxAgeSeconds = Math.floor(getSessionTtlMs() / 1000);
  res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeSeconds,
    secure: process.env.NODE_ENV === 'production',
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
    secure: process.env.NODE_ENV === 'production',
  });
}

export async function createSession(
  userId: string
): Promise<{ rawToken: string; expiresAt: Date }> {
  const sql = getDb();
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + getSessionTtlMs());

  await sql`
    insert into public.sessions (user_id, token_hash, expires_at)
    values (${userId}, ${tokenHash}, ${expiresAt.toISOString()})
  `;

  return { rawToken, expiresAt };
}

export async function deleteSessionByRawToken(rawToken: string): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const sql = getDb();
  const tokenHash = hashToken(rawToken);
  await sql`delete from public.sessions where token_hash = ${tokenHash}`;
}

interface RawSessionUserRow {
  id: string;
  username?: string;
  email: string;
  role: string;
}

export const getServerAdminUser = cache(async (): Promise<AuthUser | null> => {
  if (!isDatabaseConfigured()) return null;

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  try {
    const sql = getDb();
    const tokenHash = hashToken(rawToken);
    const rows = await sql<RawSessionUserRow[]>`
      select u.id, u.email, u.role
      from public.sessions s
      inner join public.users u on u.id = s.user_id
      where s.token_hash = ${tokenHash}
        and s.expires_at > now()
        and u.role = 'super_admin'
      limit 1
    `;
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      email: row.email,
      role: row.role,
    };
  } catch (error) {
    console.error('Failed to validate admin session:', error);
    return null;
  }
});

export async function requireAdminUser(): Promise<
  { ok: true; user: AuthUser } | { ok: false; response: NextResponse }
> {
  const user = await getServerAdminUser();
  if (!user) {
    return {
      ok: false,
      response: jsonError('Silakan login sebagai admin terlebih dahulu.', 401, 'UNAUTHORIZED'),
    };
  }
  return { ok: true, user };
}
