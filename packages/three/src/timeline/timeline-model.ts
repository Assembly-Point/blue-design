/**
 * timeline-model.ts: the pure rules of a value timeline with named stops (closed, open, flat).
 *
 * Where it lives: packages/three/src/timeline. StopTimeline.tsx draws it; this file holds the numbers so they
 * are tested without a browser. It came from the Folding fold-angle timeline (0, 90 and 180 degrees).
 * Problem it solves: Play must resume from the current value and run to the NEXT stop, not restart, and a
 * new action must cancel the running glide, so the maths and the "which stop is next" rule live here.
 * What it gives you: nextStop (the stop a direction heads for), activeStop (the stop the value sits on),
 * advance (one frame of a glide), glideDuration, snapValue and formatReadout.
 * Gotcha: sitting on a stop counts as having passed it, so a second Play goes on to the following stop.
 */

export interface TimelineStop {
  id: string;
  value: number;
}

/** Within this distance of a stop the value counts as sitting on it. */
export const STOP_TOLERANCE = 0.5;
/** Value units per second at 1x speed (Folding plays 50 degrees a second). */
export const UNITS_PER_SECOND = 50;
/** The speeds the speed menu offers. */
export const SPEEDS: readonly number[] = [0.25, 0.5, 1, 2];

/** The stop a glide heads for from `value`: direction above 0 goes up, below 0 goes down. Null when none is left. */
export function nextStop(
  stops: readonly TimelineStop[],
  value: number,
  direction: number,
): TimelineStop | null {
  const sorted = [...stops].sort((a, b) => a.value - b.value);
  if (direction > 0) return sorted.find((s) => s.value > value + STOP_TOLERANCE) ?? null;
  const below = sorted.filter((s) => s.value < value - STOP_TOLERANCE);
  return below.length > 0 ? (below[below.length - 1] ?? null) : null;
}

/** The stop the value sits on, or null between stops. */
export function activeStop(stops: readonly TimelineStop[], value: number): TimelineStop | null {
  return stops.find((s) => Math.abs(s.value - value) <= STOP_TOLERANCE) ?? null;
}

/**
 * Where a glide starts and ends. Going up from the last stop starts over from the first one, so Play always
 * does something; going down from the first stop does nothing.
 */
export function planGlide(
  stops: readonly TimelineStop[],
  value: number,
  direction: number,
): { from: number; to: number } | null {
  const sorted = [...stops].sort((a, b) => a.value - b.value);
  const target = nextStop(sorted, value, direction);
  if (target) return { from: value, to: target.value };
  if (direction < 0 || sorted.length < 2) return null;
  const first = sorted[0];
  const second = sorted[1];
  if (!first || !second) return null;
  return { from: first.value, to: second.value };
}

/** One frame of a glide: moves `value` towards `target` by speed x UNITS_PER_SECOND x dt, and says if it arrived. */
export function advance(
  value: number,
  target: number,
  speed: number,
  dtSeconds: number,
): { value: number; done: boolean } {
  const step = speed * UNITS_PER_SECOND * dtSeconds;
  const dir = target >= value ? 1 : -1;
  const next = value + dir * step;
  const arrived = dir > 0 ? next >= target : next <= target;
  return arrived ? { value: target, done: true } : { value: next, done: false };
}

/** Seconds a glide from `from` to `to` takes at `speed`. */
export function glideDuration(from: number, to: number, speed: number): number {
  return Math.abs(to - from) / (UNITS_PER_SECOND * speed);
}

/** Clamps to the range and rounds to the slider step. */
export function snapValue(value: number, min: number, max: number, step: number): number {
  const clamped = Math.min(max, Math.max(min, value));
  const snapped = Math.round((clamped - min) / step) * step + min;
  return Math.min(max, Math.max(min, Number(snapped.toFixed(6))));
}

/** The bold readout: whole numbers without a decimal ("90°"), half steps with one ("22.5°"). */
export function formatReadout(value: number, unit: string): string {
  const text = Number.isInteger(value) ? String(value) : value.toFixed(1).replace(/\.0$/, '');
  return `${text}${unit}`;
}
