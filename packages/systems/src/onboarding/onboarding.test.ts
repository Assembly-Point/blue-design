import { describe, expect, it } from 'vitest';
import { clampStep, dotState, readStep, withStep } from './model';

const ids = ['welcome', 'theme', 'done'];
describe('onboarding url state', () => {
  it('reads id, 1-based number and falls back to the first step', () => {
    expect(readStep('?step=theme', ids)).toBe(1);
    expect(readStep('?step=3', ids)).toBe(2);
    expect(readStep('?step=9', ids)).toBe(0);
    expect(readStep('', ids)).toBe(0);
  });
  it('writes the step and keeps other params', () => {
    expect(withStep('?a=1', 'theme')).toBe('?a=1&step=theme');
    expect(withStep('?step=theme', null)).toBe('');
  });
  it('clamps and labels dots', () => {
    expect(clampStep(-2, 3)).toBe(0);
    expect(clampStep(7, 3)).toBe(2);
    expect([0, 1, 2].map((i) => dotState(i, 1))).toEqual(['done', 'current', 'todo']);
  });
});
