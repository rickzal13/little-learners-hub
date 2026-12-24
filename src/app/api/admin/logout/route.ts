import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  clearSessionCookie,
  deleteSessionByRawToken,
  SESSION_COOKIE_NAME,
} from '@/lib/server/auth';
import { requireSameOrigin } from '@/lib/server/http';

export async function POST(request: Request) {
  const csrfError = requireSameOrigin(request);
  if (csrfError) return csrfError;

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    try {
      await deleteSessionByRawToken(rawToken);
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  }

  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
