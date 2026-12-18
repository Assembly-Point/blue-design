/**
 * recents.ts: remembers the last commands run from the palette, so an empty palette shows them first.
 *
 * Context: people reach for the same three or four actions again and again. Ctrl+K should show
 * those before the full list, and keep doing so after a reload.
 * What it implements: recordRecent (move an id to the front, cap the list), orderByRecent (stable
 * sort of items: recent first, the rest in their original order), and loadRecent / saveRecent
 * (localStorage, ignored when storage is blocked).
 * Gotcha: only ids are stored, never labels or actions, so a renamed command still matches.
 */

import { registerKey } from '@blue-design/core/storage';
export const RECENT_KEY = 'apds:palette-recent';
export const RECENT_MAX = 8;

const recentKey = registerKey<unknown>({
  key: RECENT_KEY,
  version: 1,
  label: 'Recent commands',
  fallback: [],
  format: 'json',
});

/** Puts id first, drops any older copy, keeps at most max ids. */
export function recordRecent(list: readonly string[], id: string, max = RECENT_MAX): string[] {
  return [id, ...list.filter((x) => x !== id)].slice(0, max);
}

/** Recent items first (most recent first), then the rest in their original order. Pure. */
export function orderByRecent<T extends { id: string }>(
  items: readonly T[],
  recent: readonly string[],
): T[] {
  const rank = new Map<string, number>();
  recent.forEach((id, i) => {
    if (!rank.has(id)) rank.set(id, i);
  });
  const far = Number.MAX_SAFE_INTEGER;
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const d = (rank.get(a.item.id) ?? far) - (rank.get(b.item.id) ?? far);
      return d !== 0 ? d : a.index - b.index;
    })
    .map((x) => x.item);
}

/** Reads the saved ids. Anything unexpected, or no storage at all, gives an empty list. */
export function loadRecent(): string[] {
  try {
    const raw: unknown = recentKey.get();
    if (!Array.isArray(raw)) return [];
    return raw.filter((x): x is string => typeof x === 'string').slice(0, RECENT_MAX);
  } catch {
    return [];
  }
}

/** Saves the ids. Blocked storage (private mode, quota) is ignored: the list then lasts for the page only. */
export function saveRecent(list: readonly string[]): void {
  recentKey.set(list.slice(0, RECENT_MAX));
}
