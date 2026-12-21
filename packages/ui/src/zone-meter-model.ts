/**
 * zone-meter-model.ts: pure maths for ZoneMeter (no React, no DOM).
 *
 * Where it lives: packages/ui, used by ZoneMeter.tsx. Turns a value, a scale and the good and
 * warning ranges into percentages for the marker and the coloured zones, and into a level.
 * Gotcha: a range outside the scale is clamped, an empty or reversed range is dropped, and a meter
 * with no zones at all is "neutral" (never "bad"), because nothing says what good looks like.
 */

export type ZoneRange = readonly [from: number, to: number];
export type MeterLevel = 'good' | 'warn' | 'bad' | 'neutral';

/** Where `v` sits on the scale, 0 to 100, clamped. A flat scale (min = max) puts everything at 0. */
export function positionOf(v: number, min: number, max: number): number {
  const span = max - min;
  if (!(span > 0) || !Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, ((v - min) / span) * 100));
}

/** A zone as left and width percentages, or null when it has no width on this scale. */
export function zoneBox(
  range: ZoneRange | undefined,
  min: number,
  max: number,
): { left: number; width: number } | null {
  if (!range) return null;
  const left = positionOf(Math.min(range[0], range[1]), min, max);
  const right = positionOf(Math.max(range[0], range[1]), min, max);
  return right > left ? { left, width: right - left } : null;
}

const inside = (v: number, r: ZoneRange | undefined) =>
  r !== undefined && v >= Math.min(r[0], r[1]) && v <= Math.max(r[0], r[1]);

/** The good zone wins over the warning zone where they overlap; outside both is bad. */
export function meterLevelOf(v: number, good?: ZoneRange, warn?: ZoneRange): MeterLevel {
  if (good === undefined && warn === undefined) return 'neutral';
  if (inside(v, good)) return 'good';
  if (inside(v, warn)) return 'warn';
  return 'bad';
}

/** The ghost marker only shows when the value has moved visibly (more than 2% of the scale). */
export function hasMoved(from: number | undefined, to: number, min: number, max: number): boolean {
  if (from === undefined) return false;
  return Math.abs(positionOf(from, min, max) - positionOf(to, min, max)) > 2;
}
