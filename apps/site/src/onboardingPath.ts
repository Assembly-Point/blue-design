/**
 * onboardingPath.ts: the three onboarding pages and how to move between them.
 *
 * Where it lives: apps/site/src. router.tsx mounts one page per path; Onboarding.tsx moves between them.
 * Problem: Back and Next need the same step order everywhere, and the gate must know when the visitor
 * is already on the flow.
 * Gotcha: the step lives in the URL, so a reload or a shared link lands on the same step.
 */

export const ONBOARDING_PATHS = ['/onboarding', '/onboarding/theme', '/onboarding/tour'] as const;

export const ONBOARDING_LAST_STEP = ONBOARDING_PATHS.length - 1;

/** The step before `step`, never below the first one. */
export function previousStep(step: number): number {
  return Math.max(0, step - 1);
}

/** The step after `step`, never past the last one. */
export function nextStep(step: number): number {
  return Math.min(ONBOARDING_LAST_STEP, step + 1);
}

/** True on an onboarding page, with or without the /design base path (the site lives under /design). */
export function isOnboardingPath(pathname: string): boolean {
  return /^(\/design)?\/onboarding(\/|$)/.test(pathname);
}
