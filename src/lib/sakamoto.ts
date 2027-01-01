import type {
  SakamotoCategory,
  SakamotoDifficulty,
  SakamotoProblem,
  SakamotoStep,
} from './types';

export const SAKAMOTO_STARS_PER_PROBLEM = 2;

export const SAKAMOTO_CATEGORY_META: Record<
  SakamotoCategory,
  { label: string; shortLabel: string; emoji: string; description: string }
> = {
  'sum-difference': {
    label: 'Jumlah & Selisih',
    shortLabel: 'Jumlah/Selisih',
    emoji: '⚖️',
    description: 'Menghubungkan total dan selisih antara dua nilai.',
  },
  'part-whole': {
    label: 'Bagian & Utuh',
    shortLabel: 'Bagian-Utuh',
    emoji: '🔗',
    description: 'Memetakan perubahan dari awal, proses, hingga akhir.',
  },
  'comparison-ratio': {
    label: 'Perbandingan & Kelipatan',
    shortLabel: 'Perbandingan',
    emoji: '📐',
    description: 'Melihat hubungan lipatan atau bagian sama dengan panah.',
  },
};

export const SAKAMOTO_DIFFICULTY_META: Record<
  SakamotoDifficulty,
  { label: string; badgeClass: string }
> = {
  dasar: {
    label: 'Dasar',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  menengah: {
    label: 'Menengah',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  tantangan: {
    label: 'Tantangan',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
  },
};

export interface SakamotoFeedback {
  tone: 'ok' | 'nudge';
  message: string;
}

export interface SakamotoSessionState {
  problems: SakamotoProblem[];
  currentProblemIndex: number;
  currentStepIndex: number;
  revealedSlotIds: string[];
  attemptsOnStep: number;
  showHint: boolean;
  lastFeedback: SakamotoFeedback | null;
  completedProblemIds: string[];
  starsEarnedThisSession: number;
  phase: 'playing' | 'problem-done' | 'session-done';
}

export interface SakamotoStepValidationResult {
  isCorrect: boolean;
  normalizedSubmitted: string;
  expected: string;
}

export interface SubmitSakamotoStepResult {
  nextState: SakamotoSessionState;
  isCorrect: boolean;
  problemCompleted: boolean;
  starsAwarded: number;
}

export function filterSakamotoProblems(
  problems: SakamotoProblem[],
  category?: SakamotoCategory | 'semua',
  difficulty?: SakamotoDifficulty | 'semua'
): SakamotoProblem[] {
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

export function normalizeSakamotoInput(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d+$/.test(trimmed)) {
    return trimmed.replace(/^0+(?=\d)/, '');
  }
  return trimmed;
}

export function validateSakamotoStepAnswer(
  step: SakamotoStep,
  submitted: string
): SakamotoStepValidationResult {
  const normalizedSubmitted = normalizeSakamotoInput(submitted);
  const expected = normalizeSakamotoInput(step.correctChoice);
  const isCorrect =
    normalizedSubmitted.length > 0 && normalizedSubmitted === expected;

  return {
    isCorrect,
    normalizedSubmitted,
    expected,
  };
}

export function createSakamotoSession(
  problems: SakamotoProblem[],
  startIndex = 0,
  alreadyCompletedIds: string[] = []
): SakamotoSessionState {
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
      revealedSlotIds: [],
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
    revealedSlotIds: [],
    attemptsOnStep: 0,
    showHint: false,
    lastFeedback: null,
    completedProblemIds: uniqueCompletedIds,
    starsEarnedThisSession: 0,
    phase: 'playing',
  };
}

/**
 * Returns IDs of nodes/relations whose values must remain masked as '?'
 * until their corresponding diagram step is solved.
 */
export function getMaskedDiagramSlots(
  problem: SakamotoProblem,
  revealedSlotIds: string[],
  phase: SakamotoSessionState['phase']
): Set<string> {
  if (phase === 'problem-done' || phase === 'session-done') {
    return new Set();
  }

  const revealed = new Set(revealedSlotIds);
  const masked = new Set<string>();

  for (const node of problem.diagram.nodes) {
    if ((node.isUnknown || node.value === null) && !revealed.has(node.id)) {
      masked.add(node.id);
    }
  }

  for (const rel of problem.diagram.relations) {
    if ((rel.isUnknown || rel.value === null) && !revealed.has(rel.id)) {
      masked.add(rel.id);
    }
  }

  for (const step of problem.steps) {
    if (
      step.stepType === 'diagram' &&
      step.targetSlotId &&
      !revealed.has(step.targetSlotId)
    ) {
      masked.add(step.targetSlotId);
    }
  }

  return masked;
}

export function submitSakamotoStepAnswer(
  state: SakamotoSessionState,
  submitted: string
): SubmitSakamotoStepResult {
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

  const { isCorrect } = validateSakamotoStepAnswer(currentStep, submitted);

  if (!isCorrect) {
    return {
      nextState: {
        ...state,
        attemptsOnStep: state.attemptsOnStep + 1,
        showHint: true,
        lastFeedback: {
          tone: 'nudge',
          message: 'Belum tepat, yuk coba lagi! Cek petunjuk di bawah ya.',
        },
      },
      isCorrect: false,
      problemCompleted: false,
      starsAwarded: 0,
    };
  }

  const nextRevealedSlotIds =
    currentStep.targetSlotId &&
    !state.revealedSlotIds.includes(currentStep.targetSlotId)
      ? [...state.revealedSlotIds, currentStep.targetSlotId]
      : state.revealedSlotIds;

  const isFinalStep = state.currentStepIndex >= currentProblem.steps.length - 1;

  if (!isFinalStep) {
    return {
      nextState: {
        ...state,
        currentStepIndex: state.currentStepIndex + 1,
        revealedSlotIds: nextRevealedSlotIds,
        attemptsOnStep: 0,
        showHint: false,
        lastFeedback: {
          tone: 'ok',
          message: currentStep.explanation,
        },
      },
      isCorrect: true,
      problemCompleted: false,
      starsAwarded: 0,
    };
  }

  const alreadyCompleted = state.completedProblemIds.includes(currentProblem.id);
  const starsAwarded = alreadyCompleted ? 0 : SAKAMOTO_STARS_PER_PROBLEM;
  const nextCompletedIds = alreadyCompleted
    ? state.completedProblemIds
    : [...state.completedProblemIds, currentProblem.id];
  const isLastProblem = state.currentProblemIndex >= state.problems.length - 1;

  return {
    nextState: {
      ...state,
      revealedSlotIds: nextRevealedSlotIds,
      attemptsOnStep: 0,
      showHint: false,
      lastFeedback: {
        tone: 'ok',
        message: currentStep.explanation,
      },
      completedProblemIds: nextCompletedIds,
      starsEarnedThisSession: state.starsEarnedThisSession + starsAwarded,
      phase: isLastProblem ? 'session-done' : 'problem-done',
    },
    isCorrect: true,
    problemCompleted: true,
    starsAwarded,
  };
}

export function goToSakamotoProblemAtIndex(
  state: SakamotoSessionState,
  targetIndex: number
): SakamotoSessionState {
  if (state.problems.length === 0) return state;
  const clamped = Math.max(0, Math.min(state.problems.length - 1, targetIndex));
  if (clamped === state.currentProblemIndex && state.phase === 'playing') {
    return state;
  }

  return {
    ...state,
    currentProblemIndex: clamped,
    currentStepIndex: 0,
    revealedSlotIds: [],
    attemptsOnStep: 0,
    showHint: false,
    lastFeedback: null,
    phase: 'playing',
  };
}

export function goToNextSakamotoProblem(
  state: SakamotoSessionState
): SakamotoSessionState {
  if (
    state.problems.length === 0 ||
    state.currentProblemIndex >= state.problems.length - 1
  ) {
    return { ...state, phase: 'session-done' };
  }

  return {
    ...state,
    currentProblemIndex: state.currentProblemIndex + 1,
    currentStepIndex: 0,
    revealedSlotIds: [],
    attemptsOnStep: 0,
    showHint: false,
    lastFeedback: null,
    phase: 'playing',
  };
}
