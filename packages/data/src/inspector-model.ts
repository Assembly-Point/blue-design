/**
 * inspector-model.ts: pure state rules behind the Inspector (sections, rating, dirty state, item stepping).
 *
 * Context: the Inspector shows collapsible sections, a star rating and a footer with Save, Revert
 * and Previous or Next item. The rules live here, with no React, so they can be tested alone.
 * What it implements: section open state (toggle, expand all, collapse all), the rating key map
 * (1 to 5 set a rating, 0 clears it), rating clamping, item stepping that stops at the ends, and
 * the dirty check that compares the edited values with the saved ones.
 * Gotcha: a section with no entry in the open map uses its default, so a new section never opens
 * or closes by surprise after a toggle elsewhere.
 */

export type OpenState = Record<string, boolean>;

/** Whether a section is open, using its default when the user has not toggled it yet. */
export function isSectionOpen(open: OpenState, id: string, defaultOpen: boolean): boolean {
  return open[id] ?? defaultOpen;
}

/** Flips one section and keeps every other section as it was. */
export function toggleSection(open: OpenState, id: string, defaultOpen: boolean): OpenState {
  return { ...open, [id]: !isSectionOpen(open, id, defaultOpen) };
}

/** Opens or closes every listed section at once (the expand all / collapse all buttons). */
export function setAllSections(ids: readonly string[], isOpen: boolean): OpenState {
  return Object.fromEntries(ids.map((id) => [id, isOpen]));
}

/** Counts the keys of a section that hold a value (a checked box, or any text or number that is not empty). */
export function countFilled(keys: readonly string[], values: Record<string, unknown>): number {
  return keys.filter((key) => {
    const value = values[key];
    if (typeof value === 'boolean') return value;
    return value !== undefined && value !== null && value !== '';
  }).length;
}

/** Clamps a rating to a whole number from 0 to 5. */
export function clampRating(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(5, Math.max(0, Math.round(value)));
}

/** Maps a key press to a new rating: 1 to 5 set it, 0 clears it, any other key is ignored. */
export function ratingForKey(key: string): number | null {
  if (key === '0' || key === 'Backspace' || key === 'Delete') return 0;
  if (/^[1-5]$/.test(key)) return Number(key);
  return null;
}

/** Moves the item index by one step and stops at the first and last item (no wrap). */
export function stepItem(index: number, count: number, direction: 1 | -1): number {
  if (count <= 0) return 0;
  return Math.min(count - 1, Math.max(0, index + direction));
}

/** True when any edited value differs from the saved one. Compares only the keys both sides hold. */
export function isDirty<T extends Record<string, unknown>>(saved: T, edited: T): boolean {
  const keys = new Set([...Object.keys(saved), ...Object.keys(edited)]);
  for (const key of keys) {
    if (!Object.is(saved[key], edited[key])) return true;
  }
  return false;
}
