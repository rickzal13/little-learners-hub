import { describe, expect, it } from 'vitest';
import { STATIC_SAKAMOTO_PROBLEMS } from '../data/sakamotoProblems';
import {
  createSakamotoSession,
  filterSakamotoProblems,
  getMaskedDiagramSlots,
  goToNextSakamotoProblem,
  goToSakamotoProblemAtIndex,
  normalizeSakamotoInput,
  SAKAMOTO_STARS_PER_PROBLEM,
  submitSakamotoStepAnswer,
} from './sakamoto';

describe('sakamoto pure logic', () => {
  it('filters by category and difficulty', () => {
    const filtered = filterSakamotoProblems(
      STATIC_SAKAMOTO_PROBLEMS,
      'sum-difference',
      'dasar'
    );
    expect(filtered.length).toBeGreaterThan(0);
    expect(
      filtered.every(
        (p) => p.category === 'sum-difference' && p.difficulty === 'dasar'
      )
    ).toBe(true);
  });

  it('normalizes numeric leading zeros without turning empty into 0', () => {
    expect(normalizeSakamotoInput('007')).toBe('7');
    expect(normalizeSakamotoInput('  ')).toBe('');
    expect(normalizeSakamotoInput('Raka')).toBe('Raka');
  });

  it('masks unknown diagram slots during grasp/diagram steps to prevent spoilers', () => {
    const problem = STATIC_SAKAMOTO_PROBLEMS[0]; // sk-01, unknown node 'raka'
    const maskedInitial = getMaskedDiagramSlots(problem, [], 'playing');
    expect(maskedInitial.has('raka')).toBe(true);

    const maskedAfterReveal = getMaskedDiagramSlots(problem, ['raka'], 'playing');
    expect(maskedAfterReveal.has('raka')).toBe(false);

    const maskedDone = getMaskedDiagramSlots(problem, [], 'problem-done');
    expect(maskedDone.size).toBe(0);
  });

  it('advances through 3 steps and awards +2 stars only once per problem', () => {
    const problem = STATIC_SAKAMOTO_PROBLEMS[0];
    let state = createSakamotoSession([problem], 0, []);

    // Wrong answer keeps step and enables hint
    const wrong = submitSakamotoStepAnswer(state, 'Dina');
    expect(wrong.isCorrect).toBe(false);
    expect(wrong.nextState.showHint).toBe(true);
    expect(wrong.nextState.currentStepIndex).toBe(0);
    state = wrong.nextState;

    // Correct step 1 (grasp)
    const s1 = submitSakamotoStepAnswer(state, problem.steps[0].correctChoice);
    expect(s1.isCorrect).toBe(true);
    expect(s1.problemCompleted).toBe(false);
    expect(s1.starsAwarded).toBe(0);
    state = s1.nextState;

    // Correct step 2 (diagram) reveals target slot
    const s2 = submitSakamotoStepAnswer(state, problem.steps[1].correctChoice);
    expect(s2.isCorrect).toBe(true);
    expect(s2.nextState.revealedSlotIds).toContain('raka');
    state = s2.nextState;

    // Correct step 3 (compute) completes problem & awards +2 stars
    const s3 = submitSakamotoStepAnswer(state, problem.steps[2].correctChoice);
    expect(s3.isCorrect).toBe(true);
    expect(s3.problemCompleted).toBe(true);
    expect(s3.starsAwarded).toBe(SAKAMOTO_STARS_PER_PROBLEM);
    expect(s3.nextState.completedProblemIds).toContain(problem.id);

    // Repeating same problem awards 0 stars
    let repeatState = createSakamotoSession([problem], 0, [problem.id]);
    repeatState = submitSakamotoStepAnswer(repeatState, problem.steps[0].correctChoice).nextState;
    repeatState = submitSakamotoStepAnswer(repeatState, problem.steps[1].correctChoice).nextState;
    const repeatEnd = submitSakamotoStepAnswer(repeatState, problem.steps[2].correctChoice);
    expect(repeatEnd.problemCompleted).toBe(true);
    expect(repeatEnd.starsAwarded).toBe(0);
  });

  it('navigates between problems cleanly and resets step state', () => {
    const state = createSakamotoSession(STATIC_SAKAMOTO_PROBLEMS.slice(0, 2));
    const jumped = goToSakamotoProblemAtIndex(state, 1);
    expect(jumped.currentProblemIndex).toBe(1);
    expect(jumped.currentStepIndex).toBe(0);
    const done = goToNextSakamotoProblem(jumped);
    expect(done.phase).toBe('session-done');
  });
});
