import { describe, expect, it, vi } from 'vitest';
import {
  BAR_MODEL_JSON_SCHEMA,
  barModelBatchSchema,
  barModelProblemSchema,
  validateBarModelProblemIntegrity,
} from './barModelSchema';
import {
  buildBarModelPrompt,
  generateBarModelProblemsBatch,
  type StructuredGeminiRunner,
} from './server/barModelGenerator';
import type { BarModelProblem } from './types';

function makePartWholeProblem(
  overrides: Partial<BarModelProblem> = {}
): BarModelProblem {
  return {
    id: 'test-pw-1',
    title: 'Kelereng Uji',
    category: 'part-whole',
    difficulty: 'dasar',
    illustration: '🔮',
    story: 'Ani mempunyai 12 kelereng merah dan beberapa kelereng biru, total 20 kelereng.',
    unit: 'kelereng',
    bars: [
      {
        id: 'row-ani',
        rowLabel: 'Kelereng Ani',
        segments: [
          {
            id: 'seg-merah',
            label: 'Merah',
            value: 12,
            isUnknown: false,
            color: 'pink',
          },
          {
            id: 'seg-biru',
            label: 'Biru',
            value: null,
            isUnknown: true,
            color: 'sky',
          },
        ],
        totalLabel: 'Total',
        totalValue: 20,
        totalIsUnknown: false,
      },
    ],
    steps: [
      {
        id: 1,
        prompt: 'Bagian mana yang belum diketahui nilainya?',
        stepType: 'identify-model',
        hint: 'Cari kotak bertanda tanya.',
        targetSlotId: 'seg-biru',
        choices: ['Kelereng biru (?)', 'Kelereng merah (12)'],
        correctChoice: 'Kelereng biru (?)',
        explanation: 'Kelereng biru adalah bagian yang dicari.',
      },
      {
        id: 2,
        prompt: 'Berapa banyak kelereng biru?',
        stepType: 'calculate-answer',
        hint: 'Kurangi 20 dengan 12.',
        choices: ['6', '8', '10'],
        correctChoice: '8',
        explanation: '20 - 12 = 8 kelereng biru.',
      },
    ],
    finalAnswer: 8,
    parentTip: 'Tunjukkan keseluruhan 20 dikurangi bagian 12.',
    ...overrides,
  };
}

function makeComparisonProblem(): BarModelProblem {
  return {
    id: 'test-comp-1',
    title: 'Banding Pita',
    category: 'comparison',
    difficulty: 'menengah',
    illustration: '🎀',
    story: 'Pita Budi 24 cm dan pita Sari 15 cm. Berapa cm selisih panjang kedua pita?',
    unit: 'cm',
    bars: [
      {
        id: 'row-budi',
        rowLabel: 'Budi',
        segments: [
          { id: 'seg-budi', label: 'Pita Budi', value: 24, isUnknown: false, color: 'sky' },
        ],
      },
      {
        id: 'row-sari',
        rowLabel: 'Sari',
        segments: [
          { id: 'seg-sari', label: 'Pita Sari', value: 15, isUnknown: false, color: 'mint' },
        ],
      },
    ],
    differenceLabel: 'Selisih pita',
    differenceValue: null,
    steps: [
      {
        id: 1,
        prompt: 'Bagian mana yang menunjukkan selisih panjang?',
        stepType: 'identify-model',
        hint: 'Lihat selisih di antara dua baris.',
        targetSlotId: 'difference',
        choices: ['Selisih pita (?)', 'Pita Budi (24)'],
        correctChoice: 'Selisih pita (?)',
        explanation: 'Selisih diwakili penanda difference.',
      },
      {
        id: 2,
        prompt: 'Berapa cm selisihnya?',
        stepType: 'calculate-answer',
        hint: '24 - 15.',
        choices: ['7', '9', '11'],
        correctChoice: '9',
        explanation: '24 - 15 = 9 cm.',
      },
    ],
    finalAnswer: 9,
    parentTip: 'Bandingkan panjang dua batang sejajar.',
  };
}

