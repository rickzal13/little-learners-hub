import type {
  BarModelCategory,
  BarModelDifficulty,
  BarModelProblem,
  BarModelStep,
  BarRow,
} from './types';

export const BAR_MODEL_STARS_PER_PROBLEM = 2;

export interface BarModelFeedback {
  tone: 'ok' | 'nudge';
  message: string;
}

export interface BarModelSessionState {
  problems: BarModelProblem[];
  currentProblemIndex: number;
  currentStepIndex: number;
  placedSlotIds: string[];
  attemptsOnStep: number;
  showHint: boolean;
  lastFeedback: BarModelFeedback | null;
  completedProblemIds: string[];
  starsEarnedThisSession: number;
  phase: 'playing' | 'problem-done' | 'session-done';
}

export interface StepValidationResult {
  isCorrect: boolean;
  normalizedSubmitted: string;
  expected: string;
}

export interface SubmitStepResult {
  nextState: BarModelSessionState;
  isCorrect: boolean;
  problemCompleted: boolean;
  starsAwarded: number;
}

export function filterBarModelProblems(
  problems: BarModelProblem[],
  category?: BarModelCategory | 'semua',
  difficulty?: BarModelDifficulty | 'semua'
): BarModelProblem[] {
  return problems.filter((problem) => {
    if (problem.isActive === false) return false;
    if (category && category !== 'semua' && problem.category !== category) {
      return false;
    }
    if (
      difficulty &&
      difficulty !== 'semua' &&
      problem.difficulty !== difficulty
    ) {
      return false;
    }
    return true;
  });
}

export function createBarModelSession(
  problems: BarModelProblem[],
  startIndex = 0,
  alreadyCompletedIds: string[] = []
): BarModelSessionState {
  const uniqueCompletedIds = Array.from(
    new Set(
      alreadyCompletedIds
        .map((id) => (typeof id === 'string' ? id.trim() : ''))
        .filter((id) => id.length > 0)
    )
  );

  if (problems.length === 0) {
    return {
      problems: [],
      currentProblemIndex: 0,
      currentStepIndex: 0,
      placedSlotIds: [],
      attemptsOnStep: 0,
      showHint: false,
      lastFeedback: null,
      completedProblemIds: uniqueCompletedIds,
      starsEarnedThisSession: 0,
      phase: 'session-done',
    };
  }

  const normalizedIndex = Number.isFinite(startIndex)
    ? Math.trunc(startIndex)
    : 0;
  const safeIndex = Math.max(0, Math.min(normalizedIndex, problems.length - 1));

  return {
    problems,
    currentProblemIndex: safeIndex,
    currentStepIndex: 0,
    placedSlotIds: [],
    attemptsOnStep: 0,
    showHint: false,
    lastFeedback: null,
    completedProblemIds: uniqueCompletedIds,
    starsEarnedThisSession: 0,
    phase: 'playing',
  };
}

/**
 * Trims whitespace and normalizes leading zeros ONLY for pure digit strings,
 * so empty or whitespace-only inputs remain "" and never coerce to "0".
 */
export function normalizeBarModelInput(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d+$/.test(trimmed)) {
    return trimmed.replace(/^0+(?=\d)/, '');
  }
  return trimmed;
}

export function validateStepAnswer(
  step: BarModelStep,
  submitted: string
): StepValidationResult {
  const normalizedSubmitted = normalizeBarModelInput(submitted);
  const expected = normalizeBarModelInput(step.correctChoice);
  const isCorrect =
    normalizedSubmitted.length > 0 && normalizedSubmitted === expected;

  return {
    isCorrect,
    normalizedSubmitted,
    expected,
  };
}

export function getPendingIdentifySlots(
  problem: BarModelProblem,
  placedSlotIds: string[]
): Set<string> {
  const placedSet = new Set(placedSlotIds);
  const pending = new Set<string>();

  for (const step of problem.steps) {
    if (
      step.stepType === 'identify-model' &&
      step.targetSlotId &&
      !placedSet.has(step.targetSlotId)
    ) {
      pending.add(step.targetSlotId);
    }
  }

  return pending;
}

