/**
 * urlState.ts: pure rules for keeping one piece of page state in the address bar.
 *
 * Context: every page and sub-page must be restorable from its URL (a tab, a filter, an open item).
 * Ported from vvd-photo-metadata, where typing in the search box reused one history entry while a
 * committed search added a new one. The rules live here without any DOM so they can be tested;
 * useUrlState.ts applies them to window.history.
 * What it implements: readParam() reads one query value with a default, withParam() returns the
 * query string with one value set (the default is omitted so URLs stay short, other parameters and
 * the hash are kept), and planWrite() decides whether to skip, replace or push.
 * Gotcha: opening a URL only restores a view. It must never change stored settings or edit data.
 */

export type UrlWriteMode = 'replace' | 'push';
export type UrlWritePlan = 'skip' | UrlWriteMode;

/** Reads one query parameter, falling back to `fallback` when it is absent. */
export function readParam(search: string, key: string, fallback: string): string {
  const value = new URLSearchParams(search).get(key);
  return value === null ? fallback : value;
}

/** Returns the new `?query` (empty string when none) with `key` set; the default value removes it. */
export function withParam(search: string, key: string, value: string, fallback: string): string {
  const params = new URLSearchParams(search);
  if (value === fallback || value === '') params.delete(key);
  else params.set(key, value);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

/**
 * Decides how to write. Identical URLs are skipped (no empty history entries). A write the person
 * commits (pressing Enter, picking a tab) may push so Back undoes it; live typing replaces.
 */
export function planWrite(currentUrl: string, nextUrl: string, mode: UrlWriteMode): UrlWritePlan {
  return currentUrl === nextUrl ? 'skip' : mode;
}
