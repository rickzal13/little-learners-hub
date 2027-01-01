import { afterEach, describe, expect, it, vi } from 'vitest';
import { STATIC_BAR_MODEL_PROBLEMS } from '../data/barModelProblems';
import {
  createBarModelSession,
  submitStepAnswer,
} from './barModel';
import { validateBarModelProblemIntegrity } from './barModelSchema';
import type { BarModelProblem } from './types';

function makeBaseProblem(
  overrides: Partial<BarModelProblem> = {}
): BarModelProblem {
  return {
    id: 'reg-1',
    title: 'Soal Regresi',
    category: 'part-whole',
    difficulty: 'dasar',
    illustration: '🍎🍌',
    story: 'Ibu punya 10 apel di keranjang dan 5 apel di meja. Berapa totalnya?',
    unit: 'apel',
    bars: [
      {
        id: 'row-1',
        rowLabel: 'Apel',
        segments: [
          {
            id: 'seg-1',
            label: 'Keranjang',
            value: 10,
            isUnknown: false,
            color: 'sky',
          },
          {
            id: 'seg-2',
            label: 'Meja',
            value: null,
            isUnknown: true,
            color: 'mint',
          },
        ],
        totalLabel: 'Total',
        totalValue: 15,
        totalIsUnknown: false,
      },
    ],
    steps: [
      {
        id: 1,
        prompt: 'Bagian mana yang masih tanda tanya?',
        stepType: 'identify-model',
        hint: 'Lihat tanda tanya pada batang.',
        targetSlotId: 'seg-2',
        choices: ['Meja (?)', 'Keranjang (10)'],
        correctChoice: 'Meja (?)',
        explanation: 'Bagian meja yang sedang dicari.',
      },
      {
        id: 2,
        prompt: 'Berapa nilai bagian meja?',
        stepType: 'calculate-answer',
        hint: '15 - 10 = 5.',
        choices: ['5', '10', '15'],
        correctChoice: '5',
        explanation: '15 - 10 = 5.',
      },
    ],
    finalAnswer: 5,
    parentTip: 'Bantu anak membandingkan bagian yang diketahui dengan totalnya.',
    ...overrides,
  };
}

