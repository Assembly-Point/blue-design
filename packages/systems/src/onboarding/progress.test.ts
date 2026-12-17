import { describe, expect, it } from 'vitest';
import { type OnboardingStore, readProgress, resetProgress, saveProgress } from './progress';

function memory(): OnboardingStore {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
}

describe('onboarding progress', () => {
  it('remembers the last step and clamps corrupt values to 0', () => {
    const s = memory();
    expect(readProgress(s, 'ob', 3)).toBe(0);
    saveProgress(s, 'ob', 2);
    expect(readProgress(s, 'ob', 3)).toBe(2);
    s.setItem('ob', 'junk');
    expect(readProgress(s, 'ob', 3)).toBe(0);
    s.setItem('ob', '9');
    expect(readProgress(s, 'ob', 3)).toBe(0);
  });
  it('replay resets progress to the first step', () => {
    const s = memory();
    saveProgress(s, 'ob', 1);
    resetProgress(s, 'ob');
    expect(readProgress(s, 'ob', 3)).toBe(0);
  });
});
