import { connection, NextResponse } from 'next/server';
import { getAiProviderStatus } from '@/lib/server/aiProvider';
import { requireAdminUser } from '@/lib/server/auth';
import {
  getAdminBarModelProblems,
  getAdminSakamotoProblems,
} from '@/lib/server/contentRepo';
import { getDb, isDatabaseConfigured } from '@/lib/server/db';
import { jsonError } from '@/lib/server/http';

export async function GET() {
  await connection();
  const auth = await requireAdminUser();
  if (!auth.ok) return auth.response;

  if (!isDatabaseConfigured()) {
    return jsonError('DATABASE_URL belum dikonfigurasi.', 503, 'DB_NOT_CONFIGURED');
  }

  try {
    const sql = getDb();
    const [stories, toddlerCards, barModels, sakamotoProblems] = await Promise.all([
      sql`
        select id, age_group as "ageGroup", focus, title, illustration, story, questions, is_active as "isActive", created_at::text as "createdAt"
        from public.story_cards
        order by created_at desc
      `,
      sql`
        select id, category, label, illustration, audio_text as "audioText", is_active as "isActive", created_at::text as "createdAt"
        from public.toddler_cards
        order by created_at desc
      `,
      getAdminBarModelProblems(),
      getAdminSakamotoProblems(),
    ]);

    const aiStatus = getAiProviderStatus();

    return NextResponse.json(
      {
        dbConfigured: true,
        geminiConfigured: aiStatus.geminiConfigured,
        deepseekConfigured: aiStatus.deepseekConfigured,
        primaryProvider: aiStatus.primaryProvider,
        stories,
        toddlerCards,
        barModels,
        sakamotoProblems,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('Admin content fetch error:', error);
    return jsonError('Gagal memuat data konten dari database.', 500, 'DB_ERROR');
  }
}
