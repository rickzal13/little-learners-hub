import { z } from 'zod';
import { STATIC_BAR_MODEL_PROBLEMS } from '@/data/barModelProblems';
import { STATIC_SAKAMOTO_PROBLEMS } from '@/data/sakamotoProblems';
import { STATIC_STORY_CARDS } from '@/data/storyCards';
import { STATIC_TODDLER_CARDS } from '@/data/toddlerCards';
import {
  barModelProblemSchema,
  validateBarModelProblemIntegrity,
} from '@/lib/barModelSchema';
import {
  sakamotoProblemSchema,
  validateSakamotoProblemIntegrity,
} from '@/lib/sakamotoSchema';
import type {
  BarModelProblem,
  SakamotoProblem,
  StoryCard,
  ToddlerCard,
} from '@/lib/types';
import { getDb, getPostgresErrorCode, isDatabaseConfigured } from './db';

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

export interface BarModelRow {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  illustration: string;
  story: string;
  unit: string;
  bars: unknown;
  difference_label: string | null;
  difference_value: number | null;
  steps: unknown;
  final_answer: number;
  parent_tip: string;
  is_active: boolean;
  created_at: Date | string;
}

function parseJsonColumn(value: unknown): unknown {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }
  return value;
}

export function mapBarModelRow(
  row: BarModelRow,
  options?: { validateIntegrity?: boolean }
): BarModelProblem | null {
  const validateIntegrity = options?.validateIntegrity ?? true;
  const parsedBars = parseJsonColumn(row.bars);
  const parsedSteps = parseJsonColumn(row.steps);

  if (
    !Array.isArray(parsedBars) ||
    !Array.isArray(parsedSteps) ||
    !parsedBars.every((bar) => bar !== null && typeof bar === 'object') ||
    !parsedSteps.every((step) => step !== null && typeof step === 'object')
  ) {
    return null;
  }

  const differenceLabel = row.difference_label?.trim()
    ? row.difference_label.trim()
    : undefined;
  const differenceValue =
    differenceLabel !== undefined
      ? row.difference_value
      : row.difference_value ?? undefined;

  const candidate = {
    id: String(row.id),
    title: row.title,
    category: row.category,
    difficulty: row.difficulty,
    illustration: row.illustration,
    story: row.story,
    unit: row.unit,
    bars: parsedBars,
    differenceLabel,
    differenceValue,
    steps: parsedSteps,
    finalAnswer: row.final_answer,
    parentTip: row.parent_tip,
    isActive: row.is_active,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };

  if (!validateIntegrity) {
    return candidate as BarModelProblem;
  }

  const parsed = barModelProblemSchema.safeParse(candidate);
  if (!parsed.success) {
    return null;
  }

  const integrity = validateBarModelProblemIntegrity(parsed.data);
  if (!integrity.valid) {
    return null;
  }

  return parsed.data;
}

