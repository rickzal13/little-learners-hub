import { z } from 'zod';
import { barColorSchema } from './barModelSchema';
import { normalizeSakamotoInput } from './sakamoto';
import type { SakamotoProblem } from './types';

export const sakamotoCategorySchema = z.enum([
  'sum-difference',
  'part-whole',
  'comparison-ratio',
]);

export const sakamotoDifficultySchema = z.enum([
  'dasar',
  'menengah',
  'tantangan',
]);

export const sakamotoStepTypeSchema = z.enum(['grasp', 'diagram', 'compute']);

export const sakamotoOperatorSchema = z.enum([
  '+',
  '-',
  '×',
  '÷',
  'diff',
  'total',
]);

export const sakamotoNodeSchema = z.object({
  id: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(80),
  value: z.number().int().min(0).nullable(),
  isUnknown: z.boolean().optional(),
  color: barColorSchema,
});

export const sakamotoRelationSchema = z.object({
  id: z.string().trim().min(1).max(60),
  fromId: z.string().trim().min(1).max(60),
  toId: z.string().trim().min(1).max(60),
  operator: sakamotoOperatorSchema,
  label: z.string().trim().min(1).max(80),
  value: z.number().int().min(0).nullable(),
  isUnknown: z.boolean().optional(),
});

export const sakamotoDiagramSchema = z.object({
  nodes: z.array(sakamotoNodeSchema).min(2).max(4),
  relations: z.array(sakamotoRelationSchema).min(1).max(4),
});

export const sakamotoStepSchema = z.object({
  id: z.number().int().min(1).max(6),
  prompt: z.string().trim().min(5).max(240),
  stepType: sakamotoStepTypeSchema,
  hint: z.string().trim().min(3).max(240),
  targetSlotId: z.string().trim().min(1).max(80).optional(),
  choices: z.array(z.string().trim().min(1).max(120)).min(2).max(4),
  correctChoice: z.string().trim().min(1).max(120),
  explanation: z.string().trim().min(5).max(300),
});

export type SakamotoProblemCandidate = Omit<SakamotoProblem, 'id'> & {
  id?: string;
};

export interface SakamotoIntegrityResult {
  valid: boolean;
  errors: string[];
}

export function validateSakamotoProblemIntegrity(
  problem: SakamotoProblemCandidate
): SakamotoIntegrityResult {
  const errors: string[] = [];

  if (!Array.isArray(problem.graspFacts) || problem.graspFacts.length < 2) {
    errors.push('graspFacts minimal berisi 2 fakta kunci.');
  }

  const nodes = problem.diagram?.nodes ?? [];
  const relations = problem.diagram?.relations ?? [];

  if (nodes.length < 2 || nodes.length > 4) {
    errors.push('diagram.nodes harus berisi 2 sampai 4 node.');
  }
  if (relations.length < 1 || relations.length > 4) {
    errors.push('diagram.relations harus berisi 1 sampai 4 relasi.');
  }

  const nodeIds = new Set<string>();
  const validSlotIds = new Set<string>();
  let unknownCount = 0;

  for (const node of nodes) {
    const id = node.id.trim();
    if (nodeIds.has(id)) {
      errors.push(`Duplikat node id "${id}".`);
    } else {
      nodeIds.add(id);
      validSlotIds.add(id);
    }

    if (Boolean(node.isUnknown) !== (node.value === null)) {
      errors.push(
        `Node "${id}" melanggar ekuivalensi isUnknown === (value === null).`
      );
    }
    if (node.isUnknown) unknownCount += 1;
  }

  const relationIds = new Set<string>();
  for (const rel of relations) {
    const id = rel.id.trim();
    if (relationIds.has(id)) {
      errors.push(`Duplikat relation id "${id}".`);
    } else {
      relationIds.add(id);
      validSlotIds.add(id);
    }

    if (!nodeIds.has(rel.fromId) || !nodeIds.has(rel.toId)) {
      errors.push(
        `Relasi "${id}" merujuk node yang tidak ada (${rel.fromId} -> ${rel.toId}).`
      );
    }
    if (Boolean(rel.isUnknown) !== (rel.value === null)) {
      errors.push(
        `Relasi "${id}" melanggar ekuivalensi isUnknown === (value === null).`
      );
    }
    if (rel.isUnknown) unknownCount += 1;
  }

  if (unknownCount === 0) {
    errors.push(
      'Diagram Sakamoto wajib memiliki minimal satu node atau relasi yang belum diketahui (isUnknown: true).'
    );
  }

  if (!Array.isArray(problem.steps) || problem.steps.length !== 3) {
    errors.push('steps Sakamoto wajib berisi tepat 3 langkah (grasp, diagram, compute).');
  } else {
    const [s1, s2, s3] = problem.steps;
    if (s1.stepType !== 'grasp') {
      errors.push('Langkah 1 wajib bertipe "grasp".');
    }
    if (s2.stepType !== 'diagram') {
      errors.push('Langkah 2 wajib bertipe "diagram".');
    }
    if (s3.stepType !== 'compute') {
      errors.push('Langkah 3 wajib bertipe "compute".');
    }

    const stepIds = new Set<number>();
    for (const step of problem.steps) {
      if (stepIds.has(step.id)) {
        errors.push(`Duplikat step id ${step.id}.`);
      } else {
        stepIds.add(step.id);
      }

      if (step.targetSlotId && !validSlotIds.has(step.targetSlotId)) {
        errors.push(
          `Step ${step.id} targetSlotId "${step.targetSlotId}" tidak merujuk ke node/relasi yang valid.`
        );
      }

      const trimmedChoices = step.choices.map((c) => c.trim());
      if (new Set(trimmedChoices).size !== trimmedChoices.length) {
        errors.push(`Step ${step.id} memiliki pilihan duplikat.`);
      }
      if (!step.choices.includes(step.correctChoice)) {
        errors.push(`Step ${step.id} correctChoice harus ada di dalam choices.`);
      }
    }

    if (
      !Number.isInteger(problem.finalAnswer) ||
      problem.finalAnswer < 0 ||
      normalizeSakamotoInput(s3.correctChoice) !== String(problem.finalAnswer)
    ) {
      errors.push(
        `correctChoice pada langkah compute ("${s3.correctChoice}") harus cocok dengan finalAnswer (${problem.finalAnswer}).`
      );
    }
  }

  return { valid: errors.length === 0, errors };
}