function makeEqualPartsProblem(): BarModelProblem {
  return {
    id: 'test-eq-1',
    title: 'Kotak Pensil Sama',
    category: 'equal-parts',
    difficulty: 'dasar',
    illustration: '✏️',
    story: 'Ada 4 kotak pensil yang masing-masing berisi 5 pensil. Berapa semua pensil?',
    unit: 'pensil',
    bars: [
      {
        id: 'row-pensil',
        rowLabel: 'Pensil',
        segments: [
          {
            id: 'seg-grup',
            label: '4 kotak (@ 5)',
            value: 20,
            isUnknown: false,
            color: 'lemon',
            units: 4,
          },
        ],
        totalLabel: 'Semua pensil',
        totalValue: null,
        totalIsUnknown: true,
      },
    ],
    steps: [
      {
        id: 1,
        prompt: 'Bagian mana yang belum diketahui?',
        stepType: 'identify-model',
        hint: 'Total seluruh pensil yang dicari.',
        targetSlotId: 'row-pensil:total',
        choices: ['Semua pensil (?)', '4 kotak (@ 5)'],
        correctChoice: 'Semua pensil (?)',
        explanation: 'Total seluruh baris belum diketahui.',
      },
      {
        id: 2,
        prompt: 'Berapa jumlah seluruh pensil?',
        stepType: 'calculate-answer',
        hint: '4 × 5.',
        choices: ['16', '20', '25'],
        correctChoice: '20',
        explanation: '4 × 5 = 20 pensil.',
      },
    ],
    finalAnswer: 20,
    parentTip: 'Setiap unit bernilai 5 sehingga 4 unit bernilai 20.',
  };
}

function makeTwoStepProblem(): BarModelProblem {
  return {
    id: 'test-ts-1',
    title: 'Koleksi Kartu Dua Langkah',
    category: 'two-step',
    difficulty: 'tantangan',
    illustration: '🃏',
    story: 'Rina punya 15 kartu dan adiknya punya 5 kartu lebih banyak. Berapa total kartu mereka berdua?',
    unit: 'kartu',
    bars: [
      {
        id: 'row-rina',
        rowLabel: 'Rina',
        segments: [
          { id: 'seg-rina', label: 'Kartu Rina', value: 15, isUnknown: false, color: 'sky' },
        ],
        totalValue: 15,
        totalIsUnknown: false,
      },
      {
        id: 'row-adik',
        rowLabel: 'Adik',
        segments: [
          { id: 'seg-adik-sama', label: 'Sama Rina', value: 15, isUnknown: false, color: 'sky' },
          { id: 'seg-adik-lebih', label: 'Lebih', value: 5, isUnknown: false, color: 'peach' },
        ],
        totalLabel: 'Total adik',
        totalValue: null,
        totalIsUnknown: true,
      },
    ],
    differenceLabel: 'Lebih banyak',
    differenceValue: 5,
    steps: [
      {
        id: 1,
        prompt: 'Cari dulu jumlah kartu Adik pada model.',
        stepType: 'identify-model',
        hint: '15 + 5 = 20.',
        targetSlotId: 'row-adik:total',
        choices: ['Total kartu Adik (20)', 'Kartu Rina (15)'],
        correctChoice: 'Total kartu Adik (20)',
        explanation: 'Adik memiliki 20 kartu.',
      },
      {
        id: 2,
        prompt: 'Berapa jumlah seluruh kartu Rina dan Adik?',
        stepType: 'calculate-answer',
        hint: '15 + 20.',
        choices: ['30', '35', '40'],
        correctChoice: '35',
        explanation: '15 + 20 = 35 kartu.',
      },
    ],
    finalAnswer: 35,
    parentTip: 'Selesaikan kartu Adik dulu sebelum menjumlah keduanya.',
  };
}

