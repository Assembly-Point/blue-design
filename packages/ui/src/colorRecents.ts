/**
 * colorRecents.ts: the colours a picker has used lately, newest first, one list per picker id.
 *
 * Where it lives: packages/ui, beside ColorPicker.tsx. Ported from Folding's recent colours,
 * but stored through the shared key registry so the export and delete-my-data screens see it.
 * What it implements: recordRecentColour (pure: move to front, drop duplicates, cap at 8),
 * loadRecentColours and saveRecentColours (one storage entry per picker id).
 * Gotcha: a picker without an id keeps its recents for the session only, nothing is written.
 */
import { registerKey } from '@blue-design/core/storage';
import { normaliseHex } from './colorMaths';

export const RECENT_COLOUR_LIMIT = 8;

const recentColourKey = registerKey<string[]>({
  key: 'apds.colour-recents.',
  prefix: true,
  version: 1,
  label: 'Recent colours',
  fallback: [],
  format: 'json',
});

/** Puts hex first, drops any older copy, keeps at most max colours. Invalid hex leaves the list as it is. */
export function recordRecentColour(
  list: readonly string[],
  hex: string,
  max = RECENT_COLOUR_LIMIT,
): string[] {
  const clean = normaliseHex(hex);
  if (!clean) return list.slice(0, max);
  return [clean, ...list.filter((x) => x !== clean)].slice(0, max);
}

/** Reads the saved colours of one picker. Anything unexpected, or no storage, gives an empty list. */
export function loadRecentColours(id: string): string[] {
  try {
    const raw: unknown = recentColourKey.at(id).get();
    if (!Array.isArray(raw)) return [];
    const valid = raw.filter((x): x is string => typeof x === 'string' && normaliseHex(x) !== null);
    return valid.map((x) => normaliseHex(x) as string).slice(0, RECENT_COLOUR_LIMIT);
  } catch {
    return [];
  }
}

/** Saves the colours of one picker. Blocked storage (private mode, quota) is ignored. */
export function saveRecentColours(id: string, list: readonly string[]): void {
  try {
    recentColourKey.at(id).set(list.slice(0, RECENT_COLOUR_LIMIT));
  } catch {
    // Recents are a convenience: the list then lasts for the page only.
  }
}
