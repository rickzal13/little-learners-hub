import { describe, expect, it } from 'vitest';
import {
  generateMathQuestion,
  generateMathRound,
  generateMemoryDeck,
  generateOddOneOutRound,
} from './games';

describe('games helpers', () => {
  it('generates math questions within range with 4 unique options including answer', () => {
    for (const max of [10, 20] as const) {
      const q = generateMathQuestion(max);
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options).toContain(q.answer);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThanOrEqual(max);
    }
  });

  it('generates unique math prompts in a 5-question round', () => {
    const round = generateMathRound(20, 5);
    expect(round).toHaveLength(5);
    expect(new Set(round.map((q) => q.prompt)).size).toBe(5);
  });

  it('generates odd-one-out grids with exactly one differing item', () => {
    for (const size of [3, 4] as const) {
      const round = generateOddOneOutRound(size);
      expect(round.cells).toHaveLength(size * size);
      const oddCount = round.cells.filter((c) => c === round.odd).length;
      expect(oddCount).toBe(1);
      expect(round.cells[round.oddIndex]).toBe(round.odd);
    }
  });

  it('generates memory decks with matching pairs in both modes', () => {
    for (const total of [6, 8, 12] as const) {
      for (const mode of ['gambar', 'cerdas'] as const) {
        const deck = generateMemoryDeck(total, mode);
        expect(deck).toHaveLength(total);
        const counts = new Map<string, number>();
        for (const card of deck) {
          counts.set(card.pairId, (counts.get(card.pairId) ?? 0) + 1);
        }
        expect(counts.size).toBe(total / 2);
        for (const c of counts.values()) {
          expect(c).toBe(2);
        }
      }
    }
  });
});
