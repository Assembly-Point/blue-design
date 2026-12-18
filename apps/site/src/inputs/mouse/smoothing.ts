/**
 * smoothing.ts: filters that calm a shaky pointer path before it is drawn.
 *
 * Where it lives: apps/site/src/inputs/mouse. The stroke builder feeds each raw point to one smoother.
 * What it does, one filter per kind:
 * - ema: moves a share of the way to each new point. Cheap, but it lags and rounds corners.
 * - average: the mean of the last few points. A steady lag of half the window.
 * - oneEuro: the 1 Euro filter. Smooth when the pointer is slow, quick when it is fast, so a
 *   fast stroke does not trail behind. minCutoff sets the slow smoothing, beta the speed-up.
 * - string: a lazy brush on a string. The brush only moves when the pointer pulls the string tight,
 *   so small tremors vanish and the line follows with a gap of the string length.
 * Gotcha: every filter gives back the first point unchanged, and end() says where the stroke should
 * finish. All but the string snap to the last raw point, so the line ends where the button went up.
 */
import { clamp, type Pt, type SmoothKind } from './settings';

export interface Smoother {
  push(pt: Pt): Pt;
  /** The point to finish on after the last push, or null to stop where the filter is. */
  end(last: Pt): Pt | null;
}

export interface SmoothOptions {
  kind: SmoothKind;
  /** 0 to 1: how strong ema, average and string are. */
  amount: number;
  minCutoff: number;
  beta: number;
}

/** The string is at most this long in px, at amount 1. */
const MAX_STRING = 80;
const MAX_WINDOW = 20;
const SNAP = (last: Pt): Pt | null => last;

export function createSmoother(o: SmoothOptions): Smoother {
  const amount = clamp(o.amount, 0, 1);
  switch (o.kind) {
    case 'ema': {
      const alpha = 1 - amount * 0.95;
      let prev: Pt | null = null;
      return {
        push(pt) {
          prev = prev
            ? {
                x: prev.x + alpha * (pt.x - prev.x),
                y: prev.y + alpha * (pt.y - prev.y),
                t: pt.t,
                p: pt.p,
              }
            : pt;
          return prev;
        },
        end: SNAP,
      };
    }
    case 'average': {
      const size = 1 + Math.round(amount * (MAX_WINDOW - 1));
      const win: Pt[] = [];
      return {
        push(pt) {
          win.push(pt);
          if (win.length > size) win.shift();
          let x = 0;
          let y = 0;
          for (const w of win) {
            x += w.x;
            y += w.y;
          }
          return { x: x / win.length, y: y / win.length, t: pt.t, p: pt.p };
        },
        end: SNAP,
      };
    }
    case 'oneEuro':
      return oneEuro(o.minCutoff, o.beta);
    case 'string': {
      const length = amount * MAX_STRING;
      let brush: { x: number; y: number } | null = null;
      return {
        push(pt) {
          if (!brush) {
            brush = { x: pt.x, y: pt.y };
            return pt;
          }
          const dx = pt.x - brush.x;
          const dy = pt.y - brush.y;
          const d = Math.hypot(dx, dy);
          if (d > length) {
            const k = (d - length) / d;
            brush.x += dx * k;
            brush.y += dy * k;
          }
          return { x: brush.x, y: brush.y, t: pt.t, p: pt.p };
        },
        end: () => null,
      };
    }
    default:
      return { push: (pt) => pt, end: SNAP };
  }
}

/** Low-pass weight for a cut-off frequency (Hz) and a time step (s). */
const alphaOf = (cutoff: number, dt: number) => 1 / (1 + 1 / (2 * Math.PI * cutoff) / dt);

/** The 1 Euro filter (Casiez, Roussel, Vogel 2012), one pair of low-pass filters per axis. */
function oneEuro(minCutoff: number, beta: number): Smoother {
  const D_CUTOFF = 1;
  let prev: Pt | null = null;
  let hat = { x: 0, y: 0 };
  let dHat = { x: 0, y: 0 };
  return {
    push(pt) {
      if (!prev) {
        prev = pt;
        hat = { x: pt.x, y: pt.y };
        dHat = { x: 0, y: 0 };
        return pt;
      }
      // Coalesced events can share a timestamp: assume a 120 Hz step rather than dividing by zero.
      const dt = pt.t > prev.t ? (pt.t - prev.t) / 1000 : 1 / 120;
      const ad = alphaOf(D_CUTOFF, dt);
      const before = prev;
      const axis = (k: 'x' | 'y') => {
        const rate = (pt[k] - before[k]) / dt;
        dHat[k] += ad * (rate - dHat[k]);
        const a = alphaOf(minCutoff + beta * Math.abs(dHat[k]), dt);
        hat[k] += a * (pt[k] - hat[k]);
      };
      axis('x');
      axis('y');
      prev = pt;
      return { x: hat.x, y: hat.y, t: pt.t, p: pt.p };
    },
    end: SNAP,
  };
}
