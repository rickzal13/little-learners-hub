import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminUser } from '@/lib/server/auth';
import { getDb, isDatabaseConfigured } from '@/lib/server/db';
import { jsonError, readJsonBody, requireSameOrigin } from '@/lib/server/http';

const toggleSchema = z.object({
  isActive: z.boolean(),
});

const uuidSchema = z.string().uuid('ID tidak valid.');

function isValidContentType(
  type: string
): type is 'story' | 'toddler' | 'bar-model' | 'sakamoto' {
  return (
    type === 'story' ||
    type === 'toddler' ||
    type === 'bar-model' ||
    type === 'sakamoto'
  );
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const csrfError = requireSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdminUser();
  if (!auth.ok) return auth.response;

  if (!isDatabaseConfigured()) {
    return jsonError('DATABASE_URL belum dikonfigurasi.', 503, 'DB_NOT_CONFIGURED');
  }

  const { type, id } = await context.params;
  if (!isValidContentType(type)) {
    return jsonError('Tipe konten tidak valid.', 400, 'INVALID_TYPE');
  }
  if (!uuidSchema.safeParse(id).success) {
    return jsonError('Format ID tidak valid.', 400, 'INVALID_ID');
  }

  const bodyResult = await readJsonBody(request);
  if (!bodyResult.ok) return bodyResult.response;
  const parsed = toggleSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return jsonError('Payload isActive tidak valid.', 400, 'VALIDATION_ERROR');
  }

  try {
    const sql = getDb();
    const updated =
      type === 'story'
        ? await sql`
            update public.story_cards
            set is_active = ${parsed.data.isActive}
            where id = ${id}
            returning id, is_active as "isActive"
          `
        : type === 'bar-model'
          ? await sql`
              update public.bar_model_problems
              set is_active = ${parsed.data.isActive}
              where id = ${id}
              returning id, is_active as "isActive"
            `
          : type === 'sakamoto'
            ? await sql`
                update public.sakamoto_problems
                set is_active = ${parsed.data.isActive}
                where id = ${id}
                returning id, is_active as "isActive"
              `
            : await sql`
                update public.toddler_cards
                set is_active = ${parsed.data.isActive}
                where id = ${id}
                returning id, is_active as "isActive"
              `;

    if (updated.length === 0) {
      return jsonError('Konten tidak ditemukan.', 404, 'NOT_FOUND');
    }

    return NextResponse.json({ item: updated[0] });
  } catch (error) {
    console.error('Admin toggle error:', error);
    return jsonError('Gagal memperbarui status konten.', 500, 'DB_ERROR');
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const csrfError = requireSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdminUser();
  if (!auth.ok) return auth.response;

  if (!isDatabaseConfigured()) {
    return jsonError('DATABASE_URL belum dikonfigurasi.', 503, 'DB_NOT_CONFIGURED');
  }

  const { type, id } = await context.params;
  if (!isValidContentType(type)) {
    return jsonError('Tipe konten tidak valid.', 400, 'INVALID_TYPE');
  }
  if (!uuidSchema.safeParse(id).success) {
    return jsonError('Format ID tidak valid.', 400, 'INVALID_ID');
  }

  try {
    const sql = getDb();
    const deleted =
      type === 'story'
        ? await sql`delete from public.story_cards where id = ${id} returning id`
        : type === 'bar-model'
          ? await sql`delete from public.bar_model_problems where id = ${id} returning id`
          : type === 'sakamoto'
            ? await sql`delete from public.sakamoto_problems where id = ${id} returning id`
            : await sql`delete from public.toddler_cards where id = ${id} returning id`;

    if (deleted.length === 0) {
      return jsonError('Konten tidak ditemukan.', 404, 'NOT_FOUND');
    }

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error('Admin delete error:', error);
    return jsonError('Gagal menghapus konten.', 500, 'DB_ERROR');
  }
}
