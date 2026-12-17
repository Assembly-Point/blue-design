/**
 * progress.ts: remembers the last onboarding step reached, so a returning visitor resumes there
 *
 * Context: a person who closes the tour halfway should not have to start from the beginning next time.
 * This file stores the step index in a small key/value store, and it can also forget it so the tour
 * can be replayed from Settings.
 * What it implements: readProgress() returns the saved index, or 0 when nothing valid is stored. A
 * corrupt value, or an index past the last step, is treated as 0. saveProgress() writes the index,
 * and resetProgress() removes it. OnboardingStore is the minimal interface, so the app passes
 * localStorage and tests pass a plain Map.
 * Gotcha: storage can be blocked or full, so the app should call these inside a try block.
 */
/** Minimal key/value store, so tests can pass a Map and the app can pass localStorage. */
export interface OnboardingStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Last step reached, remembered across visits. Unknown or corrupt values fall back to step 0. */
export function readProgress(store: OnboardingStore, key: string, count: number): number {
  const raw = store.getItem(key);
  const n = raw === null ? Number.NaN : Number(raw);
  return Number.isInteger(n) && n >= 0 && n < count ? n : 0;
}

export function saveProgress(store: OnboardingStore, key: string, index: number): void {
  store.setItem(key, String(index));
}

/** "Replay from Settings": forget progress so the flow starts again at step 0. */
export function resetProgress(store: OnboardingStore, key: string): void {
  store.removeItem(key);
}