export function mapStoryRow(row: StoryRow): StoryCard | null {
  const parsedQuestions = z
    .array(storyQuestionSchema)
    .safeParse(parseJsonColumn(row.questions));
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

export async function getActiveBarModelProblems(
  category?: string,
  difficulty?: string
): Promise<{
  source: DataSource;
  items: BarModelProblem[];
}> {
  const normalizedCategory = category?.trim().toLowerCase();
  const hasCategoryFilter = Boolean(
    normalizedCategory && normalizedCategory !== 'semua'
  );
  const normalizedDifficulty = difficulty?.trim().toLowerCase();
  const hasDifficultyFilter = Boolean(
    normalizedDifficulty && normalizedDifficulty !== 'semua'
  );

  const filterFallback = () =>
    STATIC_BAR_MODEL_PROBLEMS.filter((item) => {
      if (item.isActive === false) return false;
      if (hasCategoryFilter && item.category !== normalizedCategory) {
        return false;
      }
      if (hasDifficultyFilter && item.difficulty !== normalizedDifficulty) {
        return false;
      }
      return true;
    });

  if (!isDatabaseConfigured()) {
    return { source: 'fallback', items: filterFallback() };
  }

  try {
    const sql = getDb();
    const rows = await sql<BarModelRow[]>`
      select
        id,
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
        is_active,
        created_at
      from public.bar_model_problems
      where is_active = true
        ${hasCategoryFilter ? sql`and lower(category) = ${normalizedCategory ?? ''}` : sql``}
        ${hasDifficultyFilter ? sql`and lower(difficulty) = ${normalizedDifficulty ?? ''}` : sql``}
      order by created_at desc
    `;

    const mapped = rows
      .map((row) => mapBarModelRow(row, { validateIntegrity: true }))
      .filter((item): item is BarModelProblem => item !== null);

    if (mapped.length === 0) {
      return { source: 'fallback', items: filterFallback() };
    }

    return { source: 'database', items: mapped };
  } catch (error) {
    const pgCode = getPostgresErrorCode(error);
    if (pgCode === '42P01') {
      console.warn('bar_model_problems table missing (42P01); falling back to static problems.');
    } else {
      console.warn('Falling back to static bar model problems:', error);
    }
    return { source: 'fallback', items: filterFallback() };
  }
}

export interface SakamotoRow {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  illustration: string;
  story: string;
  unit: string;
  grasp_facts: unknown;
  diagram: unknown;
  steps: unknown;
  final_answer: number;
  parent_tip: string;
  is_active: boolean;
  created_at: Date | string;
}

export function mapSakamotoRow(
  row: SakamotoRow,
  options?: { validateIntegrity?: boolean }
): SakamotoProblem | null {
  const validateIntegrity = options?.validateIntegrity ?? true;
  const parsedFacts = parseJsonColumn(row.grasp_facts);
  const parsedDiagram = parseJsonColumn(row.diagram);
  const parsedSteps = parseJsonColumn(row.steps);

  if (
    !Array.isArray(parsedFacts) ||
    !parsedDiagram ||
    typeof parsedDiagram !== 'object' ||
    !Array.isArray(parsedSteps)
  ) {
    return null;
  }

  const candidate = {
    id: String(row.id),
    title: row.title,
    category: row.category,
    difficulty: row.difficulty,
    illustration: row.illustration,
    story: row.story,
    unit: row.unit,
    graspFacts: parsedFacts,
    diagram: parsedDiagram,
    steps: parsedSteps,
    finalAnswer: row.final_answer,
    parentTip: row.parent_tip,
    isActive: row.is_active,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };

  if (!validateIntegrity) {
    return candidate as SakamotoProblem;
  }

  const parsed = sakamotoProblemSchema.safeParse(candidate);
  if (!parsed.success) {
    return null;
  }

  const integrity = validateSakamotoProblemIntegrity(parsed.data);
  if (!integrity.valid) {
    return null;
  }

  return parsed.data;
}

export async function getActiveSakamotoProblems(
  category?: string,
  difficulty?: string
): Promise<{
  source: DataSource;
  items: SakamotoProblem[];
}> {
  const normalizedCategory = category?.trim().toLowerCase();
  const hasCategoryFilter = Boolean(
    normalizedCategory && normalizedCategory !== 'semua'
  );
  const normalizedDifficulty = difficulty?.trim().toLowerCase();
  const hasDifficultyFilter = Boolean(
    normalizedDifficulty && normalizedDifficulty !== 'semua'
  );

  const filterFallback = () =>
    STATIC_SAKAMOTO_PROBLEMS.filter((item) => {
      if (item.isActive === false) return false;
      if (hasCategoryFilter && item.category !== normalizedCategory) {
        return false;
      }
      if (hasDifficultyFilter && item.difficulty !== normalizedDifficulty) {
        return false;
      }
      return true;
    });

  if (!isDatabaseConfigured()) {
    return { source: 'fallback', items: filterFallback() };
  }

  try {
    const sql = getDb();
    const rows = await sql<SakamotoRow[]>`
      select
        id,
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
        is_active,
        created_at
      from public.sakamoto_problems
      where is_active = true
        ${hasCategoryFilter ? sql`and lower(category) = ${normalizedCategory ?? ''}` : sql``}
        ${hasDifficultyFilter ? sql`and lower(difficulty) = ${normalizedDifficulty ?? ''}` : sql``}
      order by created_at desc
    `;

    const mapped = rows
      .map((row) => mapSakamotoRow(row, { validateIntegrity: true }))
      .filter((item): item is SakamotoProblem => item !== null);

    if (mapped.length === 0) {
      return { source: 'fallback', items: filterFallback() };
    }

    return { source: 'database', items: mapped };
  } catch (error) {
    const pgCode = getPostgresErrorCode(error);
    if (pgCode === '42P01') {
      console.warn('sakamoto_problems table missing (42P01); falling back to static problems.');
    } else {
      console.warn('Falling back to static sakamoto problems:', error);
    }
    return { source: 'fallback', items: filterFallback() };
  }
}

export async function getAdminSakamotoProblems(): Promise<SakamotoProblem[]> {
  if (!isDatabaseConfigured()) {
    return [];
  }

  try {
    const sql = getDb();
    const rows = await sql<SakamotoRow[]>`
      select
        id,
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
        is_active,
        created_at
      from public.sakamoto_problems
      order by created_at desc
    `;

    return rows
      .map((row) => mapSakamotoRow(row, { validateIntegrity: false }))
      .filter((item): item is SakamotoProblem => item !== null);
  } catch (error) {
    if (getPostgresErrorCode(error) === '42P01') {
      return [];
    }
    throw error;
  }
}

export async function getAdminBarModelProblems(): Promise<BarModelProblem[]> {
  if (!isDatabaseConfigured()) {
    return [];
  }

  try {
    const sql = getDb();
    const rows = await sql<BarModelRow[]>`
      select
        id,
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
        is_active,
        created_at
      from public.bar_model_problems
      order by created_at desc
    `;

    return rows
      .map((row) => mapBarModelRow(row, { validateIntegrity: false }))
      .filter((item): item is BarModelProblem => item !== null);
  } catch (error) {
    if (getPostgresErrorCode(error) === '42P01') {
      return [];
    }
    throw error;
  }
}
