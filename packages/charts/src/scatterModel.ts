/**
 * scatterModel.ts: the pure maths behind Scatter (domains, projection, ticks, label placement).
 *
 * Context: the analytics dashboard plots posts by reach and engagement on log axes, and pages by
 * date and views on a time axis. These helpers keep that logic out of the component so it is tested
 * without a browser.
 * Gotcha: a log axis cannot show 0 or negatives. Those points are left out of the domain and
 * projected onto the axis floor, never dropped silently from the data table.
 */
import { niceTicks } from './scale';

export type AxisScale = 'linear' | 'log' | 'time';

/** The [lo, hi] an axis spans: whole decades on log, nice ticks on linear (from 0 when 0 is near), 3% padding on time. */
export function axisDomain(values: number[], scale: AxisScale): [number, number] {
  const finite = values.filter((v) => Number.isFinite(v) && (scale !== 'log' || v > 0));
  if (finite.length === 0) return scale === 'log' ? [1, 10] : [0, 1];
  let lo = Math.min(...finite);
  let hi = Math.max(...finite);
  if (scale === 'log') {
    lo = 10 ** Math.floor(Math.log10(lo));
    hi = 10 ** Math.ceil(Math.log10(hi));
    return hi > lo ? [lo, hi] : [lo, lo * 10];
  }
  if (scale === 'time') {
    const pad = (hi - lo) * 0.03 || 86_400_000;
    return [lo - pad, hi + pad];
  }
  // Zero joins the axis only when it is near the data: pH 4.5 to 5 must not be squashed against 0.
  const ticks = niceTicks(lo >= 0 && lo < hi - lo ? 0 : lo, hi);
  return [ticks[0] ?? 0, ticks[ticks.length - 1] ?? 1];
}

/** Where v falls on the axis, 0 at lo and 1 at hi. Non-positive values on a log axis sit at 0. */
export function project(v: number, [lo, hi]: [number, number], scale: AxisScale): number {
  if (scale === 'log') {
    if (!(v > 0)) return 0;
    return (Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo) || 1);
  }
  return (v - lo) / (hi - lo || 1);
}

/** Tick values: each decade on log, nice steps on linear, evenly spaced instants on time. */
export function axisTicks([lo, hi]: [number, number], scale: AxisScale, count = 5): number[] {
  if (scale === 'log') {
    const out: number[] = [];
    for (let v = lo; v <= hi * 1.000001 && out.length < 30; v *= 10) out.push(v);
    return out;
  }
  if (scale === 'time') {
    return Array.from({ length: count + 1 }, (_, i) => lo + ((hi - lo) * i) / count);
  }
  return niceTicks(lo, hi, count).filter((v) => v >= lo - 1e-9 && v <= hi + 1e-9);
}

export interface LabelBox {
  /** Point centre and radius, in pixels. */
  px: number;
  py: number;
  r: number;
  /** Measured or estimated label width. */
  w: number;
}

export interface PlacedLabel {
  x: number;
  y: number;
  anchor: 'start' | 'end';
}

/**
 * Place labels beside their points without overlapping each other: try the same line first, then
 * one line down, one up, two down... Labels that would run past `width` flip to the left of the
 * point. A label with no free slot is left out (null) rather than drawn over another one.
 */
export function placeLabels(
  boxes: LabelBox[],
  width: number,
  lineH = 14,
): Array<PlacedLabel | null> {
  const taken: Array<[number, number, number, number]> = [];
  return boxes.map((b) => {
    const left = b.px + b.r + 4 + b.w > width;
    const x0 = left ? b.px - b.r - 4 - b.w : b.px + b.r + 4;
    for (const step of [0, 1, -1, 2, -2, 3, -3]) {
      const y = b.py + step * lineH;
      const box: [number, number, number, number] = [x0, y - lineH / 2, b.w, lineH];
      const hit = taken.some(
        (t) =>
          box[0] < t[0] + t[2] &&
          box[0] + box[2] > t[0] &&
          box[1] < t[1] + t[3] &&
          box[1] + box[3] > t[1],
      );
      if (hit) continue;
      taken.push(box);
      return { x: left ? b.px - b.r - 4 : b.px + b.r + 4, y, anchor: left ? 'end' : 'start' };
    }
    return null;
  });
}

/** Point indices in reading order (left to right, then top to bottom) for arrow-key travel. */
export function readingOrder(points: Array<{ x: number; y: number }>): number[] {
  return points
    .map((_p, i) => i)
    .sort(
      (a, b) =>
        (points[a]?.x ?? 0) - (points[b]?.x ?? 0) || (points[b]?.y ?? 0) - (points[a]?.y ?? 0),
    );
}
