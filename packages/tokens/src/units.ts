/**
 * units.ts: the choice between millimetres and inches for printed or physical sizes.
 *
 * Context: some APDS screens show real-world sizes (paper formats, cards, print layouts). People
 * in different places think in millimetres or inches, so this setting follows the theme controls
 * and is saved the same way.
 * What it implements: UNITS (mm, in, both), normalizeUnits (accepts any saved value and falls back
 * to millimetres when it is not valid), formatLength (writes a length given in millimetres as
 * metric, imperial or both), and a store built from the same helpers as the theme (createStore).
 * Gotcha: lengths are always stored in millimetres. Convert only when showing them, never when saving.
 */
/**
 * units.ts: the choice between millimetres and inches for printed or physical sizes.
 *
 * Context: some APDS screens show real-world sizes (paper formats, cards, print layouts). People
 * in different places think in millimetres or inches, so this setting follows the theme controls
 * and is saved the same way.
 * What it implements: UNITS (mm, in, both), normalizeUnits (accepts any saved value and falls back
 * to millimetres when it is not valid), formatLength (writes a length given in millimetres as
 * metric, imperial or both), and a store built from the same helpers as the theme (createStore).
 * Gotcha: lengths are always stored in millimetres. Convert only when showing them, never when saving.
 */
import { registerKey } from '@apds/core/storage';
import { createStore, type KeyValueStorage, type Store } from './theme';

export const UNITS = ['mm', 'in', 'both'] as const;
export type Units = (typeof UNITS)[number];

export interface UnitsState {
  units: Units;
}

export const UNITS_KEY = 'ap.units';
registerKey({
  key: UNITS_KEY,
  version: 1,
  label: 'Length units',
  fallback: { units: 'mm' } as UnitsState,
  format: 'json',
});
export const MM_PER_INCH = 25.4;

export function normalizeUnits(raw: unknown): UnitsState {
  const v = (raw as { units?: unknown } | null)?.units;
  return { units: UNITS.includes(v as Units) ? (v as Units) : 'mm' };
}

const trim = (n: number, digits: number) => String(Number(n.toFixed(digits)));

/** Formats a length given in millimetres: "210 mm", "8.27 in" or "210 mm (8.27 in)". */
export function formatLength(mm: number, units: Units): string {
  const metric = `${trim(mm, 2)} mm`;
  const imperial = `${trim(mm / MM_PER_INCH, 2)} in`;
  if (units === 'mm') return metric;
  if (units === 'in') return imperial;
  return `${metric} (${imperial})`;
}

/** Parses "210", "210mm", "8.5 in" or '8.5"' into millimetres; a bare number uses `fallback`. */
export function parseLength(text: string, fallback: 'mm' | 'in' = 'mm'): number | null {
  const m = /^\s*(-?\d+(?:[.,]\d+)?)\s*(mm|in|")?\s*$/i.exec(text);
  if (!m?.[1]) return null;
  const n = Number(m[1].replace(',', '.'));
  const unit = m[2]?.toLowerCase() ?? fallback;
  return unit === 'mm' ? n : n * MM_PER_INCH;
}

export function createUnitsStore(storage?: KeyValueStorage): Store<UnitsState> {
  let initial: UnitsState = { units: 'mm' };
  try {
    const text = storage?.getItem(UNITS_KEY);
    initial = normalizeUnits(text ? JSON.parse(text) : null);
  } catch {
    // Unreadable value: keep millimetres.
  }
  return createStore(initial, normalizeUnits, (s) => {
    try {
      storage?.setItem(UNITS_KEY, JSON.stringify(s));
    } catch {
      // Storage blocked: the choice still applies for this session.
    }
  });
}