describe('validateBarModelProblemIntegrity & Zod schemas', () => {
  it.each([
    ['part-whole', makePartWholeProblem()],
    ['comparison', makeComparisonProblem()],
    ['equal-parts', makeEqualPartsProblem()],
    ['two-step', makeTwoStepProblem()],
  ])('accepts valid %s problem in integrity check and schemas', (_cat, problem) => {
    expect(validateBarModelProblemIntegrity(problem)).toEqual({
      valid: true,
      errors: [],
    });
    expect(barModelProblemSchema.safeParse(problem).success).toBe(true);
    expect(barModelBatchSchema.safeParse({ items: [problem] }).success).toBe(true);
  });

  it('rejects missing unknowns', () => {
    const base = makePartWholeProblem();
    const noUnknown = makePartWholeProblem({
      bars: [
        {
          ...base.bars[0],
          segments: [
            base.bars[0].segments[0],
            { ...base.bars[0].segments[1], value: 8, isUnknown: false },
          ],
        },
      ],
    });
    expect(validateBarModelProblemIntegrity(noUnknown).valid).toBe(false);
    expect(barModelProblemSchema.safeParse(noUnknown).success).toBe(false);
  });

  it('rejects mismatched isUnknown and value === null on segments and rows', () => {
    const base = makePartWholeProblem();

    const segMismatchTrueWithNumber = makePartWholeProblem({
      bars: [
        {
          ...base.bars[0],
          segments: [
            base.bars[0].segments[0],
            { ...base.bars[0].segments[1], value: 8, isUnknown: true },
          ],
        },
      ],
    });
    expect(validateBarModelProblemIntegrity(segMismatchTrueWithNumber).valid).toBe(
      false
    );

    const segMismatchFalseWithNull = makePartWholeProblem({
      bars: [
        {
          ...base.bars[0],
          segments: [
            base.bars[0].segments[0],
            { ...base.bars[0].segments[1], value: null, isUnknown: false },
          ],
        },
      ],
    });
    expect(validateBarModelProblemIntegrity(segMismatchFalseWithNull).valid).toBe(
      false
    );

    const rowTotalMismatch = makePartWholeProblem({
      bars: [
        {
          ...base.bars[0],
          totalValue: 20,
          totalIsUnknown: true,
        },
      ],
    });
    expect(validateBarModelProblemIntegrity(rowTotalMismatch).valid).toBe(false);
  });

  it('rejects invalid targetSlotId or missing targetSlotId on identify-model', () => {
    const base = makePartWholeProblem();

    const missingTarget = makePartWholeProblem({
      steps: [
        { ...base.steps[0], targetSlotId: undefined },
        base.steps[1],
      ],
    });
    expect(validateBarModelProblemIntegrity(missingTarget).valid).toBe(false);

    const unknownTarget = makePartWholeProblem({
      steps: [
        { ...base.steps[0], targetSlotId: 'does-not-exist' },
        base.steps[1],
      ],
    });
    expect(validateBarModelProblemIntegrity(unknownTarget).valid).toBe(false);

    const differenceWithoutLabel = makePartWholeProblem({
      steps: [
        { ...base.steps[0], targetSlotId: 'difference' },
        base.steps[1],
      ],
    });
    expect(validateBarModelProblemIntegrity(differenceWithoutLabel).valid).toBe(
      false
    );
  });

  it('rejects duplicate normalized choices and missing correctChoice in choices', () => {
    const base = makePartWholeProblem();

    const duplicateNormalized = makePartWholeProblem({
      steps: [
        base.steps[0],
        {
          ...base.steps[1],
          choices: ['8', '08', '10'],
          correctChoice: '8',
        },
      ],
    });
    expect(validateBarModelProblemIntegrity(duplicateNormalized).valid).toBe(false);

    const missingCorrectChoice = makePartWholeProblem({
      steps: [
        base.steps[0],
        {
          ...base.steps[1],
          choices: ['6', '9', '10'],
          correctChoice: '8',
        },
      ],
    });
    expect(validateBarModelProblemIntegrity(missingCorrectChoice).valid).toBe(false);
  });

  it('rejects non-calculate-answer final step and arithmetic mismatches', () => {
    const base = makePartWholeProblem();

    const wrongFinalStepType = makePartWholeProblem({
      steps: [
        base.steps[0],
        {
          ...base.steps[1],
          stepType: 'choose-operation',
          choices: ['20 - 12', '20 + 12'],
          correctChoice: '20 - 12',
        },
      ],
    });
    expect(validateBarModelProblemIntegrity(wrongFinalStepType).valid).toBe(false);

    const wrongFinalAnswer = makePartWholeProblem({
      finalAnswer: 9,
      steps: [
        base.steps[0],
        { ...base.steps[1], choices: ['8', '9', '10'], correctChoice: '9' },
      ],
    });
    expect(validateBarModelProblemIntegrity(wrongFinalAnswer).valid).toBe(false);

    const comparisonMismatch = makeComparisonProblem();
    comparisonMismatch.finalAnswer = 10;
    comparisonMismatch.steps[1].choices = ['9', '10', '11'];
    comparisonMismatch.steps[1].correctChoice = '10';
    expect(validateBarModelProblemIntegrity(comparisonMismatch).valid).toBe(false);
  });

  it('rejects invalid equal-parts units divisibility', () => {
    const badUnits = makeEqualPartsProblem();
    badUnits.bars[0].segments[0].units = 3; // 20 % 3 !== 0
    expect(validateBarModelProblemIntegrity(badUnits).valid).toBe(false);
    expect(barModelProblemSchema.safeParse(badUnits).success).toBe(false);
  });
});

