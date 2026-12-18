/**
 * predict.ts: guesses where the pointer will be a few milliseconds from now.
 *
 * Where it lives: apps/site/src/inputs/mouse. The canvas draws the result as a temporary tail past the
 * end of the stroke, and replaces it with the real points when they arrive. That hides the lag that
 * smoothing and curves add, the way a pen on a tablet feels.
 * What it does: estimateMotion fits a velocity (and an acceleration) to the last few raw points by
 * least squares. predictTail then walks that motion forward in 8 ms steps: with a constant velocity,
 * or with a constant acceleration that never turns the motion around, and with an optional fade-out
 * (damping) so a guess does not run away.
 * Gotcha: speeds are in px per ms. A tail is capped at MAX_REACH px, so a long frame never throws a
 * long line across the canvas.
 */
import type { PredictKind, Pt } from './settings';

export interface Motion {
  vx: number;
  vy: number;
  ax: number;
  ay: number;
}

const STEP_MS = 8;
export const MAX_REACH = 160;

/** Least-squares slope of one axis against time, in px per ms. */
function slope(pts: Pt[], k: 'x' | 'y'): number {
  const n = pts.length;
  if (n < 2) return 0;
  let st = 0;
  let sv = 0;
  for (const p of pts) {
    st += p.t;
    sv += p[k];
  }
  const mt = st / n;
  const mv = sv / n;
  let num = 0;
  let den = 0;
  for (const p of pts) {
    num += (p.t - mt) * (p[k] - mv);
    den += (p.t - mt) ** 2;
  }
  return den > 0 ? num / den : 0;
}

const meanT = (pts: Pt[]) => pts.reduce((s, p) => s + p.t, 0) / pts.length;

/** Velocity and acceleration from the raw points of the last windowMs milliseconds. */
export function estimateMotion(pts: Pt[], windowMs = 80): Motion {
  const last = pts[pts.length - 1];
  if (!last) return { vx: 0, vy: 0, ax: 0, ay: 0 };
  const recent = pts.filter((p) => p.t >= last.t - windowMs).slice(-12);
  const vx = slope(recent, 'x');
  const vy = slope(recent, 'y');
  if (recent.length < 4) return { vx, vy, ax: 0, ay: 0 };
  const half = Math.floor(recent.length / 2);
  const older = recent.slice(0, half);
  const newer = recent.slice(half);
  const dt = meanT(newer) - meanT(older);
  if (dt <= 0) return { vx, vy, ax: 0, ay: 0 };
  return {
    vx,
    vy,
    ax: (slope(newer, 'x') - slope(older, 'x')) / dt,
    ay: (slope(newer, 'y') - slope(older, 'y')) / dt,
  };
}

/** Distance moved along one axis after dt ms, with an optional acceleration that cannot reverse the motion. */
function travel(v: number, a: number, dt: number, rate: number): number {
  // An acceleration against the motion stops it (at time -v/a) and never pushes it backwards.
  const t = a * v < 0 ? Math.min(dt, -v / a) : dt;
  const fade = rate > 0 ? (1 - Math.exp(-rate * t)) / rate : t;
  return v * fade + 0.5 * a * t * t;
}

/**
 * The points the pointer is expected to pass through over the next lookaheadMs, after the last raw point.
 * kind "native" is not guessed here: the caller passes the browser's own predicted points instead.
 */
export function predictTail(
  raw: Pt[],
  kind: PredictKind,
  lookaheadMs: number,
  damping: number,
): Pt[] {
  const last = raw[raw.length - 1];
  if (!last || raw.length < 2 || lookaheadMs <= 0) return [];
  if (kind !== 'velocity' && kind !== 'acceleration') return [];
  const m = estimateMotion(raw);
  const ax = kind === 'acceleration' ? m.ax : 0;
  const ay = kind === 'acceleration' ? m.ay : 0;
  const rate = damping * 0.05;
  const out: Pt[] = [];
  for (let dt = STEP_MS; dt < lookaheadMs + STEP_MS; dt += STEP_MS) {
    const t = Math.min(dt, lookaheadMs);
    out.push({
      x: last.x + travel(m.vx, ax, t, rate),
      y: last.y + travel(m.vy, ay, t, rate),
      t: last.t + t,
      p: last.p,
    });
    if (t === lookaheadMs) break;
  }
  const end = out[out.length - 1];
  const reach = end ? Math.hypot(end.x - last.x, end.y - last.y) : 0;
  if (end && reach > MAX_REACH) {
    const k = MAX_REACH / reach;
    return out.map((p) => ({
      ...p,
      x: last.x + (p.x - last.x) * k,
      y: last.y + (p.y - last.y) * k,
    }));
  }
  return out;
}
