import { describe, expect, it } from 'vitest';
import { STATIC_BAR_MODEL_PROBLEMS } from '../data/barModelProblems';
import {
  BAR_MODEL_STARS_PER_PROBLEM,
  computeRowWidths,
  createBarModelSession,
  filterBarModelProblems,
  getPendingIdentifySlots,
  goToNextProblem,
  normalizeBarModelInput,
  submitStepAnswer,
  validateStepAnswer,
} from './barModel';
import {
  barModelProblemSchema,
  validateBarModelProblemIntegrity,
} from './barModelSchema';
import type {
  BarModelCategory,
  BarModelDifficulty,
  BarModelProblem,
  BarModelStep,
  BarRow,
} from './types';

describe('STATIC_BAR_MODEL_PROBLEMS curated bank integrity', () => {
  it('contains at least 8 curated problems with unique ids', () => {
    expect(STATIC_BAR_MODEL_PROBLEMS.length).toBeGreaterThanOrEqual(8);
    const ids = STATIC_BAR_MODEL_PROBLEMS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('covers all 4 categories and all 3 difficulties', () => {
    const categories = new Set(STATIC_BAR_MODEL_PROBLEMS.map((p) => p.category));
    const difficulties = new Set(
      STATIC_BAR_MODEL_PROBLEMS.map((p) => p.difficulty)
    );

    const expectedCategories: BarModelCategory[] = [
      'part-whole',
      'comparison',
      'equal-parts',
      'two-step',
    ];
    const expectedDifficulties: BarModelDifficulty[] = [
      'dasar',
      'menengah',
      'tantangan',
    ];

    for (const category of expectedCategories) {
      expect(categories.has(category)).toBe(true);
    }
    for (const difficulty of expectedDifficulties) {
      expect(difficulties.has(difficulty)).toBe(true);
    }
  });

  it.each(STATIC_BAR_MODEL_PROBLEMS.map((p) => [p.id, p] as const))(
    'problem %s passes barModelProblemSchema and validateBarModelProblemIntegrity',
    (_id, problem) => {
      const parsed = barModelProblemSchema.safeParse(problem);
      expect(parsed.success).toBe(true);

      const integrity = validateBarModelProblemIntegrity(problem);
      expect(integrity.valid).toBe(true);
      expect(integrity.errors).toEqual([]);
    }
  );
});

describe('filterBarModelProblems', () => {
  const inactiveProblem: BarModelProblem = {
    ...STATIC_BAR_MODEL_PROBLEMS[0],
    id: 'bm-inactive',
    isActive: false,
  };
  const sampleBank = [...STATIC_BAR_MODEL_PROBLEMS, inactiveProblem];

  it('excludes inactive problems and supports category/difficulty filters', () => {
    const allActive = filterBarModelProblems(sampleBank, 'semua', 'semua');
    expect(allActive.some((p) => p.id === 'bm-inactive')).toBe(false);
    expect(allActive.length).toBe(STATIC_BAR_MODEL_PROBLEMS.length);

    const comparisonMenengah = filterBarModelProblems(
      sampleBank,
      'comparison',
      'menengah'
    );
    expect(comparisonMenengah.length).toBeGreaterThan(0);
    expect(
      comparisonMenengah.every(
        (p) => p.category === 'comparison' && p.difficulty === 'menengah'
      )
    ).toBe(true);
  });
});

describe('normalizeBarModelInput & validateStepAnswer', () => {
  it.each([
    ['018', '18'],
    ['007', '7'],
    ['000', '0'],
    ['0', '0'],
    [' 42 ', '42'],
    ['', ''],
    ['   ', ''],
    ['\t\n ', ''],
    [' 14 + 9 ', '14 + 9'],
    ['015 apel', '015 apel'],
  ])('normalizes %j to %j', (raw, expected) => {
    expect(normalizeBarModelInput(raw)).toBe(expected);
  });

  it('matches normalized numeric answers and never coerces blank input to 0', () => {
    const numericStep: BarModelStep = {
      id: 1,
      prompt: 'Berapa hasilnya?',
      stepType: 'calculate-answer',
      hint: 'Hitung dengan teliti.',
      choices: ['18', '19', '20'],
      correctChoice: '18',
      explanation: 'Benar, 18.',
    };

    expect(validateStepAnswer(numericStep, '018').isCorrect).toBe(true);
    expect(validateStepAnswer(numericStep, ' 18 ').isCorrect).toBe(true);
    expect(validateStepAnswer(numericStep, '19').isCorrect).toBe(false);
    expect(validateStepAnswer(numericStep, '').isCorrect).toBe(false);
    expect(validateStepAnswer(numericStep, '   ').isCorrect).toBe(false);

    const zeroStep: BarModelStep = {
      ...numericStep,
      choices: ['0', '1', '2'],
      correctChoice: '0',
    };
    expect(validateStepAnswer(zeroStep, '0').isCorrect).toBe(true);
    expect(validateStepAnswer(zeroStep, '00').isCorrect).toBe(true);
    expect(validateStepAnswer(zeroStep, '').isCorrect).toBe(false);
    expect(validateStepAnswer(zeroStep, '   ').isCorrect).toBe(false);
  });
});

describe('session progression, slot tracking, and idempotent stars', () => {
  const problemOne = STATIC_BAR_MODEL_PROBLEMS[0]; // 3 steps
  const problemTwo = STATIC_BAR_MODEL_PROBLEMS[1]; // 3 steps

  it('handles empty problem lists and clamps startIndex in createBarModelSession', () => {
    const empty = createBarModelSession([]);
    expect(empty.phase).toBe('session-done');
    expect(empty.problems).toEqual([]);

    const clamped = createBarModelSession([problemOne, problemTwo], 99);
    expect(clamped.phase).toBe('playing');
    expect(clamped.currentProblemIndex).toBe(1);
  });

  it('tracks pending identify slots until placed', () => {
    const twoIdentifyProblem = STATIC_BAR_MODEL_PROBLEMS.find(
      (p) =>
        p.steps.filter((s) => s.stepType === 'identify-model').length >= 2
    )!;
    const identifySlots = twoIdentifyProblem.steps
      .filter((s) => s.stepType === 'identify-model' && s.targetSlotId)
      .map((s) => s.targetSlotId!);

    expect(identifySlots.length).toBeGreaterThanOrEqual(2);

    const initialPending = getPendingIdentifySlots(twoIdentifyProblem, []);
    for (const slotId of identifySlots) {
      expect(initialPending.has(slotId)).toBe(true);
    }

    const afterFirstPlaced = getPendingIdentifySlots(twoIdentifyProblem, [
      identifySlots[0],
    ]);
    expect(afterFirstPlaced.has(identifySlots[0])).toBe(false);
    expect(afterFirstPlaced.has(identifySlots[1])).toBe(true);
  });

  it('handles wrong answers with hint without advancing, then advances on right answers and transitions cleanly', () => {
    let state = createBarModelSession([problemOne, problemTwo]);

    // Wrong answer on step 0
    const wrongChoice = problemOne.steps[0].choices.find(
      (c) => c !== problemOne.steps[0].correctChoice
    )!;
    const wrongRes = submitStepAnswer(state, wrongChoice);
    expect(wrongRes.isCorrect).toBe(false);
    expect(wrongRes.problemCompleted).toBe(false);
    expect(wrongRes.starsAwarded).toBe(0);
    expect(wrongRes.nextState.attemptsOnStep).toBe(1);
    expect(wrongRes.nextState.showHint).toBe(true);
    expect(wrongRes.nextState.currentStepIndex).toBe(0);
    expect(wrongRes.nextState.placedSlotIds).toEqual([]);
    expect(wrongRes.nextState.lastFeedback?.tone).toBe('nudge');

    state = wrongRes.nextState;

    // Correct answer on step 0 (identify-model)
    const step0Res = submitStepAnswer(state, problemOne.steps[0].correctChoice);
    expect(step0Res.isCorrect).toBe(true);
    expect(step0Res.problemCompleted).toBe(false);
    expect(step0Res.starsAwarded).toBe(0);
    expect(step0Res.nextState.currentStepIndex).toBe(1);
    expect(step0Res.nextState.attemptsOnStep).toBe(0);
    expect(step0Res.nextState.showHint).toBe(false);
    expect(step0Res.nextState.placedSlotIds).toEqual([
      problemOne.steps[0].targetSlotId,
    ]);
    state = step0Res.nextState;

    // Correct answer on step 1 (choose-operation)
    const step1Res = submitStepAnswer(state, problemOne.steps[1].correctChoice);
    expect(step1Res.isCorrect).toBe(true);
    expect(step1Res.nextState.currentStepIndex).toBe(2);
    state = step1Res.nextState;

    // Final step on problem 1 using leading-zero equivalent input
    const finalStep1Choice = `0${problemOne.steps[2].correctChoice}`;
    const step2Res = submitStepAnswer(state, finalStep1Choice);
    expect(step2Res.isCorrect).toBe(true);
    expect(step2Res.problemCompleted).toBe(true);
    expect(step2Res.starsAwarded).toBe(BAR_MODEL_STARS_PER_PROBLEM);
    expect(BAR_MODEL_STARS_PER_PROBLEM).toBe(2);
    expect(step2Res.nextState.phase).toBe('problem-done');
    expect(step2Res.nextState.completedProblemIds).toEqual([problemOne.id]);
    expect(step2Res.nextState.starsEarnedThisSession).toBe(2);
    state = step2Res.nextState;

    // Repeat submission while in 'problem-done' does not award extra stars
    const repeatWhileDone = submitStepAnswer(
      state,
      problemOne.steps[2].correctChoice
    );
    expect(repeatWhileDone.isCorrect).toBe(false);
    expect(repeatWhileDone.starsAwarded).toBe(0);
    expect(repeatWhileDone.nextState.starsEarnedThisSession).toBe(2);

    // Repeating the same problem ID in the same session does not double-award stars
    const replayedSameProblemState = {
      ...state,
      currentStepIndex: problemOne.steps.length - 1,
      phase: 'playing' as const,
    };
    const replayRes = submitStepAnswer(
      replayedSameProblemState,
      problemOne.steps[2].correctChoice
    );
    expect(replayRes.isCorrect).toBe(true);
    expect(replayRes.problemCompleted).toBe(true);
    expect(replayRes.starsAwarded).toBe(0);
    expect(replayRes.nextState.starsEarnedThisSession).toBe(2);

    // Transition to next problem via goToNextProblem
    state = goToNextProblem(state);
    expect(state.phase).toBe('playing');
    expect(state.currentProblemIndex).toBe(1);
    expect(state.currentStepIndex).toBe(0);
    expect(state.placedSlotIds).toEqual([]);
    expect(state.attemptsOnStep).toBe(0);
    expect(state.showHint).toBe(false);
    expect(state.lastFeedback).toBeNull();

    // Complete problem 2 -> transitions straight to 'session-done'
    for (const step of problemTwo.steps) {
      const res = submitStepAnswer(state, step.correctChoice);
      expect(res.isCorrect).toBe(true);
      state = res.nextState;
    }

    expect(state.phase).toBe('session-done');
    expect(state.completedProblemIds).toEqual([problemOne.id, problemTwo.id]);
    expect(state.starsEarnedThisSession).toBe(4);

    // Calling goToNextProblem past the last problem stays in 'session-done'
    const afterEnd = goToNextProblem(state);
    expect(afterEnd.phase).toBe('session-done');
  });
});

describe('computeRowWidths', () => {
  it('guarantees every segment width is >= 18% even with extreme ratios', () => {
    const bars: BarRow[] = [
      {
        id: 'row-extreme',
        rowLabel: 'Ekstrem',
        segments: [
          { id: 'tiny', label: 'Kecil', value: 1, isUnknown: false, color: 'sky' },
          { id: 'huge', label: 'Besar', value: 999, isUnknown: false, color: 'mint' },
        ],
        totalValue: 1000,
        totalIsUnknown: false,
      },
    ];

    const widths = computeRowWidths(bars);
    expect(widths.get('tiny')).toBeGreaterThanOrEqual(18);
    expect(widths.get('huge')).toBeGreaterThanOrEqual(18);
  });

  it('treats segment.value as total segment value (NOT multiplied by units)', () => {
    const bars: BarRow[] = [
      {
        id: 'row-units',
        rowLabel: 'Uji Units',
        segments: [
          {
            id: 'seg-with-units',
            label: '5 unit total 20',
            value: 20,
            isUnknown: false,
            color: 'sky',
            units: 5,
          },
          {
            id: 'seg-single',
            label: '1 unit total 20',
            value: 20,
            isUnknown: false,
            color: 'peach',
            units: 1,
          },
        ],
        totalValue: 40,
        totalIsUnknown: false,
      },
    ];

    const widths = computeRowWidths(bars);
    expect(widths.get('seg-with-units')).toBe(50);
    expect(widths.get('seg-single')).toBe(50);
  });

  it('handles unknown/null segments and empty bars gracefully', () => {
    expect(computeRowWidths([]).size).toBe(0);

    const bars: BarRow[] = [
      {
        id: 'row-unknown',
        rowLabel: 'Dengan Tanda Tanya',
        segments: [
          { id: 'known', label: 'Diketahui', value: 12, isUnknown: false, color: 'mint' },
          { id: 'unknown', label: 'Dicari', value: null, isUnknown: true, color: 'lemon' },
        ],
        totalValue: 30,
        totalIsUnknown: false,
      },
    ];

    const widths = computeRowWidths(bars);
    expect(widths.get('known')).toBeGreaterThanOrEqual(18);
    expect(widths.get('unknown')).toBeGreaterThanOrEqual(18);
    expect((widths.get('unknown') ?? 0)).toBeGreaterThan(widths.get('known') ?? 0);
  });
});
