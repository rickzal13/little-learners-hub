import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  barModelCategorySchema,
  barModelDifficultySchema,
} from '@/lib/barModelSchema';
import {
  sakamotoCategorySchema,
  sakamotoDifficultySchema,
} from '@/lib/sakamotoSchema';
import { runStructuredAi } from '@/lib/server/aiProvider';
import { requireAdminUser } from '@/lib/server/auth';
import { generateBarModelProblemsBatch } from '@/lib/server/barModelGenerator';
import { generateSakamotoProblemsBatch } from '@/lib/server/sakamotoGenerator';
import { getDb, getPostgresErrorCode, isDatabaseConfigured } from '@/lib/server/db';
import { DeepSeekApiError } from '@/lib/server/deepseek';
import { GeminiApiError } from '@/lib/server/gemini';
import { jsonError, readJsonBody, requireSameOrigin } from '@/lib/server/http';

const providerPreferenceSchema = z
  .enum(['auto', 'deepseek', 'gemini'])
  .default('auto');

const generateRequestSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('story'),
    category: z.string().trim().min(2).max(80),
    count: z.number().int().min(1).max(3).default(1),
    provider: providerPreferenceSchema,
  }),
  z.object({
    kind: z.literal('toddler'),
    category: z.enum(['hewan', 'buah', 'kendaraan', 'warna', 'benda']),
    count: z.number().int().min(1).max(5).default(3),
    provider: providerPreferenceSchema,
  }),
  z.object({
    kind: z.literal('bar-model'),
    category: barModelCategorySchema,
    difficulty: barModelDifficultySchema.default('dasar'),
    count: z.number().int().min(1).max(3).default(1),
    provider: providerPreferenceSchema,
  }),
  z.object({
    kind: z.literal('sakamoto'),
    category: sakamotoCategorySchema,
    difficulty: sakamotoDifficultySchema.default('dasar'),
    count: z.number().int().min(1).max(3).default(1),
    provider: providerPreferenceSchema,
  }),
]);

const storyBatchSchema = z.object({
  items: z
    .array(
      z.object({
        title: z.string().trim().min(3).max(120),
        illustration: z.string().trim().min(1).max(40),
        story: z.string().trim().min(20).max(600),
        questions: z
          .array(
            z.object({
              id: z.number().int().min(1).max(5),
              question: z.string().trim().min(5).max(200),
              answer: z.string().trim().min(3).max(200),
            })
          )
          .length(3),
      })
    )
    .min(1)
    .max(3),
});

const toddlerBatchSchema = z.object({
  items: z
    .array(
      z.object({
        label: z.string().trim().min(2).max(40),
        illustration: z.string().trim().min(1).max(20),
        audioText: z.string().trim().min(3).max(160),
      })
    )
    .min(1)
    .max(5),
});

const STORY_JSON_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          illustration: { type: 'string' },
          story: { type: 'string' },
          questions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'integer' },
                question: { type: 'string' },
                answer: { type: 'string' },
              },
              required: ['id', 'question', 'answer'],
            },
          },
        },
        required: ['title', 'illustration', 'story', 'questions'],
      },
    },
  },
  required: ['items'],
};

const TODDLER_JSON_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          illustration: { type: 'string' },
          audioText: { type: 'string' },
        },
        required: ['label', 'illustration', 'audioText'],
      },
    },
  },
  required: ['items'],
};