describe('BAR_MODEL_JSON_SCHEMA structure', () => {
  it('defines expected top-level items, required fields, enums, and nullable numeric fields', () => {
    expect(BAR_MODEL_JSON_SCHEMA.type).toBe('object');
    expect(BAR_MODEL_JSON_SCHEMA.required).toEqual(['items']);

    const itemsProp = (
      BAR_MODEL_JSON_SCHEMA.properties as Record<string, Record<string, unknown>>
    ).items;
    expect(itemsProp.type).toBe('array');
    expect(itemsProp.minItems).toBeUndefined();
    expect(itemsProp.maxItems).toBeUndefined();

    const itemSchema = itemsProp.items as Record<string, unknown>;
    expect(itemSchema.required).toEqual([
      'title',
      'category',
      'difficulty',
      'illustration',
      'story',
      'unit',
      'bars',
      'steps',
      'finalAnswer',
      'parentTip',
    ]);

    const itemProps = itemSchema.properties as Record<
      string,
      Record<string, unknown>
    >;
    expect(itemProps.category.enum).toEqual([
      'part-whole',
      'comparison',
      'equal-parts',
      'two-step',
    ]);
    expect(itemProps.difficulty.enum).toEqual([
      'dasar',
      'menengah',
      'tantangan',
    ]);
    expect(itemProps.differenceValue).toEqual({
      type: 'integer',
      nullable: true,
    });

    const barRowProps = (
      (itemProps.bars.items as Record<string, unknown>).properties as Record<
        string,
        Record<string, unknown>
      >
    );
    expect(barRowProps.totalValue).toEqual({
      type: 'integer',
      nullable: true,
    });

    const segmentProps = (
      (barRowProps.segments.items as Record<string, unknown>)
        .properties as Record<string, Record<string, unknown>>
    );
    expect(segmentProps.value).toEqual({
      type: 'integer',
      nullable: true,
    });
    expect(segmentProps.color.enum).toEqual([
      'sky',
      'mint',
      'peach',
      'lemon',
      'lavender',
      'pink',
    ]);

    const stepProps = (
      (itemProps.steps.items as Record<string, unknown>).properties as Record<
        string,
        Record<string, unknown>
      >
    );
    expect(stepProps.stepType.enum).toEqual([
      'identify-model',
      'choose-operation',
      'calculate-answer',
    ]);
  });
});

