export interface MathQuestion {
  id: string;
  a: number;
  b: number;
  operator: '+' | '-';
  prompt: string;
  answer: number;
  options: number[];
}

export interface OddOneOutPair {
  base: string;
  odd: string;
  label: string;
}

export interface OddOneOutRound {
  gridSize: 3 | 4;
  totalCells: number;
  oddIndex: number;
  base: string;
  odd: string;
  label: string;
  cells: string[];
}

export type MemoryMode = 'gambar' | 'cerdas';

export interface MemoryCardItem {
  uid: string;
  pairId: string;
  display: string;
  sublabel?: string;
  kind: 'emoji' | 'equation' | 'answer';
}

export const ODD_ONE_OUT_PAIRS: OddOneOutPair[] = [
  { base: '🐱', odd: '🐯', label: 'Harimau' },
  { base: '🐶', odd: '🦊', label: 'Rubah' },
  { base: '🍎', odd: '🍅', label: 'Tomat' },
  { base: '🐸', odd: '🐢', label: 'Kura-kura' },
  { base: '🌞', odd: '🌻', label: 'Bunga' },
  { base: '🚗', odd: '🚕', label: 'Taksi' },
  { base: '🐻', odd: '🐼', label: 'Panda' },
  { base: '🦆', odd: '🦢', label: 'Angsa' },
  { base: '🍊', odd: '🍑', label: 'Persik' },
  { base: '⭐', odd: '🌟', label: 'Bintang Berkilau' },
  { base: '🐰', odd: '🐹', label: 'Hamster' },
  { base: '🧁', odd: '🍰', label: 'Kue' },
];

const MEMORY_EMOJIS: { emoji: string; label: string }[] = [
  { emoji: '🚀', label: 'Roket' },
  { emoji: '🐱', label: 'Kucing' },
  { emoji: '🍎', label: 'Apel' },
  { emoji: '🦕', label: 'Dino' },
  { emoji: '🌈', label: 'Pelangi' },
  { emoji: '🎈', label: 'Balon' },
  { emoji: '🐬', label: 'Lumba' },
  { emoji: '🍓', label: 'Stroberi' },
];

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateMathQuestion(
  maxNumber: 10 | 20,
  idPrefix = 'q'
): MathQuestion {
  const operator: '+' | '-' = Math.random() < 0.55 ? '+' : '-';
  let a = 1;
  let b = 1;
  let answer = 2;

  if (operator === '+') {
    answer = randInt(2, maxNumber);
    a = randInt(1, answer - 1);
    b = answer - a;
  } else {
    a = randInt(2, maxNumber);
    b = randInt(1, a - 1);
    answer = a - b;
  }

  const optionsSet = new Set<number>([answer]);
  const offsets = shuffleArray([-3, -2, -1, 1, 2, 3, 4, -4]);
  for (const offset of offsets) {
    if (optionsSet.size >= 4) break;
    const candidate = answer + offset;
    if (candidate >= 0 && candidate <= maxNumber + 2) {
      optionsSet.add(candidate);
    }
  }
  while (optionsSet.size < 4) {
    optionsSet.add(randInt(0, maxNumber));
  }

  return {
    id: `${idPrefix}-${a}${operator}${b}-${randInt(100, 999)}`,
    a,
    b,
    operator,
    prompt: `${a} ${operator} ${b}`,
    answer,
    options: shuffleArray(Array.from(optionsSet)),
  };
}

export function generateMathRound(
  maxNumber: 10 | 20,
  count = 5
): MathQuestion[] {
  const questions: MathQuestion[] = [];
  const usedPrompts = new Set<string>();

  let guard = 0;
  while (questions.length < count && guard < 40) {
    guard += 1;
    const q = generateMathQuestion(maxNumber, `q${questions.length + 1}`);
    if (!usedPrompts.has(q.prompt)) {
      usedPrompts.add(q.prompt);
      questions.push(q);
    }
  }

  return questions;
}

export function generateOddOneOutRound(
  gridSize: 3 | 4,
  excludeBase?: string
): OddOneOutRound {
  const pool = excludeBase
    ? ODD_ONE_OUT_PAIRS.filter((p) => p.base !== excludeBase)
    : ODD_ONE_OUT_PAIRS;
  const pair = pool[randInt(0, pool.length - 1)] ?? ODD_ONE_OUT_PAIRS[0];
  const totalCells = gridSize * gridSize;
  const oddIndex = randInt(0, totalCells - 1);
  const cells = Array.from({ length: totalCells }, (_, i) =>
    i === oddIndex ? pair.odd : pair.base
  );

  return {
    gridSize,
    totalCells,
    oddIndex,
    base: pair.base,
    odd: pair.odd,
    label: pair.label,
    cells,
  };
}

export function generateMemoryDeck(
  totalCards: 6 | 8 | 12,
  mode: MemoryMode
): MemoryCardItem[] {
  const pairCount = totalCards / 2;

  if (mode === 'gambar') {
    const chosen = shuffleArray(MEMORY_EMOJIS).slice(0, pairCount);
    const cards: MemoryCardItem[] = [];
    chosen.forEach((item, idx) => {
      const pairId = `pair-${idx}`;
      cards.push(
        {
          uid: `${pairId}-a`,
          pairId,
          display: item.emoji,
          sublabel: item.label,
          kind: 'emoji',
        },
        {
          uid: `${pairId}-b`,
          pairId,
          display: item.emoji,
          sublabel: item.label,
          kind: 'emoji',
        }
      );
    });
    return shuffleArray(cards);
  }

  // Mode Cerdas: unique answer per equation so matches are unambiguous.
  const cards: MemoryCardItem[] = [];
  const usedAnswers = new Set<number>();
  let guard = 0;

  while (usedAnswers.size < pairCount && guard < 80) {
    guard += 1;
    const isAdd = Math.random() < 0.6;
    let a = 1;
    let b = 1;
    let answer = 2;

    if (isAdd) {
      answer = randInt(3, 18);
      a = randInt(1, answer - 1);
      b = answer - a;
    } else {
      a = randInt(5, 18);
      b = randInt(1, a - 2);
      answer = a - b;
    }

    if (usedAnswers.has(answer)) continue;
    usedAnswers.add(answer);

    const pairId = `smart-${answer}`;
    const symbol = isAdd ? '+' : '-';
    cards.push(
      {
        uid: `${pairId}-eq`,
        pairId,
        display: `${a} ${symbol} ${b}`,
        kind: 'equation',
      },
      {
        uid: `${pairId}-ans`,
        pairId,
        display: String(answer),
        kind: 'answer',
      }
    );
  }

  return shuffleArray(cards);
}
