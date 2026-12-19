/**
 * menuKeys.ts: pure helpers for moving through a menu with the keyboard.
 *
 * Where it lives: packages/ui, used by Dropdown. packages/ui cannot import packages/commands
 * (layering), so the few key rules a menu needs are kept here, free of React so they test easily.
 */

/** A row the keyboard can skip: only the disabled flag matters for navigation. */
export interface MenuKeyItem {
  label: string;
  disabled?: boolean;
}

/**
 * Next enabled index from `from` in `step` direction (1 or -1), wrapping around. Returns -1 when
 * every item is disabled. `from` may be -1 (nothing focused yet): forward lands on the first
 * enabled item and backward on the last.
 */
export function stepIndex(items: readonly MenuKeyItem[], from: number, step: 1 | -1): number {
  const n = items.length;
  // Backward from "nothing focused" must start past the end, not at -2.
  const start = from < 0 && step === -1 ? 0 : from;
  for (let k = 1; k <= n; k++) {
    const i = (((start + step * k) % n) + n) % n;
    if (!items[i]?.disabled) return i;
  }
  return -1;
}

/** First or last enabled index, or -1 when there is none. */
export function edgeIndex(items: readonly MenuKeyItem[], edge: 'first' | 'last'): number {
  return stepIndex(items, edge === 'first' ? -1 : 0, edge === 'first' ? 1 : -1);
}

/**
 * Typeahead: the enabled item whose label starts with `query` (case-insensitive). Searching starts
 * after `from`, so repeating one letter cycles through items sharing it. Returns -1 for no match.
 */
export function matchIndex(items: readonly MenuKeyItem[], query: string, from: number): number {
  const q = query.toLowerCase();
  const n = items.length;
  for (let k = 1; k <= n; k++) {
    const i = (((from + k) % n) + n) % n;
    const it = items[i];
    if (it && !it.disabled && it.label.toLowerCase().startsWith(q)) return i;
  }
  return -1;
}
