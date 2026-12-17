/**
 * unsaved-guard.ts: keeps a reload from throwing away work the person has not saved yet.
 *
 * Context: the update banner and the CI pill offer a reload. A reload loses any text or state that
 * lives only in memory, so the app registers a check for each place that can hold unsaved work.
 * What it implements: registerUnsavedGuard adds a check (returns true while work is unsaved) and
 * returns its unsubscribe; canReload asks the person to confirm only when some check says so.
 * Gotcha: a check must be cheap and must never throw; a throwing check is treated as "no work".
 */

export type UnsavedCheck = () => boolean;

const checks = new Set<UnsavedCheck>();

/** Registers a check that returns true while some work is unsaved. Returns the unsubscribe. */
export function registerUnsavedGuard(check: UnsavedCheck): () => void {
  checks.add(check);
  return () => {
    checks.delete(check);
  };
}

export function hasUnsavedWork(): boolean {
  for (const check of checks) {
    try {
      if (check()) return true;
    } catch {
      // a broken check must not block the reload
    }
  }
  return false;
}

/** True when a reload may go ahead: no unsaved work, or the person confirmed it. */
export function canReload(confirm: (message: string) => boolean, message: string): boolean {
  return !hasUnsavedWork() || confirm(message);
}
