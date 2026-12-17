import { describe, expect, it } from 'vitest';
import {
  answerStep,
  backStep,
  createWizard,
  jumpToStep,
  nextStep,
  resetWizard,
  skipStep,
  wizardProgress,
} from './wizardState';

const steps = [
  { id: 'name', required: true },
  { id: 'style' },
  { id: 'size', required: true },
  { id: 'extras' },
];

describe('wizard navigation', () => {
  it('moves forward once the required step is answered', () => {
    let state = createWizard(steps);
    expect(nextStep(state).refused).toBe(true);
    state = answerStep(state, 'name', 'Cube');
    const move = nextStep(state);
    expect(move.refused).toBe(false);
    expect(move.state.current).toBe(1);
  });

  it('moves back, and back from the first step is a no-op', () => {
    const state = createWizard(steps);
    const first = backStep(state);
    expect(first.refused).toBe(true);
    expect(first.state).toBe(state);
    const answered = answerStep(state, 'name', 'Cube');
    const second = nextStep(answered).state;
    expect(backStep(second).state.current).toBe(0);
  });

  it('skips an optional step but refuses to skip a required one', () => {
    let state = answerStep(createWizard(steps), 'name', 'Cube');
    state = nextStep(state).state;
    const skipped = skipStep(state);
    expect(skipped.refused).toBe(false);
    expect(wizardProgress(skipped.state).done).toBe(2);
    const onRequired = skipStep(createWizard(steps));
    expect(onRequired.refused).toBe(true);
  });

  it('jumps back to any step and to a finished step', () => {
    let state = answerStep(createWizard(steps), 'name', 'Cube');
    state = nextStep(state).state;
    state = skipStep(state).state;
    state = nextStep(answerStep(state, 'size', 4)).state;
    expect(state.current).toBe(3);
    expect(jumpToStep(state, 0).state.current).toBe(0);
    expect(jumpToStep(state, 1).state.current).toBe(1);
  });

  it('refuses to jump forward past an unanswered required step', () => {
    const state = createWizard(steps);
    const move = jumpToStep(state, 3);
    expect(move.refused).toBe(true);
    expect(move.state.current).toBe(0);
    const reachable = jumpToStep(answerStep(state, 'name', 'Cube'), 2);
    expect(reachable.refused).toBe(false);
    expect(reachable.state.current).toBe(2);
  });

  it('refuses an index outside the steps', () => {
    expect(jumpToStep(createWizard(steps), 9).refused).toBe(true);
    expect(jumpToStep(createWizard(steps), -1).refused).toBe(true);
  });

  it('refuses next on the last step', () => {
    let state = answerStep(createWizard(steps), 'name', 'Cube');
    state = jumpToStep(answerStep(state, 'size', 4), 3).state;
    expect(nextStep(state).refused).toBe(true);
  });
});

describe('wizard progress', () => {
  it('counts answered and skipped steps against the total', () => {
    expect(wizardProgress(createWizard(steps))).toEqual({ done: 0, total: 4 });
    let state = answerStep(createWizard(steps), 'name', 'Cube');
    expect(wizardProgress(state)).toEqual({ done: 1, total: 4 });
    state = answerStep(state, 'style', 'flat');
    state = answerStep(state, 'size', 4);
    expect(wizardProgress(state)).toEqual({ done: 3, total: 4 });
    state = answerStep(state, 'extras', null);
    expect(wizardProgress(state)).toEqual({ done: 4, total: 4 });
  });

  it('does not count a step twice when it is answered after being skipped', () => {
    let state = answerStep(createWizard(steps), 'name', 'Cube');
    state = nextStep(state).state;
    state = skipStep(state).state;
    state = answerStep(state, 'style', 'flat');
    expect(wizardProgress(state).done).toBe(2);
  });
});

describe('wizard reset', () => {
  it('returns to step 1 and keeps the answers by default', () => {
    let state = answerStep(createWizard(steps), 'name', 'Cube');
    state = nextStep(state).state;
    const reset = resetWizard(state);
    expect(reset.current).toBe(0);
    expect(reset.answers).toEqual({ name: 'Cube' });
  });

  it('clears answers and skips only when asked', () => {
    let state = answerStep(createWizard(steps), 'name', 'Cube');
    state = nextStep(state).state;
    state = skipStep(state).state;
    const reset = resetWizard(state, { clearAnswers: true });
    expect(reset.current).toBe(0);
    expect(reset.answers).toEqual({});
    expect(reset.skipped).toEqual([]);
    expect(wizardProgress(reset).done).toBe(0);
  });
});
