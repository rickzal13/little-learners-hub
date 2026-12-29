import { z } from 'zod';
import { normalizeBarModelInput } from './barModel';
import type { BarModelProblem, BarRow } from './types';

export const barColorSchema = z.enum([
  'sky',
  'mint',
  'peach',
  'lemon',
  'lavender',
  'pink',
]);

export const barModelCategorySchema = z.enum([
  'part-whole',
  'comparison',
  'equal-parts',
  'two-step',
]);

export const barModelDifficultySchema = z.enum([
  'dasar',
  'menengah',
  'tantangan',
]);

export const barModelStepTypeSchema = z.enum([
  'identify-model',
  'choose-operation',
  'calculate-answer',
]);

export const barSegmentSchema = z.object({
  id: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(80),
  value: z.number().int().min(0).nullable(),
  isUnknown: z.boolean().optional(),
  color: barColorSchema,
  units: z.number().int().min(1).max(10).optional(),
});

export const barRowSchema = z.object({
  id: z.string().trim().min(1).max(60),
  rowLabel: z.string().trim().min(1).max(80),
  segments: z.array(barSegmentSchema).min(1).max(4),
  totalLabel: z.string().trim().min(1).max(80).optional(),
  totalValue: z.number().int().min(0).nullable().optional(),
  totalIsUnknown: z.boolean().optional(),
});

export const barModelStepSchema = z.object({
  id: z.number().int().min(1).max(10),
  prompt: z.string().trim().min(5).max(240),
  stepType: barModelStepTypeSchema,
  hint: z.string().trim().min(3).max(240),
  targetSlotId: z.string().trim().min(1).max(80).optional(),
  choices: z.array(z.string().trim().min(1).max(100)).min(2).max(4),
  correctChoice: z.string().trim().min(1).max(100),
  explanation: z.string().trim().min(5).max(300),
});

export type BarModelProblemCandidate = Omit<BarModelProblem, 'id'> & {
  id?: string;
};

export interface BarModelIntegrityResult {
  valid: boolean;
  errors: string[];
}

function isNonNegInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isRowFullyKnown(row: BarRow): boolean {
  return row.segments.every((seg) => seg.value !== null) && !row.totalIsUnknown;
}

function getKnownRowTotal(row: BarRow): number {
  if (typeof row.totalValue === 'number') {
    return row.totalValue;
  }
  return row.segments.reduce((sum, seg) => sum + (seg.value ?? 0), 0);
}

/**
 * Validates all 6 structural, semantic, referential, choice, and arithmetic
 * integrity invariants defined in SPEC.md §4.2.
 */