export function submitStepAnswer(
  state: BarModelSessionState,
  submitted: string
): SubmitStepResult {
  if (state.phase !== 'playing') {
    return {
      nextState: state,
      isCorrect: false,
      problemCompleted: false,
      starsAwarded: 0,
    };
  }

  const currentProblem = state.problems[state.currentProblemIndex];
  const currentStep = currentProblem?.steps[state.currentStepIndex];

  if (!currentProblem || !currentStep) {
    return {
      nextState: state,
      isCorrect: false,
      problemCompleted: false,
      starsAwarded: 0,
    };
  }

  const { isCorrect } = validateStepAnswer(currentStep, submitted);

  if (!isCorrect) {
    const nextState: BarModelSessionState = {
      ...state,
      attemptsOnStep: state.attemptsOnStep + 1,
      showHint: true,
      lastFeedback: {
        tone: 'nudge',
        message: 'Belum tepat, yuk coba lagi! Lihat petunjuk di bawah ya.',
      },
    };

    return {
      nextState,
      isCorrect: false,
      problemCompleted: false,
      starsAwarded: 0,
    };
  }

  const nextPlacedSlotIds =
    currentStep.targetSlotId &&
    !state.placedSlotIds.includes(currentStep.targetSlotId)
      ? [...state.placedSlotIds, currentStep.targetSlotId]
      : state.placedSlotIds;

  const isFinalStep = state.currentStepIndex >= currentProblem.steps.length - 1;

  if (!isFinalStep) {
    const nextState: BarModelSessionState = {
      ...state,
      currentStepIndex: state.currentStepIndex + 1,
      placedSlotIds: nextPlacedSlotIds,
      attemptsOnStep: 0,
      showHint: false,
      lastFeedback: {
        tone: 'ok',
        message: currentStep.explanation,
      },
    };

    return {
      nextState,
      isCorrect: true,
      problemCompleted: false,
      starsAwarded: 0,
    };
  }

  const alreadyCompleted = state.completedProblemIds.includes(currentProblem.id);
  const starsAwarded = alreadyCompleted ? 0 : BAR_MODEL_STARS_PER_PROBLEM;
  const nextCompletedIds = alreadyCompleted
    ? state.completedProblemIds
    : [...state.completedProblemIds, currentProblem.id];
  const isLastProblem = state.currentProblemIndex >= state.problems.length - 1;

  const nextState: BarModelSessionState = {
    ...state,
    placedSlotIds: nextPlacedSlotIds,
    attemptsOnStep: 0,
    showHint: false,
    lastFeedback: {
      tone: 'ok',
      message: currentStep.explanation,
    },
    completedProblemIds: nextCompletedIds,
    starsEarnedThisSession: state.starsEarnedThisSession + starsAwarded,
    phase: isLastProblem ? 'session-done' : 'problem-done',
  };

  return {
    nextState,
    isCorrect: true,
    problemCompleted: true,
    starsAwarded,
  };
}

export function goToProblemAtIndex(
  state: BarModelSessionState,
  targetIndex: number
): BarModelSessionState {
  if (state.problems.length === 0) {
    return state;
  }
  const clamped = Math.max(0, Math.min(state.problems.length - 1, targetIndex));
  if (clamped === state.currentProblemIndex && state.phase === 'playing') {
    return state;
  }

  return {
    ...state,
    currentProblemIndex: clamped,
    currentStepIndex: 0,
    placedSlotIds: [],
    attemptsOnStep: 0,
    showHint: false,
    lastFeedback: null,
    phase: 'playing',
  };
}

export function goToNextProblem(
  state: BarModelSessionState
): BarModelSessionState {
  if (
    state.problems.length === 0 ||
    state.currentProblemIndex >= state.problems.length - 1
  ) {
    return {
      ...state,
      phase: 'session-done',
    };
  }

  return {
    ...state,
    currentProblemIndex: state.currentProblemIndex + 1,
    currentStepIndex: 0,
    placedSlotIds: [],
    attemptsOnStep: 0,
    showHint: false,
    lastFeedback: null,
    phase: 'playing',
  };
}

const MIN_SEGMENT_WIDTH_PCT = 18;