describe('buildBarModelPrompt & generateBarModelProblemsBatch', () => {
  it('buildBarModelPrompt includes category, difficulty, count, existingTitles, and segment.value total-value guidance', () => {
    const prompt = buildBarModelPrompt({
      category: 'equal-parts',
      difficulty: 'menengah',
      count: 2,
      existingTitles: ['Kantong Kue Cokelat', 'Menara Balok Kakak'],
    });

    expect(prompt).toContain('2');
    expect(prompt).toContain('equal-parts');
    expect(prompt).toContain('menengah');
    expect(prompt).toContain('segment.value');
    expect(prompt).toContain('NILAI TOTAL');
    expect(prompt).toContain('BUKAN nilai per-unit');
    expect(prompt).toContain('Kantong Kue Cokelat');
    expect(prompt).toContain('Menara Balok Kakak');
  });

  it('calls the structured runner with BAR_MODEL_JSON_SCHEMA and barModelBatchSchema and returns validated problems with metadata', async () => {
    const generatedItem = makeEqualPartsProblem();
    const mockRunner: StructuredGeminiRunner = vi.fn(async (options) => {
      const parsed = options.validator.parse({ items: [generatedItem] });
      return {
        data: parsed,
        modelUsed: 'gemini-4-hydrogen',
        primaryModel: 'gemini-4-carbon',
        fellBack: true,
        attempts: [{ model: 'gemini-4-carbon', reason: 'rate_limit_or_quota' }],
      };
    });

    const result = await generateBarModelProblemsBatch({
      category: 'equal-parts',
      difficulty: 'dasar',
      count: 1,
      existingTitles: ['Judul Lama'],
      runner: mockRunner,
    });

    expect(mockRunner).toHaveBeenCalledTimes(1);
    const callArgs = vi.mocked(mockRunner).mock.calls[0][0];
    expect(callArgs.jsonSchema).toBe(BAR_MODEL_JSON_SCHEMA);
    expect(callArgs.validator).toBe(barModelBatchSchema);
    expect(callArgs.input).toContain('equal-parts');
    expect(callArgs.input).toContain('dasar');
    expect(callArgs.systemInstruction).toContain('segment.value');

    expect(result.items).toHaveLength(1);
    expect(result.items[0].title).toBe(generatedItem.title);
    expect(result.modelUsed).toBe('gemini-4-hydrogen');
    expect(result.primaryModel).toBe('gemini-4-carbon');
    expect(result.fellBack).toBe(true);
    expect(result.attempts).toEqual([
      { model: 'gemini-4-carbon', reason: 'rate_limit_or_quota' },
    ]);
  });

  it('rejects malformed Gemini outputs via barModelBatchSchema before DB insertion', async () => {
    const badMath = makePartWholeProblem({
      finalAnswer: 99,
      steps: [
        makePartWholeProblem().steps[0],
        {
          ...makePartWholeProblem().steps[1],
          choices: ['8', '99', '10'],
          correctChoice: '99',
        },
      ],
    });

    const missingCorrectChoice = makePartWholeProblem({
      steps: [
        makePartWholeProblem().steps[0],
        {
          ...makePartWholeProblem().steps[1],
          choices: ['6', '9', '10'],
          correctChoice: '8',
        },
      ],
    });

    const badUnitsDivisibility = makeEqualPartsProblem();
    badUnitsDivisibility.bars[0].segments[0].units = 3; // 20 % 3 !== 0

    for (const badItem of [badMath, missingCorrectChoice, badUnitsDivisibility]) {
      const parsed = barModelBatchSchema.safeParse({ items: [badItem] });
      expect(parsed.success).toBe(false);

      const rejectingRunner: StructuredGeminiRunner = vi.fn(async (options) => {
        const check = options.validator.safeParse({ items: [badItem] });
        if (!check.success) {
          throw new Error(`SCHEMA_MISMATCH: ${check.error.issues[0]?.message}`);
        }
        return {
          data: check.data,
          modelUsed: 'gemini-4-carbon',
          primaryModel: 'gemini-4-carbon',
          fellBack: false,
          attempts: [],
        };
      });

      await expect(
        generateBarModelProblemsBatch({
          category: badItem.category,
          difficulty: badItem.difficulty,
          count: 1,
          runner: rejectingRunner,
        })
      ).rejects.toThrow(/SCHEMA_MISMATCH/);
    }
  });

  it('keeps BAR_MODEL_JSON_SCHEMA free of heavy bounds so Gemini serving grammar stays small', () => {
    const forbiddenKeys = new Set([
      'minItems',
      'maxItems',
      'minimum',
      'maximum',
      'description',
    ]);
    const found: string[] = [];

    const walk = (node: unknown, path: string) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) {
        node.forEach((child, idx) => walk(child, `${path}[${idx}]`));
        return;
      }
      for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
        if (forbiddenKeys.has(k)) {
          found.push(`${path}.${k}`);
        }
        walk(v, `${path}.${k}`);
      }
    };

    walk(BAR_MODEL_JSON_SCHEMA, 'root');
    expect(found).toEqual([]);
  });
});
