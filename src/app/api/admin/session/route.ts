import { connection, NextResponse } from 'next/server';
import { getAiProviderStatus } from '@/lib/server/aiProvider';
import { getServerAdminUser } from '@/lib/server/auth';
import { isDatabaseConfigured } from '@/lib/server/db';

export async function GET() {
  await connection();
  const user = await getServerAdminUser();
  const aiStatus = getAiProviderStatus();

  return NextResponse.json(
    {
      authenticated: Boolean(user),
      user,
      dbConfigured: isDatabaseConfigured(),
      geminiConfigured: aiStatus.geminiConfigured,
      deepseekConfigured: aiStatus.deepseekConfigured,
      primaryProvider: aiStatus.primaryProvider,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