export async function POST(request: Request) {
  const csrfError = requireSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdminUser();
  if (!auth.ok) return auth.response;

  if (!isDatabaseConfigured()) {
    return jsonError('DATABASE_URL belum dikonfigurasi.', 503, 'DB_NOT_CONFIGURED');
  }

  const bodyResult = await readJsonBody(request);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = generateRequestSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? 'Pilihan kategori tidak valid.',
      400,
      'VALIDATION_ERROR'
    );
  }

  try {
    const sql = getDb();

    if (parsed.data.kind === 'story') {
      const existingRows = await sql<Array<{ title: string }>>`
        select title from public.story_cards order by created_at desc limit 40
      `;
      const existingTitles = existingRows.map((r) => r.title).join(', ');

      const aiResult = await runStructuredAi({
        provider: parsed.data.provider,
        systemInstruction:
          'Kamu adalah penulis cerita anak Indonesia yang hangat, edukatif, dan mudah dipahami pembaca pemula. Semua output harus dalam Bahasa Indonesia alami tanpa unsur kekerasan atau ketakutan.',
        input: [
          `Buatkan ${parsed.data.count} kartu cerita pendek bertema/fokus: "${parsed.data.category}".`,
          'Aturan:',
          '- Judul singkat (maks 5 kata), menarik untuk anak.',
          '- illustration: tepat 2–3 emoji yang menggambarkan cerita.',
          '- story: 2–3 kalimat pendek, jelas, ada hubungan sebab-akibat.',
          '- questions: tepat 3 pertanyaan pemahaman dengan id 1, 2, 3 dan jawaban singkat.',
          existingTitles
            ? `- Jangan mengulang judul yang sudah ada: ${existingTitles}.`
            : '',
        ]
          .filter(Boolean)
          .join('\n'),
        jsonSchema: STORY_JSON_SCHEMA,
        validator: storyBatchSchema,
      });

      const inserted = [];
      for (const item of aiResult.data.items) {
        const [row] = await sql`
          insert into public.story_cards (age_group, focus, title, illustration, story, questions, is_active)
          values (
            '6-8',
            ${parsed.data.category},
            ${item.title},
            ${item.illustration},
            ${item.story},
            ${sql.json(item.questions)},
            true
          )
          returning id, age_group as "ageGroup", focus, title, illustration, story, questions, is_active as "isActive", created_at::text as "createdAt"
        `;
        if (row) inserted.push(row);
      }

      return NextResponse.json({
        kind: 'story',
        inserted,
        providerUsed: aiResult.providerUsed,
        modelUsed: aiResult.modelUsed,
        fellBack: aiResult.fellBack,
      });
    }

    if (parsed.data.kind === 'bar-model') {
      let existingTitles: string[] = [];
      try {
        const existingRows = await sql<Array<{ title: string }>>`
          select title from public.bar_model_problems order by created_at desc limit 40
        `;
        existingTitles = existingRows.map((r) => r.title);
      } catch (err) {
        if (getPostgresErrorCode(err) !== '42P01') throw err;
      }

      const aiResult = await generateBarModelProblemsBatch({
        category: parsed.data.category,
        difficulty: parsed.data.difficulty,
        count: parsed.data.count,
        existingTitles,
        provider: parsed.data.provider,
      });

      const inserted = [];
      for (const item of aiResult.items) {
        const cleanBars = JSON.parse(JSON.stringify(item.bars));
        const cleanSteps = JSON.parse(JSON.stringify(item.steps));
        const [row] = await sql`
          insert into public.bar_model_problems (
            title,
            category,
            difficulty,
            illustration,
            story,
            unit,
            bars,
            difference_label,
            difference_value,
            steps,
            final_answer,
            parent_tip,
            is_active
          )
          values (
            ${item.title},
            ${item.category},
            ${item.difficulty},
            ${item.illustration},
            ${item.story},
            ${item.unit},
            ${sql.json(cleanBars)},
            ${item.differenceLabel ?? null},
            ${item.differenceValue ?? null},
            ${sql.json(cleanSteps)},
            ${item.finalAnswer},
            ${item.parentTip},
            true
          )
          returning
            id,
            title,
            category,
            difficulty,
            illustration,
            story,
            unit,
            bars,
            difference_label as "differenceLabel",
            difference_value as "differenceValue",
            steps,
            final_answer as "finalAnswer",
            parent_tip as "parentTip",
            is_active as "isActive",
            created_at::text as "createdAt"
        `;
        if (row) inserted.push(row);
      }

      return NextResponse.json({
        kind: 'bar-model',
        inserted,
        providerUsed: aiResult.providerUsed,
        modelUsed: aiResult.modelUsed,
        fellBack: aiResult.fellBack,
      });
    }

    if (parsed.data.kind === 'sakamoto') {
      let existingTitles: string[] = [];
      try {
        const existingRows = await sql<Array<{ title: string }>>`
          select title from public.sakamoto_problems order by created_at desc limit 40
        `;
        existingTitles = existingRows.map((r) => r.title);
      } catch (err) {
        if (getPostgresErrorCode(err) !== '42P01') throw err;
      }

      const aiResult = await generateSakamotoProblemsBatch({
        category: parsed.data.category,
        difficulty: parsed.data.difficulty,
        count: parsed.data.count,
        existingTitles,
        provider: parsed.data.provider,
      });

      const inserted = [];
      for (const item of aiResult.items) {
        const cleanFacts = JSON.parse(JSON.stringify(item.graspFacts));
        const cleanDiagram = JSON.parse(JSON.stringify(item.diagram));
        const cleanSteps = JSON.parse(JSON.stringify(item.steps));
        const [row] = await sql`
          insert into public.sakamoto_problems (
            title,
            category,
            difficulty,
            illustration,
            story,
            unit,
            grasp_facts,
            diagram,
            steps,
            final_answer,
            parent_tip,
            is_active
          )
          values (
            ${item.title},
            ${item.category},
            ${item.difficulty},
            ${item.illustration},
            ${item.story},
            ${item.unit},
            ${sql.json(cleanFacts)},
            ${sql.json(cleanDiagram)},
            ${sql.json(cleanSteps)},
            ${item.finalAnswer},
            ${item.parentTip},
            true
          )
          returning
            id,
            title,
            category,
            difficulty,
            illustration,
            story,
            unit,
            grasp_facts as "graspFacts",
            diagram,
            steps,
            final_answer as "finalAnswer",
            parent_tip as "parentTip",
            is_active as "isActive",
            created_at::text as "createdAt"
        `;
        if (row) inserted.push(row);
      }

      return NextResponse.json({
        kind: 'sakamoto',
        inserted,
        providerUsed: aiResult.providerUsed,
        modelUsed: aiResult.modelUsed,
        fellBack: aiResult.fellBack,
      });
    }

    // Toddler cards generation
    const existingRows = await sql<Array<{ label: string }>>`
      select label from public.toddler_cards
      where lower(category) = lower(${parsed.data.category})
      limit 60
    `;
    const existingLabels = existingRows.map((r) => r.label).join(', ');

    const aiResult = await runStructuredAi({
      provider: parsed.data.provider,
      systemInstruction:
        'Kamu adalah pembuat flashcard kosakata balita (toddler) dalam Bahasa Indonesia yang ceria dan sangat sederhana.',
      input: [
        `Buatkan ${parsed.data.count} kartu toddler baru untuk kategori "${parsed.data.category}".`,
        'Aturan:',
        '- label: tepat 1 kata benda/warna umum Bahasa Indonesia (contoh: Kucing, Apel, Mobil, Merah).',
        '- illustration: tepat 1 emoji yang sangat jelas dan sesuai.',
        '- audioText: frasa pendek ceria untuk dibacakan dengan suara (contoh: "Kucing! Meong, meong!").',
        existingLabels
          ? `- Jangan duplikasi label yang sudah ada: ${existingLabels}.`
          : '',
      ]
        .filter(Boolean)
        .join('\n'),
      jsonSchema: TODDLER_JSON_SCHEMA,
      validator: toddlerBatchSchema,
    });

    const inserted = [];
    for (const item of aiResult.data.items) {
      const [row] = await sql`
        insert into public.toddler_cards (category, label, illustration, audio_text, is_active)
        values (
          ${parsed.data.category},
          ${item.label},
          ${item.illustration},
          ${item.audioText},
          true
        )
        returning id, category, label, illustration, audio_text as "audioText", is_active as "isActive", created_at::text as "createdAt"
      `;
      if (row) inserted.push(row);
    }

    return NextResponse.json({
      kind: 'toddler',
      inserted,
      providerUsed: aiResult.providerUsed,
      modelUsed: aiResult.modelUsed,
      fellBack: aiResult.fellBack,
    });
  } catch (error) {
    if (error instanceof DeepSeekApiError || error instanceof GeminiApiError) {
      return jsonError(error.message, error.status, error.code);
    }
    console.error('AI generate error:', error);
    return jsonError('Gagal menghasilkan konten AI.', 500, 'INTERNAL_ERROR');
  }
}
