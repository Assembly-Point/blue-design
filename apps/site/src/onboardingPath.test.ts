import { describe, expect, it } from 'vitest';
import { isOnboardingPath, nextStep, ONBOARDING_LAST_STEP, previousStep } from './onboardingPath';

describe('onboarding steps', () => {
  it('goes back one step, and stays on the first one', () => {
    expect(previousStep(2)).toBe(1);
    expect(previousStep(1)).toBe(0);
    expect(previousStep(0)).toBe(0);
  });

  it('goes forward one step, and stays on the last one', () => {
    expect(nextStep(0)).toBe(1);
    expect(nextStep(1)).toBe(2);
    expect(nextStep(ONBOARDING_LAST_STEP)).toBe(ONBOARDING_LAST_STEP);
  });

  it('recognises the flow pages under the site base path only', () => {
    expect(isOnboardingPath('/design/onboarding')).toBe(true);
    expect(isOnboardingPath('/design/onboarding/theme')).toBe(true);
    expect(isOnboardingPath('/onboarding/tour')).toBe(true);
    expect(isOnboardingPath('/design/onboarding-old')).toBe(false);
    expect(isOnboardingPath('/design/settings/onboarding')).toBe(false);
    expect(isOnboardingPath('/design/blog')).toBe(false);
  });
});
