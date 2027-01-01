import { describe, expect, it } from 'vitest';
import { STATIC_SAKAMOTO_PROBLEMS } from '../data/sakamotoProblems';
import {
  sakamotoProblemSchema,
  validateSakamotoProblemIntegrity,
} from './sakamotoSchema';

describe('sakamotoSchema & integrity', () => {
  it('validates all STATIC_SAKAMOTO_PROBLEMS with zero errors', () => {
    for (const problem of STATIC_SAKAMOTO_PROBLEMS) {
      const parsed = sakamotoProblemSchema.safeParse(problem);
      expect(parsed.success, `Failed schema for ${problem.id}`).toBe(true);
      const integrity = validateSakamotoProblemIntegrity(problem);
      expect(integrity.valid, `Failed integrity for ${problem.id}: ${integrity.errors.join('; ')}`).toBe(true);
    }
  });

  it('rejects broken finalAnswer or mismatched unknown equivalence', () => {
    const broken = {
      ...STATIC_SAKAMOTO_PROBLEMS[0],
      finalAnswer: 999,
      diagram: {
        ...STATIC_SAKAMOTO_PROBLEMS[0].diagram,
        nodes: [
          { id: 'dina', label: 'Dina', value: 12, isUnknown: true, color: 'sky' as const },
          { id: 'raka', label: 'Raka', value: null, isUnknown: true, color: 'mint' as const },
        ],
      },
    };
    const integrity = validateSakamotoProblemIntegrity(broken);
    expect(integrity.valid).toBe(false);
    expect(integrity.errors.length).toBeGreaterThanOrEqual(2);
  });

  it('rejects relation pointing to missing node id', () => {
    const broken = {
      ...STATIC_SAKAMOTO_PROBLEMS[0],
      diagram: {
        ...STATIC_SAKAMOTO_PROBLEMS[0].diagram,
        relations: [
          {
            id: 'rel-bad',
            fromId: 'ghost',
            toId: 'raka',
            operator: '+' as const,
            label: 'bad',
            value: 5,
            isUnknown: false,
          },
        ],
      },
    };
    const integrity = validateSakamotoProblemIntegrity(broken);
    expect(integrity.valid).toBe(false);
    expect(integrity.errors.some((e) => e.includes('ghost'))).toBe(true);
  });
});