export function validateBarModelProblemIntegrity(
  problem: BarModelProblemCandidate
): BarModelIntegrityResult {
  const errors: string[] = [];

  // 1. Structural bounds
  if (!Array.isArray(problem.bars) || problem.bars.length < 1 || problem.bars.length > 2) {
    errors.push('bars harus berisi 1 sampai 2 baris batang.');
  }

  const rowIds = new Set<string>();
  const segmentIds = new Set<string>();
  const validSlotIds = new Set<string>();

  for (const row of problem.bars ?? []) {
    const trimmedRowId = row.id?.trim() ?? '';
    if (!trimmedRowId) {
      errors.push('Setiap BarRow harus memiliki id yang tidak kosong.');
    } else if (rowIds.has(trimmedRowId)) {
      errors.push(`Duplikat BarRow id "${trimmedRowId}".`);
    } else {
      rowIds.add(trimmedRowId);
      const hasRenderableTotal =
        Boolean(row.totalLabel?.trim()) ||
        row.totalValue !== undefined ||
        Boolean(row.totalIsUnknown);
      if (hasRenderableTotal) {
        validSlotIds.add(`${trimmedRowId}:total`);
      }
    }

    if (!Array.isArray(row.segments) || row.segments.length < 1 || row.segments.length > 4) {
      errors.push(`BarRow "${trimmedRowId || '?'}" harus memiliki 1 sampai 4 segmen.`);
    }

    for (const seg of row.segments ?? []) {
      const trimmedSegId = seg.id?.trim() ?? '';
      if (!trimmedSegId) {
        errors.push('Setiap BarSegment harus memiliki id yang tidak kosong.');
      } else if (segmentIds.has(trimmedSegId)) {
        errors.push(`Duplikat BarSegment id "${trimmedSegId}".`);
      } else {
        segmentIds.add(trimmedSegId);
        validSlotIds.add(trimmedSegId);
      }
    }
  }

  const hasDiffLabel = Boolean(problem.differenceLabel?.trim());
  if (hasDiffLabel) {
    validSlotIds.add('difference');
  }

  // 2. Value & unit semantics + 3. Bidirectional unknown equivalence
  let unknownCount = 0;

  if (problem.differenceValue !== undefined && problem.differenceValue !== null) {
    if (!isNonNegInt(problem.differenceValue)) {
      errors.push('differenceValue harus berupa bilangan bulat >= 0 atau null.');
    }
  }
  if (problem.differenceValue === null && hasDiffLabel) {
    unknownCount += 1;
  }

  for (const row of problem.bars ?? []) {
    if (row.totalValue !== undefined && row.totalValue !== null) {
      if (!isNonNegInt(row.totalValue)) {
        errors.push(`BarRow "${row.id}" totalValue harus bilangan bulat >= 0 atau null.`);
      }
    }

    if (row.totalValue !== undefined) {
      if (Boolean(row.totalIsUnknown) !== (row.totalValue === null)) {
        errors.push(
          `BarRow "${row.id}" melanggar ekuivalensi totalIsUnknown === (totalValue === null).`
        );
      }
    }
    if (row.totalIsUnknown === true && row.totalValue !== null) {
      errors.push(
        `BarRow "${row.id}" memiliki totalIsUnknown=true sehingga totalValue wajib null.`
      );
    }
    if (row.totalIsUnknown === true) {
      unknownCount += 1;
    }

    for (const seg of row.segments ?? []) {
      if (seg.value !== null && !isNonNegInt(seg.value)) {
        errors.push(`Segmen "${seg.id}" value harus bilangan bulat >= 0 atau null.`);
      }

      if (Boolean(seg.isUnknown) !== (seg.value === null)) {
        errors.push(
          `Segmen "${seg.id}" melanggar ekuivalensi isUnknown === (value === null).`
        );
      }
      if (seg.isUnknown === true) {
        unknownCount += 1;
      }

      if (seg.units !== undefined) {
        if (!Number.isInteger(seg.units) || seg.units < 1 || seg.units > 10) {
          errors.push(`Segmen "${seg.id}" units harus bilangan bulat 1..10.`);
        } else if (seg.units > 1 && seg.value !== null) {
          if (seg.value < seg.units || seg.value % seg.units !== 0) {
            errors.push(
              `Segmen "${seg.id}" memiliki value ${seg.value} yang tidak habis dibagi units (${seg.units}).`
            );
          }
        }
      }
    }
  }

  if (unknownCount === 0) {
    errors.push(
      'Model harus memiliki minimal satu bagian yang belum diketahui (segment.isUnknown, row.totalIsUnknown, atau differenceValue=null).'
    );
  }

  // 4. Steps & referential targetSlotId integrity
  if (!Array.isArray(problem.steps) || problem.steps.length < 2 || problem.steps.length > 4) {
    errors.push('steps harus berisi 2 sampai 4 langkah.');
  } else {
    const stepIds = new Set<number>();

    for (const step of problem.steps) {
      if (!Number.isInteger(step.id) || step.id <= 0) {
        errors.push(`Step id "${step.id}" harus bilangan bulat positif.`);
      } else if (stepIds.has(step.id)) {
        errors.push(`Duplikat step id ${step.id}.`);
      } else {
        stepIds.add(step.id);
      }

      if (step.stepType === 'identify-model') {
        if (!step.targetSlotId || !step.targetSlotId.trim()) {
          errors.push(`Step ${step.id} bertipe identify-model wajib memiliki targetSlotId.`);
        }
      }

      if (step.targetSlotId !== undefined) {
        if (!validSlotIds.has(step.targetSlotId)) {
          errors.push(
            `Step ${step.id} targetSlotId "${step.targetSlotId}" tidak merujuk ke slot yang valid pada model.`
          );
        }
      }

      // 5. Choices & answer integrity
      if (!Array.isArray(step.choices) || step.choices.length < 2 || step.choices.length > 4) {
        errors.push(`Step ${step.id} harus memiliki 2 sampai 4 pilihan.`);
      } else {
        const trimmedChoices = step.choices.map((c) => c.trim());
        if (trimmedChoices.some((c) => c.length === 0)) {
          errors.push(`Step ${step.id} tidak boleh memiliki pilihan kosong.`);
        }
        if (new Set(trimmedChoices).size !== trimmedChoices.length) {
          errors.push(`Step ${step.id} memiliki pilihan duplikat.`);
        }
        if (!step.choices.includes(step.correctChoice)) {
          errors.push(`Step ${step.id} correctChoice harus ada di dalam choices.`);
        }
        if (step.stepType === 'calculate-answer') {
          const normalizedChoices = step.choices.map(normalizeBarModelInput);
          if (new Set(normalizedChoices).size !== normalizedChoices.length) {
            errors.push(
              `Step ${step.id} bertipe calculate-answer memiliki pilihan numerik yang setara setelah normalisasi.`
            );
          }
        }
      }
    }

    const lastStep = problem.steps[problem.steps.length - 1];
    if (lastStep.stepType !== 'calculate-answer') {
      errors.push('Langkah terakhir wajib bertipe calculate-answer.');
    }
    if (!isNonNegInt(problem.finalAnswer)) {
      errors.push('finalAnswer wajib berupa bilangan bulat >= 0.');
    } else if (normalizeBarModelInput(lastStep.correctChoice) !== String(problem.finalAnswer)) {
      errors.push(
        `correctChoice pada langkah terakhir ("${lastStep.correctChoice}") harus sesuai dengan finalAnswer (${problem.finalAnswer}).`
      );
    }
  }

  // 6. Arithmetic consistency
  for (const row of problem.bars ?? []) {
    if (
      typeof row.totalValue === 'number' &&
      Number.isInteger(row.totalValue) &&
      row.segments.every((seg) => isNonNegInt(seg.value))
    ) {
      const segSum = row.segments.reduce((sum, seg) => sum + (seg.value ?? 0), 0);
      if (segSum !== row.totalValue) {
        errors.push(
          `BarRow "${row.id}" jumlah segmen (${segSum}) tidak sama dengan totalValue (${row.totalValue}).`
        );
      }
    }
  }

  if (isNonNegInt(problem.finalAnswer) && Array.isArray(problem.bars)) {
    if (problem.category === 'part-whole' && problem.bars.length === 1) {
      const row = problem.bars[0];
      const unknownSegs = row.segments.filter((s) => s.isUnknown);
      const unknownTotalCount = row.totalIsUnknown ? 1 : 0;
      const knownSum = row.segments.reduce((sum, s) => sum + (s.value ?? 0), 0);

      if (unknownTotalCount + unknownSegs.length !== 1) {
        errors.push(
          'Soal part-whole harus memiliki tepat 1 bagian yang belum diketahui.'
        );
      } else if (unknownSegs.length === 1 && !row.totalIsUnknown) {
        if (!isNonNegInt(row.totalValue)) {
          errors.push('Soal part-whole dengan 1 segmen tidak diketahui wajib memiliki totalValue.');
        } else if (knownSum + problem.finalAnswer !== row.totalValue) {
          errors.push(
            `Konsistensi aritmetika part-whole gagal: ${knownSum} + ${problem.finalAnswer} !== ${row.totalValue}.`
          );
        }
      } else if (unknownSegs.length === 0 && row.totalIsUnknown === true) {
        if (knownSum !== problem.finalAnswer) {
          errors.push(
            `Konsistensi aritmetika part-whole gagal: jumlah segmen ${knownSum} !== finalAnswer ${problem.finalAnswer}.`
          );
        }
      }
    }

    if (problem.category === 'comparison') {
      if (problem.bars.length !== 2) {
        errors.push('Soal comparison wajib memiliki tepat 2 BarRow.');
      } else {
        if (!hasDiffLabel && problem.differenceValue === undefined) {
          errors.push(
            'Soal comparison wajib mendefinisikan differenceLabel atau differenceValue.'
          );
        }
        if (problem.differenceValue === null && !hasDiffLabel) {
          errors.push(
            'Soal comparison dengan differenceValue=null wajib memiliki differenceLabel.'
          );
        }

        const [row1, row2] = problem.bars;
        const row1Known = isRowFullyKnown(row1);
        const row2Known = isRowFullyKnown(row2);

        if (!row1Known && !row2Known) {
          errors.push(
            'Soal comparison tidak boleh memiliki bagian yang belum diketahui di kedua baris sekaligus.'
          );
        } else if (row1Known && row2Known) {
          if (problem.differenceValue !== null || !hasDiffLabel) {
            errors.push(
              'Soal comparison dengan kedua baris diketahui wajib menjadikan selisih sebagai target (differenceValue=null dan differenceLabel terisi).'
            );
          } else {
            const diff = Math.abs(getKnownRowTotal(row1) - getKnownRowTotal(row2));
            if (diff !== problem.finalAnswer) {
              errors.push(
                `Konsistensi comparison gagal: selisih (${diff}) !== finalAnswer (${problem.finalAnswer}).`
              );
            }
          }
        } else {
          if (!isNonNegInt(problem.differenceValue)) {
            errors.push(
              'Soal comparison dengan satu baris belum diketahui wajib memiliki differenceValue berupa bilangan bulat >= 0.'
            );
          } else {
            const knownRow = row1Known ? row1 : row2;
            const unknownRow = row1Known ? row2 : row1;
            const knownTotal = getKnownRowTotal(knownRow);
            const unknownSegs = unknownRow.segments.filter((s) => s.isUnknown);
            const unknownTotalCount = unknownRow.totalIsUnknown ? 1 : 0;
            const otherKnownSum = unknownRow.segments.reduce(
              (sum, s) => sum + (s.value ?? 0),
              0
            );

            if (unknownTotalCount + unknownSegs.length !== 1) {
              errors.push(
                `Baris "${unknownRow.id}" pada soal comparison harus memiliki tepat 1 bagian yang belum diketahui.`
              );
            } else if (unknownSegs.length === 1 && !unknownRow.totalIsUnknown) {
              if (isNonNegInt(unknownRow.totalValue)) {
                if (
                  otherKnownSum + problem.finalAnswer !== unknownRow.totalValue ||
                  Math.abs(knownTotal - unknownRow.totalValue) !== problem.differenceValue
                ) {
                  errors.push(
                    `Konsistensi comparison gagal pada baris "${unknownRow.id}".`
                  );
                }
              } else {
                const actualDiff = Math.abs(
                  knownTotal - (otherKnownSum + problem.finalAnswer)
                );
                if (actualDiff !== problem.differenceValue) {
                  errors.push(
                    `Konsistensi comparison gagal: |${knownTotal} - (${otherKnownSum} + ${problem.finalAnswer})| !== ${problem.differenceValue}.`
                  );
                }
              }
            } else if (unknownSegs.length === 0 && unknownRow.totalIsUnknown === true) {
              if (
                otherKnownSum !== problem.finalAnswer ||
                Math.abs(knownTotal - problem.finalAnswer) !== problem.differenceValue
              ) {
                errors.push(
                  `Konsistensi comparison gagal untuk totalIsUnknown pada baris "${unknownRow.id}".`
                );
              }
            }
          }
        }
      }
    }

    if (problem.category === 'equal-parts') {
      if (problem.bars.length === 1) {
        const row = problem.bars[0];
        const unknownSegs = row.segments.filter((s) => s.isUnknown);
        const unknownTotalCount = row.totalIsUnknown ? 1 : 0;
        const knownSum = row.segments.reduce((sum, s) => sum + (s.value ?? 0), 0);

        if (unknownTotalCount + unknownSegs.length !== 1) {
          errors.push(
            'Soal equal-parts 1 baris harus memiliki tepat 1 bagian yang belum diketahui.'
          );
        } else if (unknownSegs.length === 1 && !row.totalIsUnknown) {
          if (!isNonNegInt(row.totalValue)) {
            errors.push(
              'Soal equal-parts dengan 1 segmen tidak diketahui wajib memiliki totalValue.'
            );
          } else if (knownSum + problem.finalAnswer !== row.totalValue) {
            errors.push(
              `Konsistensi aritmetika equal-parts gagal: ${knownSum} + ${problem.finalAnswer} !== ${row.totalValue}.`
            );
          }
        } else if (unknownSegs.length === 0 && row.totalIsUnknown === true) {
          if (knownSum !== problem.finalAnswer) {
            errors.push(
              `Konsistensi aritmetika equal-parts gagal: ${knownSum} !== ${problem.finalAnswer}.`
            );
          }
        }
      } else if (problem.bars.length === 2) {
        const [row1, row2] = problem.bars;
        const row1Known = isRowFullyKnown(row1);
        const row2Known = isRowFullyKnown(row2);
        const row1Unknowns =
          row1.segments.filter((s) => s.isUnknown).length + (row1.totalIsUnknown ? 1 : 0);
        const row2Unknowns =
          row2.segments.filter((s) => s.isUnknown).length + (row2.totalIsUnknown ? 1 : 0);
        const diffUnknown = problem.differenceValue === null && hasDiffLabel ? 1 : 0;

        if (row1Unknowns + row2Unknowns + diffUnknown !== 1) {
          errors.push(
            'Soal equal-parts 2 baris harus memiliki tepat 1 bagian yang belum diketahui.'
          );
        } else if (row1Known && row2Known) {
          if (problem.differenceValue !== null || !hasDiffLabel) {
            errors.push(
              'Soal equal-parts 2 baris dengan kedua baris diketahui wajib menjadikan selisih sebagai target.'
            );
          } else {
            const diff = Math.abs(getKnownRowTotal(row1) - getKnownRowTotal(row2));
            if (diff !== problem.finalAnswer) {
              errors.push(
                `Konsistensi equal-parts 2 baris gagal: selisih (${diff}) !== finalAnswer (${problem.finalAnswer}).`
              );
            }
          }
        } else if ((row1Known && !row2Known) || (!row1Known && row2Known)) {
          const knownRow = row1Known ? row1 : row2;
          const unknownRow = row1Known ? row2 : row1;
          const knownTotal = getKnownRowTotal(knownRow);
          const unknownSegs = unknownRow.segments.filter((s) => s.isUnknown);
          const otherKnownSum = unknownRow.segments.reduce(
            (sum, s) => sum + (s.value ?? 0),
            0
          );

          if (isNonNegInt(problem.differenceValue)) {
            if (unknownSegs.length === 1 && !unknownRow.totalIsUnknown) {
              if (
                Math.abs(knownTotal - (otherKnownSum + problem.finalAnswer)) !==
                problem.differenceValue
              ) {
                errors.push(
                  `Konsistensi equal-parts 2 baris gagal pada baris "${unknownRow.id}".`
                );
              }
            } else if (unknownSegs.length === 0 && unknownRow.totalIsUnknown === true) {
              if (
                otherKnownSum !== problem.finalAnswer ||
                Math.abs(knownTotal - problem.finalAnswer) !== problem.differenceValue
              ) {
                errors.push(
                  `Konsistensi equal-parts 2 baris gagal untuk totalIsUnknown pada baris "${unknownRow.id}".`
                );
              }
            }
          } else if (isNonNegInt(unknownRow.totalValue) && unknownSegs.length === 1) {
            if (otherKnownSum + problem.finalAnswer !== unknownRow.totalValue) {
              errors.push(
                `Konsistensi equal-parts 2 baris gagal: ${otherKnownSum} + ${problem.finalAnswer} !== ${unknownRow.totalValue}.`
              );
            }
          } else {
            errors.push(
              'Soal equal-parts 2 baris wajib memiliki differenceValue atau totalValue yang terhubung dengan finalAnswer.'
            );
          }
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

const barModelCoreShape = {
  title: z.string().trim().min(3).max(150),
  category: barModelCategorySchema,
  difficulty: barModelDifficultySchema,
  illustration: z.string().trim().min(1).max(50),
  story: z.string().trim().min(15).max(800),
  unit: z.string().trim().min(1).max(50),
  bars: z.array(barRowSchema).min(1).max(2),
  differenceLabel: z.string().trim().min(1).max(100).optional(),
  differenceValue: z.number().int().min(0).nullable().optional(),
  steps: z.array(barModelStepSchema).min(2).max(4),
  finalAnswer: z.number().int().min(0),
  parentTip: z.string().trim().min(10).max(500),
  isActive: z.boolean().optional(),
  createdAt: z.string().optional(),
};

function applyIntegrityRefinement(
  val: BarModelProblemCandidate,
  ctx: z.RefinementCtx
): void {
  const result = validateBarModelProblemIntegrity(val);
  if (!result.valid) {
    for (const message of result.errors) {
      ctx.addIssue({
        code: 'custom',
        message,
      });
    }
  }
}

export const barModelProblemSchema = z
  .object({
    id: z.string().trim().min(1).max(100),
    ...barModelCoreShape,
  })
  .superRefine(applyIntegrityRefinement);

export const barModelBatchItemSchema = z
  .object({
    id: z.string().trim().min(1).max(100).optional(),
    ...barModelCoreShape,
  })
  .superRefine(applyIntegrityRefinement);

export const barModelBatchSchema = z.object({
  items: z.array(barModelBatchItemSchema).min(1).max(3),
});

export const BAR_MODEL_JSON_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          category: {
            type: 'string',
            enum: ['part-whole', 'comparison', 'equal-parts', 'two-step'],
          },
          difficulty: {
            type: 'string',
            enum: ['dasar', 'menengah', 'tantangan'],
          },
          illustration: { type: 'string' },
          story: { type: 'string' },
          unit: { type: 'string' },
          bars: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                rowLabel: { type: 'string' },
                segments: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      label: { type: 'string' },
                      value: { type: 'integer', nullable: true },
                      isUnknown: { type: 'boolean' },
                      color: {
                        type: 'string',
                        enum: ['sky', 'mint', 'peach', 'lemon', 'lavender', 'pink'],
                      },
                      units: { type: 'integer' },
                    },
                    required: ['id', 'label', 'value', 'isUnknown', 'color'],
                  },
                },
                totalLabel: { type: 'string' },
                totalValue: { type: 'integer', nullable: true },
                totalIsUnknown: { type: 'boolean' },
              },
              required: ['id', 'rowLabel', 'segments'],
            },
          },
          differenceLabel: { type: 'string' },
          differenceValue: { type: 'integer', nullable: true },
          steps: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'integer' },
                prompt: { type: 'string' },
                stepType: {
                  type: 'string',
                  enum: ['identify-model', 'choose-operation', 'calculate-answer'],
                },
                hint: { type: 'string' },
                targetSlotId: { type: 'string' },
                choices: {
                  type: 'array',
                  items: { type: 'string' },
                },
                correctChoice: { type: 'string' },
                explanation: { type: 'string' },
              },
              required: [
                'id',
                'prompt',
                'stepType',
                'hint',
                'choices',
                'correctChoice',
                'explanation',
              ],
            },
          },
          finalAnswer: { type: 'integer' },
          parentTip: { type: 'string' },
        },
        required: [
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
        ],
      },
    },
  },
  required: ['items'],
};
