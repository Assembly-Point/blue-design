import { describe, expect, it } from 'vitest';
import { claimColdStart, markOnboardingDone, replayOnboarding } from './coldStart';
import type { OnboardingStore } from './progress';
import { ONBOARDING_STEP_IDS, onboardingSteps } from './steps';

function memory(): OnboardingStore {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
}

describe('onboarding cold start', () => {
  it('opens once per session and not again after a reload in the same session', () => {
    const local = memory();
    const session = memory();
    expect(claimColdStart(local, session)).toBe(true);
    expect(claimColdStart(local, session)).toBe(false);
  });
  it('stays closed once finished, and reopens after replay', () => {
    const local = memory();
    markOnboardingDone(local);
    expect(claimColdStart(local, memory())).toBe(false);
    replayOnboarding(local);
    expect(claimColdStart(local, memory())).toBe(true);
  });
});

describe('onboarding steps', () => {
  it('has the same ids, in order, in both languages, with copy in each', () => {
    for (const lang of ['fr', 'en'] as const) {
      const steps = onboardingSteps(lang);
      expect(steps.map((s) => s.id)).toEqual([...ONBOARDING_STEP_IDS]);
      for (const s of steps) {
        expect(s.title.length).toBeGreaterThan(0);
        expect(s.body?.length ?? 0).toBeGreaterThan(0);
      }
    }
  });
  it('uses French typography: no space before a question mark, typographic apostrophes', () => {
    const text = onboardingSteps('fr')
      .map((s) => `${s.title} ${s.body}`)
      .join(' ');
    expect(text).not.toMatch(/ \?/);
    expect(text).not.toContain("'");
  });
});