/**
 * Computes proportional percentage widths (0..100) for every segment across `bars`,
 * always treating `segment.value` as the total value of that segment (never `value * units`)
 * and guaranteeing every segment has at least 18% width for readability.
 */
export function computeRowWidths(bars: BarRow[]): Map<string, number> {
  const widths = new Map<string, number>();
  if (bars.length === 0) return widths;

  const knownRowTotals = bars
    .map((row) => {
      if (row.totalValue !== undefined && row.totalValue !== null) {
        return row.totalValue;
      }
      if (row.segments.every((seg) => seg.value !== null)) {
        return row.segments.reduce((sum, seg) => sum + (seg.value ?? 0), 0);
      }
      return null;
    })
    .filter((val): val is number => val !== null && val > 0);

  const referenceTotal =
    knownRowTotals.length > 0 ? Math.max(...knownRowTotals) : 100;

  const rowEffectiveValues = bars.map((row) => {
    const knownSum = row.segments.reduce(
      (sum, seg) => sum + (seg.value ?? 0),
      0
    );
    const unknownCount = row.segments.filter((seg) => seg.value === null).length;

    let unknownFill = 0;
    if (unknownCount > 0) {
      if (
        row.totalValue !== undefined &&
        row.totalValue !== null &&
        row.totalValue > knownSum
      ) {
        unknownFill = (row.totalValue - knownSum) / unknownCount;
      } else {
        unknownFill = Math.max(1, (referenceTotal * 0.6) / unknownCount);
      }
    }

    const segmentValues = row.segments.map((seg) =>
      seg.value !== null ? seg.value : unknownFill
    );
    const effectiveTotal = segmentValues.reduce((sum, v) => sum + v, 0);

    return { row, segmentValues, effectiveTotal };
  });

  const maxRowTotal = Math.max(
    ...rowEffectiveValues.map((entry) => entry.effectiveTotal),
    1
  );

  for (const { row, segmentValues, effectiveTotal } of rowEffectiveValues) {
    const count = row.segments.length;
    if (count === 0) continue;

    const minRowWidth = Math.min(100, count * MIN_SEGMENT_WIDTH_PCT);
    const rawRowWidth =
      effectiveTotal > 0 ? (effectiveTotal / maxRowTotal) * 100 : minRowWidth;
    const targetRowWidth = Math.max(minRowWidth, Math.min(100, rawRowWidth));

    if (effectiveTotal <= 0) {
      const equalPct = Math.max(MIN_SEGMENT_WIDTH_PCT, targetRowWidth / count);
      for (const seg of row.segments) {
        widths.set(seg.id, Number(equalPct.toFixed(2)));
      }
      continue;
    }

    const assigned = new Array<number>(count).fill(0);
    const locked = new Array<boolean>(count).fill(false);
    let remainingWidth = targetRowWidth;
    let remainingValue = effectiveTotal;

    // Water-filling pass so segments below MIN_SEGMENT_WIDTH_PCT get floored to 18%
    // and the remaining width is distributed proportionally across larger segments.
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < count; i += 1) {
        if (locked[i]) continue;
        const share =
          remainingValue > 0
            ? (segmentValues[i] / remainingValue) * remainingWidth
            : remainingWidth / Math.max(1, count - locked.filter(Boolean).length);
        if (share < MIN_SEGMENT_WIDTH_PCT) {
          assigned[i] = MIN_SEGMENT_WIDTH_PCT;
          locked[i] = true;
          remainingWidth -= MIN_SEGMENT_WIDTH_PCT;
          remainingValue -= segmentValues[i];
          changed = true;
        }
      }
    }

    const unlockedCount = locked.filter((isLocked) => !isLocked).length;
    for (let i = 0; i < count; i += 1) {
      if (!locked[i]) {
        const share =
          remainingValue > 0
            ? (segmentValues[i] / remainingValue) * remainingWidth
            : remainingWidth / Math.max(1, unlockedCount);
        assigned[i] = Math.max(MIN_SEGMENT_WIDTH_PCT, share);
      }
      widths.set(row.segments[i].id, Number(assigned[i].toFixed(2)));
    }
  }

  return widths;
}
