import { connection, NextResponse } from 'next/server';
import { getServerAdminUser } from '@/lib/server/auth';
import { isDatabaseConfigured } from '@/lib/server/db';
import { isGeminiConfigured } from '@/lib/server/gemini';

export async function GET() {
  await connection();
  const user = await getServerAdminUser();
  return NextResponse.json(
    {
      authenticated: Boolean(user),
      user,
      dbConfigured: isDatabaseConfigured(),
      geminiConfigured: isGeminiConfigured(),
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
