import type { OnboardingStore } from './progress';

export const ONBOARDING_DONE_KEY = 'apds.onboarding.done';
export const ONBOARDING_SESSION_KEY = 'apds.onboarding.shown';

/**
 * Decide whether the flow opens on this load. It opens at most once per browser session
 * (a cold start), never again after it was finished or skipped, and never on in-app navigation.
 * Claiming marks the session, so a second call in the same session returns false.
 */
export function claimColdStart(
  local: OnboardingStore,
  session: OnboardingStore,
  doneKey = ONBOARDING_DONE_KEY,
  sessionKey = ONBOARDING_SESSION_KEY,
): boolean {
  if (local.getItem(doneKey) === '1') return false;
  if (session.getItem(sessionKey) === '1') return false;
  session.setItem(sessionKey, '1');
  return true;
}

/** Finished or skipped: stop opening on cold starts. Settings "replay" clears it. */
export function markOnboardingDone(local: OnboardingStore, doneKey = ONBOARDING_DONE_KEY): void {
  local.setItem(doneKey, '1');
}

export function replayOnboarding(
  local: OnboardingStore,
  doneKey = ONBOARDING_DONE_KEY,
): void {
  local.removeItem(doneKey);
}
