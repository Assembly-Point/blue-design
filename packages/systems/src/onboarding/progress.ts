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
