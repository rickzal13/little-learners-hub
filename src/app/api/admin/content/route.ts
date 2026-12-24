import { connection, NextResponse } from 'next/server';
import { requireAdminUser } from '@/lib/server/auth';
import { getDb, isDatabaseConfigured } from '@/lib/server/db';
import { isGeminiConfigured } from '@/lib/server/gemini';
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
    const [stories, toddlerCards] = await Promise.all([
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
    ]);

    return NextResponse.json(
      {
        dbConfigured: true,
        geminiConfigured: isGeminiConfigured(),
        stories,
        toddlerCards,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('Admin content fetch error:', error);
    return jsonError('Gagal memuat data konten dari database.', 500, 'DB_ERROR');
  }
}
