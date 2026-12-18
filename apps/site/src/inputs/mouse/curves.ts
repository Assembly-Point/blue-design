/**
 * curves.ts: turns the smoothed points into a dense path, so a stroke looks round and not like a polygon.
 *
 * Where it lives: apps/site/src/inputs/mouse. The stroke builder pushes each smoothed point here and
 * paints whatever new samples come back.
 * What it does, one interpolator per kind:
 * - off: the points as they are, joined by straight lines.
 * - linear: straight lines cut into steps of an even length (spacing).
 * - quadratic: a curve through the middle of each segment, with the point as its control. Round, and
 *   it waits for only one more point.
 * - catmull: a Catmull-Rom spline that passes through every point. Smoothest, and it waits for two
 *   more points, which is the lag that prediction hides.
 * Gotcha: a curve only exists once enough later points have arrived, so push() may return nothing,
 * and end() flushes the tail when the button goes up.
 */
import type { InterpKind, Pt } from './settings';

export interface Interpolator {
  /** New samples that this point made available, in drawing order. */
  push(pt: Pt): Pt[];
  /** The rest of the path after the last point. */
  end(): Pt[];
}

const lerp = (a: Pt, b: Pt, f: number): Pt => ({
  x: a.x + (b.x - a.x) * f,
  y: a.y + (b.y - a.y) * f,
  t: a.t + (b.t - a.t) * f,
  p: a.p + (b.p - a.p) * f,
});

const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const dist = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);

/** Number of steps to cover a path of this length, at least one. */
const steps = (length: number, spacing: number) => Math.max(1, Math.ceil(length / spacing));

/** Samples (excluding the start, including the end) of a curve given as a function of f from 0 to 1. */
function sampleCurve(at: (f: number) => Pt, length: number, spacing: number): Pt[] {
  const n = steps(length, spacing);
  const out: Pt[] = [];
  for (let i = 1; i <= n; i++) out.push(at(i / n));
  return out;
}

export function createInterpolator(kind: InterpKind, spacing: number): Interpolator {
  const gap = Math.max(0.25, spacing);
  switch (kind) {
    case 'linear':
      return linear(gap);
    case 'quadratic':
      return quadratic(gap);
    case 'catmull':
      return catmull(gap);
    default:
      return { push: (pt) => [pt], end: () => [] };
  }
}

function linear(gap: number): Interpolator {
  let last: Pt | null = null;
  /** Distance from the last emitted sample to `last`. */
  let carry = 0;
  return {
    push(pt) {
      if (!last) {
        last = pt;
        return [pt];
      }
      const d = dist(last, pt);
      if (d === 0) return [];
      const out: Pt[] = [];
      let pos = gap - carry;
      let lastPos = 0;
      while (pos <= d) {
        out.push(lerp(last, pt, pos / d));
        lastPos = pos;
        pos += gap;
      }
      carry = out.length ? d - lastPos : carry + d;
      last = pt;
      return out;
    },
    end() {
      return last && carry > 1e-6 ? [last] : [];
    },
  };
}

function quadratic(gap: number): Interpolator {
  let from: Pt | null = null;
  let ctrl: Pt | null = null;
  return {
    push(pt) {
      if (!from) {
        from = pt;
        return [pt];
      }
      if (!ctrl) {
        ctrl = pt;
        return [];
      }
      const a = from;
      const c = ctrl;
      const b = mid(c, pt);
      const out = sampleCurve(
        (f) => {
          const u = 1 - f;
          return {
            x: u * u * a.x + 2 * u * f * c.x + f * f * b.x,
            y: u * u * a.y + 2 * u * f * c.y + f * f * b.y,
            t: a.t + (b.t - a.t) * f,
            p: a.p + (b.p - a.p) * f,
          };
        },
        dist(a, c) + dist(c, b),
        gap,
      );
      from = b;
      ctrl = pt;
      return out;
    },
    end() {
      if (!from || !ctrl) return [];
      const a = from;
      const b = ctrl;
      return sampleCurve((f) => lerp(a, b, f), dist(a, b), gap);
    },
  };
}

/** Uniform Catmull-Rom between p1 and p2, with p0 and p3 as the neighbours. */
function spline(p0: Pt, p1: Pt, p2: Pt, p3: Pt, f: number): Pt {
  const f2 = f * f;
  const f3 = f2 * f;
  const axis = (k: 'x' | 'y') =>
    0.5 *
    (2 * p1[k] +
      (-p0[k] + p2[k]) * f +
      (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f2 +
      (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f3);
  return {
    x: axis('x'),
    y: axis('y'),
    t: p1.t + (p2.t - p1.t) * f,
    p: p1.p + (p2.p - p1.p) * f,
  };
}

function catmull(gap: number): Interpolator {
  const c: Pt[] = [];
  const segment = (s: number, last: boolean): Pt[] => {
    const p1 = c[s] as Pt;
    const p2 = c[s + 1] as Pt;
    const p0 = c[s - 1] ?? p1;
    const p3 = last ? p2 : ((c[s + 2] as Pt | undefined) ?? p2);
    return sampleCurve((f) => spline(p0, p1, p2, p3, f), dist(p1, p2), gap);
  };
  return {
    push(pt) {
      c.push(pt);
      if (c.length === 1) return [pt];
      if (c.length < 3) return [];
      return segment(c.length - 3, false);
    },
    end() {
      return c.length >= 2 ? segment(c.length - 2, true) : [];
    },
  };
}
