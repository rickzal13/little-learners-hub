import { z } from 'zod';
import { STATIC_STORY_CARDS } from '@/data/storyCards';
import { STATIC_TODDLER_CARDS } from '@/data/toddlerCards';
import type { StoryCard, ToddlerCard } from '@/lib/types';
import { getDb, isDatabaseConfigured } from './db';

export type DataSource = 'database' | 'fallback';

const storyQuestionSchema = z.object({
  id: z.number().int().positive(),
  question: z.string().min(1),
  answer: z.string().min(1),
});

interface StoryRow {
  id: string;
  age_group: string;
  focus: string;
  title: string;
  illustration: string;
  story: string;
  questions: unknown;
  is_active: boolean;
  created_at: Date | string;
}

interface ToddlerRow {
  id: string;
  category: string;
  label: string;
  illustration: string;
  audio_text: string | null;
  is_active: boolean;
  created_at: Date | string;
}

function mapStoryRow(row: StoryRow): StoryCard | null {
  const parsedQuestions = z.array(storyQuestionSchema).safeParse(row.questions);
  if (!parsedQuestions.success || parsedQuestions.data.length === 0) {
    return null;
  }

  return {
    id: row.id,
    ageGroup: row.age_group,
    focus: row.focus,
    title: row.title,
    illustration: row.illustration,
    story: row.story,
    questions: parsedQuestions.data,
    isActive: row.is_active,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

function mapToddlerRow(row: ToddlerRow): ToddlerCard {
  return {
    id: row.id,
    category: row.category,
    label: row.label,
    illustration: row.illustration,
    audioText: row.audio_text ?? row.label,
    isActive: row.is_active,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

export async function getActiveStoryCards(): Promise<{
  source: DataSource;
  items: StoryCard[];
}> {
  if (!isDatabaseConfigured()) {
    return { source: 'fallback', items: STATIC_STORY_CARDS };
  }

  try {
    const sql = getDb();
    const rows = await sql<StoryRow[]>`
      select id, age_group, focus, title, illustration, story, questions, is_active, created_at
      from public.story_cards
      where is_active = true
      order by created_at desc
    `;

    const mapped = rows
      .map(mapStoryRow)
      .filter((item): item is StoryCard => item !== null);

    if (mapped.length === 0) {
      return { source: 'fallback', items: STATIC_STORY_CARDS };
    }

    return { source: 'database', items: mapped };
  } catch (error) {
    console.warn('Falling back to static story cards:', error);
    return { source: 'fallback', items: STATIC_STORY_CARDS };
  }
}

export async function getActiveToddlerCards(category?: string): Promise<{
  source: DataSource;
  items: ToddlerCard[];
}> {
  const normalized = category?.trim().toLowerCase();
  const shouldFilter = Boolean(normalized && normalized !== 'semua');

  const filterFallback = () =>
    shouldFilter
      ? STATIC_TODDLER_CARDS.filter(
          (card) => card.category.toLowerCase() === normalized
        )
      : STATIC_TODDLER_CARDS;

  if (!isDatabaseConfigured()) {
    return { source: 'fallback', items: filterFallback() };
  }

  try {
    const sql = getDb();
    const rows = shouldFilter
      ? await sql<ToddlerRow[]>`
          select id, category, label, illustration, audio_text, is_active, created_at
          from public.toddler_cards
          where is_active = true and lower(category) = ${normalized ?? ''}
          order by created_at desc
        `
      : await sql<ToddlerRow[]>`
          select id, category, label, illustration, audio_text, is_active, created_at
          from public.toddler_cards
          where is_active = true
          order by created_at desc
        `;

    if (rows.length === 0 && !shouldFilter) {
      return { source: 'fallback', items: STATIC_TODDLER_CARDS };
    }

    return { source: 'database', items: rows.map(mapToddlerRow) };
  } catch (error) {
    console.warn('Falling back to static toddler cards:', error);
    return { source: 'fallback', items: filterFallback() };
  }
}