const sakamotoCoreShape = {
  title: z.string().trim().min(3).max(150),
  category: sakamotoCategorySchema,
  difficulty: sakamotoDifficultySchema,
  illustration: z.string().trim().min(1).max(50),
  story: z.string().trim().min(15).max(800),
  unit: z.string().trim().min(1).max(50),
  graspFacts: z.array(z.string().trim().min(3).max(160)).min(2).max(4),
  diagram: sakamotoDiagramSchema,
  steps: z.array(sakamotoStepSchema).length(3),
  finalAnswer: z.number().int().min(0),
  parentTip: z.string().trim().min(10).max(500),
  isActive: z.boolean().optional(),
  createdAt: z.string().optional(),
};

function applySakamotoIntegrity(
  val: SakamotoProblemCandidate,
  ctx: z.RefinementCtx
): void {
  const result = validateSakamotoProblemIntegrity(val);
  if (!result.valid) {
    for (const message of result.errors) {
      ctx.addIssue({ code: 'custom', message });
    }
  }
}

export const sakamotoProblemSchema = z
  .object({
    id: z.string().trim().min(1).max(100),
    ...sakamotoCoreShape,
  })
  .superRefine(applySakamotoIntegrity);

export const sakamotoBatchItemSchema = z
  .object({
    id: z.string().trim().min(1).max(100).optional(),
    ...sakamotoCoreShape,
  })
  .superRefine(applySakamotoIntegrity);

export const sakamotoBatchSchema = z.object({
  items: z.array(sakamotoBatchItemSchema).min(1).max(3),
});

/** Compact JSON schema for Gemini & DeepSeek structured output (avoids 400 constraint blowup). */
export const SAKAMOTO_JSON_SCHEMA: Record<string, unknown> = {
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
            enum: ['sum-difference', 'part-whole', 'comparison-ratio'],
          },
          difficulty: {
            type: 'string',
            enum: ['dasar', 'menengah', 'tantangan'],
          },
          illustration: { type: 'string' },
          story: { type: 'string' },
          unit: { type: 'string' },
          graspFacts: {
            type: 'array',
            items: { type: 'string' },
          },
          diagram: {
            type: 'object',
            properties: {
              nodes: {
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
                  },
                  required: ['id', 'label', 'value', 'isUnknown', 'color'],
                },
              },
              relations: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    fromId: { type: 'string' },
                    toId: { type: 'string' },
                    operator: {
                      type: 'string',
                      enum: ['+', '-', '×', '÷', 'diff', 'total'],
                    },
                    label: { type: 'string' },
                    value: { type: 'integer', nullable: true },
                    isUnknown: { type: 'boolean' },
                  },
                  required: [
                    'id',
                    'fromId',
                    'toId',
                    'operator',
                    'label',
                    'value',
                    'isUnknown',
                  ],
                },
              },
            },
            required: ['nodes', 'relations'],
          },
          steps: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'integer' },
                prompt: { type: 'string' },
                stepType: {
                  type: 'string',
                  enum: ['grasp', 'diagram', 'compute'],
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
          'graspFacts',
          'diagram',
          'steps',
          'finalAnswer',
          'parentTip',
        ],
      },
    },
  },
  required: ['items'],
};