describe('Bar Model Regression Tests (Gate 2 Fixes)', () => {
  afterEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
    delete process.env.DATABASE_URL;
  });

  it('normalizes NaN and fractional startIndex in createBarModelSession', () => {
    const nanSession = createBarModelSession(STATIC_BAR_MODEL_PROBLEMS, Number.NaN);
    expect(nanSession.currentProblemIndex).toBe(0);
    expect(nanSession.problems[nanSession.currentProblemIndex]).toBeDefined();
    expect(nanSession.phase).toBe('playing');

    const fracSession = createBarModelSession(STATIC_BAR_MODEL_PROBLEMS, 1.5);
    expect(fracSession.currentProblemIndex).toBe(1);
    expect(fracSession.problems[fracSession.currentProblemIndex]).toBe(
      STATIC_BAR_MODEL_PROBLEMS[1]
    );
  });

  it('rejects equal-parts with 1 unknown segment and missing totalValue', () => {
    const invalidEqualParts = makeBaseProblem({
      category: 'equal-parts',
      bars: [
        {
          id: 'r1',
          rowLabel: 'Kotak',
          segments: [
            {
              id: 's1',
              label: '3 kotak (@ 4)',
              value: 12,
              isUnknown: false,
              color: 'sky',
              units: 3,
            },
            {
              id: 's2',
              label: 'Sisa',
              value: null,
              isUnknown: true,
              color: 'mint',
            },
          ],
          // totalValue intentionally omitted
        },
      ],
      steps: [
        {
          id: 1,
          prompt: 'Bagian mana yang dicari?',
          stepType: 'identify-model',
          hint: 'Lihat ?.',
          targetSlotId: 's2',
          choices: ['Sisa (?)', '3 kotak'],
          correctChoice: 'Sisa (?)',
          explanation: 'Sisa yang dicari.',
        },
        {
          id: 2,
          prompt: 'Berapa jawabannya?',
          stepType: 'calculate-answer',
          hint: 'Hitung.',
          choices: ['999', '12'],
          correctChoice: '999',
          explanation: '999.',
        },
      ],
      finalAnswer: 999,
    });

    const result = validateBarModelProblemIntegrity(invalidEqualParts);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('rejects comparison with missing difference or simultaneous unknowns in both rows', () => {
    const missingDifference = makeBaseProblem({
      category: 'comparison',
      bars: [
        {
          id: 'r1',
          rowLabel: 'R1',
          segments: [
            { id: 's1', label: 'A', value: 10, isUnknown: false, color: 'sky' },
          ],
        },
        {
          id: 'r2',
          rowLabel: 'R2',
          segments: [
            { id: 's2', label: 'B', value: null, isUnknown: true, color: 'mint' },
          ],
        },
      ],
      differenceLabel: undefined,
      differenceValue: undefined,
      steps: [
        {
          id: 1,
          prompt: 'Bagian mana yang dicari?',
          stepType: 'identify-model',
          hint: 'Lihat B.',
          targetSlotId: 's2',
          choices: ['B (?)', 'A'],
          correctChoice: 'B (?)',
          explanation: 'B yang dicari.',
        },
        {
          id: 2,
          prompt: 'Berapa nilai B?',
          stepType: 'calculate-answer',
          hint: 'Hitung.',
          choices: ['999', '10'],
          correctChoice: '999',
          explanation: '999.',
        },
      ],
      finalAnswer: 999,
    });

    const resMissingDiff = validateBarModelProblemIntegrity(missingDifference);
    expect(resMissingDiff.valid).toBe(false);

    const bothUnknown = makeBaseProblem({
      category: 'comparison',
      bars: [
        {
          id: 'r1',
          rowLabel: 'R1',
          segments: [
            { id: 's1', label: 'A', value: null, isUnknown: true, color: 'sky' },
          ],
        },
        {
          id: 'r2',
          rowLabel: 'R2',
          segments: [
            { id: 's2', label: 'B', value: null, isUnknown: true, color: 'mint' },
          ],
        },
      ],
      differenceLabel: 'Selisih',
      differenceValue: 5,
      steps: [
        {
          id: 1,
          prompt: 'Bagian mana yang dicari?',
          stepType: 'identify-model',
          hint: 'Lihat B.',
          targetSlotId: 's2',
          choices: ['B (?)', 'A'],
          correctChoice: 'B (?)',
          explanation: 'B yang dicari.',
        },
        {
          id: 2,
          prompt: 'Berapa nilai B?',
          stepType: 'calculate-answer',
          hint: 'Hitung.',
          choices: ['999', '5'],
          correctChoice: '999',
          explanation: '999.',
        },
      ],
      finalAnswer: 999,
    });

    const resBothUnknown = validateBarModelProblemIntegrity(bothUnknown);
    expect(resBothUnknown.valid).toBe(false);
  });

  it('rejects targetSlotId pointing to row:total when row has no renderable total metadata', () => {
    const invisibleTotalSlot = makeBaseProblem({
      category: 'comparison',
      bars: [
        {
          id: 'r1',
          rowLabel: 'R1',
          segments: [
            { id: 's1', label: 'A', value: 10, isUnknown: false, color: 'sky' },
          ],
        },
        {
          id: 'r2',
          rowLabel: 'R2',
          segments: [
            { id: 's2', label: 'B', value: 15, isUnknown: false, color: 'mint' },
          ],
        },
      ],
      differenceLabel: 'Selisih',
      differenceValue: null,
      steps: [
        {
          id: 1,
          prompt: 'Bagian mana yang dicari?',
          stepType: 'identify-model',
          hint: 'Lihat.',
          targetSlotId: 'r1:total',
          choices: ['Total R1', 'Selisih'],
          correctChoice: 'Total R1',
          explanation: 'Ok.',
        },
        {
          id: 2,
          prompt: 'Berapa selisihnya?',
          stepType: 'calculate-answer',
          hint: '15 - 10 = 5.',
          choices: ['5', '10'],
          correctChoice: '5',
          explanation: '5.',
        },
      ],
      finalAnswer: 5,
    });

    const result = validateBarModelProblemIntegrity(invisibleTotalSlot);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('r1:total'))).toBe(true);
  });

  it('mapBarModelRow and getAdminBarModelProblems skip null or malformed JSON bars/steps safely', async () => {
    vi.doMock('@/data/barModelProblems', () => ({ STATIC_BAR_MODEL_PROBLEMS }));
    vi.doMock('@/data/sakamotoProblems', () => ({ STATIC_SAKAMOTO_PROBLEMS: [] }));
    vi.doMock('@/data/storyCards', () => ({ STATIC_STORY_CARDS: [] }));
    vi.doMock('@/data/toddlerCards', () => ({ STATIC_TODDLER_CARDS: [] }));
    vi.doMock('@/lib/barModelSchema', async () => await import('./barModelSchema'));
    vi.doMock('@/lib/sakamotoSchema', async () => await import('./sakamotoSchema'));

    const validProblem = STATIC_BAR_MODEL_PROBLEMS[0];
    const malformedRows = [
      {
        id: '00000000-0000-0000-0000-000000000001',
        title: 'Null steps',
        category: 'part-whole',
        difficulty: 'dasar',
        illustration: '🍎',
        story: 'Cerita uji dengan steps null.',
        unit: 'buah',
        bars: validProblem.bars,
        difference_label: null,
        difference_value: null,
        steps: null,
        final_answer: 23,
        parent_tip: 'Tips orang tua.',
        is_active: true,
        created_at: new Date(),
      },
      {
        id: '00000000-0000-0000-0000-000000000002',
        title: 'Invalid JSON bars',
        category: 'part-whole',
        difficulty: 'dasar',
        illustration: '🍎',
        story: 'Cerita uji dengan JSON rusak.',
        unit: 'buah',
        bars: '{bad-json',
        difference_label: null,
        difference_value: null,
        steps: validProblem.steps,
        final_answer: 23,
        parent_tip: 'Tips orang tua.',
        is_active: true,
        created_at: new Date(),
      },
      {
        id: '00000000-0000-0000-0000-000000000003',
        title: validProblem.title,
        category: validProblem.category,
        difficulty: validProblem.difficulty,
        illustration: validProblem.illustration,
        story: validProblem.story,
        unit: validProblem.unit,
        bars: JSON.stringify(validProblem.bars),
        difference_label: null,
        difference_value: null,
        steps: JSON.stringify(validProblem.steps),
        final_answer: validProblem.finalAnswer,
        parent_tip: validProblem.parentTip,
        is_active: true,
        created_at: new Date(),
      },
    ];

    process.env.DATABASE_URL = 'postgresql://localhost:5432/test';
    const sqlMock = vi.fn(async () => malformedRows);
    vi.doMock('./server/db', () => ({
      isDatabaseConfigured: () => true,
      getDb: () => sqlMock,
      getPostgresErrorCode: () => null,
    }));

    const { getAdminBarModelProblems, mapBarModelRow } = await import(
      './server/contentRepo'
    );

    expect(
      mapBarModelRow(malformedRows[0], { validateIntegrity: false })
    ).toBeNull();
    expect(
      mapBarModelRow(malformedRows[1], { validateIntegrity: false })
    ).toBeNull();

    const adminItems = await getAdminBarModelProblems();
    expect(adminItems).toHaveLength(1);
    expect(Array.isArray(adminItems[0].steps)).toBe(true);
    expect(Array.isArray(adminItems[0].bars)).toBe(true);
  });

  it('does not double-award stars for already-completed bar model problem IDs', () => {
    const firstProblem = STATIC_BAR_MODEL_PROBLEMS[0];
    const secondProblem = STATIC_BAR_MODEL_PROBLEMS[1];
    let state = createBarModelSession(
      [firstProblem, secondProblem],
      0,
      [firstProblem.id]
    );

    let lastResult = submitStepAnswer(state, firstProblem.steps[0].correctChoice);
    for (let i = 1; i < firstProblem.steps.length; i += 1) {
      state = lastResult.nextState;
      lastResult = submitStepAnswer(state, firstProblem.steps[i].correctChoice);
    }

    expect(lastResult.problemCompleted).toBe(true);
    expect(lastResult.starsAwarded).toBe(0);

    // Solve second (unanswered) problem -> should award 2 stars
    state = {
      ...lastResult.nextState,
      currentProblemIndex: 1,
      currentStepIndex: 0,
      placedSlotIds: [],
      phase: 'playing',
    };
    let secondResult = submitStepAnswer(
      state,
      secondProblem.steps[0].correctChoice
    );
    for (let i = 1; i < secondProblem.steps.length; i += 1) {
      state = secondResult.nextState;
      secondResult = submitStepAnswer(
        state,
        secondProblem.steps[i].correctChoice
      );
    }

    expect(secondResult.problemCompleted).toBe(true);
    expect(secondResult.starsAwarded).toBe(2);
  });

  it('mapStoryRow parses native array and stringified JSON questions safely', async () => {
    const { mapStoryRow } = await import('./server/contentRepo');
    const baseRow = {
      id: 'story-test-1',
      age_group: '6-8',
      focus: 'Pemahaman Alur',
      title: 'Tes Cerita',
      illustration: '📚',
      story: 'Cerita pendek untuk pengujian.',
      is_active: true,
      created_at: new Date(),
    };
    const validQuestions = [
      { id: 1, question: 'Siapa tokohnya?', answer: 'Budi.' },
    ];

    const fromArray = mapStoryRow({ ...baseRow, questions: validQuestions });
    expect(fromArray).not.toBeNull();
    expect(fromArray?.questions).toEqual(validQuestions);

    const fromJsonString = mapStoryRow({
      ...baseRow,
      questions: JSON.stringify(validQuestions),
    });
    expect(fromJsonString).not.toBeNull();
    expect(fromJsonString?.questions).toEqual(validQuestions);

    expect(mapStoryRow({ ...baseRow, questions: '{bad-json' })).toBeNull();
    expect(mapStoryRow({ ...baseRow, questions: [] })).toBeNull();
  });
});
