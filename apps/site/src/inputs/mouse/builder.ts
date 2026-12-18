/**
 * builder.ts: builds one stroke from raw pointer points, and keeps the undo history of strokes.
 *
 * Where it lives: apps/site/src/inputs/mouse. The canvas creates one StrokeBuilder per pointer-down.
 * What it does: each raw point goes through width (pressure or speed), then the smoother, then the
 * interpolator. add() returns the new samples to paint at once, end() the tail when the button goes up.
 * The builder also keeps the raw and the smoothed points, for the overlays and for prediction.
 * History is plain data: strokes and "clear" marks, with undo and redo moving marks between two lists.
 * Gotcha: a stroke keeps a copy of its own style, so changing the brush later never repaints old strokes.
 */
import { createInterpolator } from './curves';
import { predictTail } from './predict';
import { type BrushSettings, clamp, type Pt, type Tool } from './settings';
import { createSmoother } from './smoothing';

export interface Stroke {
  tool: Tool;
  color: string;
  size: number;
  opacity: number;
  widthMin: number;
  samples: Pt[];
}

/** Share of the pointer speed (px per ms) that makes the line thinnest. */
const FAST = 2;

/** Brush width in px for a sample whose p is 0 to 1. */
export const widthOf = (style: Pick<Stroke, 'size' | 'widthMin'>, p: number) =>
  style.size * (style.widthMin + (1 - style.widthMin) * clamp(p, 0, 1));

export interface StrokeBuilder {
  stroke: Stroke;
  raw: Pt[];
  control: Pt[];
  add(point: Pt): Pt[];
  end(): Pt[];
  /** The guessed path past the last raw point. Pass the browser's predicted points for the "native" kind. */
  tail(native?: Pt[]): Pt[];
}

/** `color` is already a real colour: the caller resolves "auto" before the stroke starts. */
export function createStrokeBuilder(s: BrushSettings, color: string): StrokeBuilder {
  const smoother = createSmoother({
    kind: s.smooth,
    amount: s.smoothAmount,
    minCutoff: s.minCutoff,
    beta: s.beta,
  });
  const interp = createInterpolator(s.interp, s.spacing);
  const stroke: Stroke = {
    tool: s.tool,
    color,
    size: s.size,
    opacity: s.tool === 'eraser' ? 1 : s.opacity,
    widthMin: s.widthMin,
    samples: [],
  };
  const raw: Pt[] = [];
  const control: Pt[] = [];
  let speed = 0;

  /** Pressure from the device, or a width that falls with speed, or a steady width. */
  const withWidth = (pt: Pt): Pt => {
    const before = raw[raw.length - 1];
    if (s.widthBy === 'speed' && before) {
      const dt = Math.max(1, pt.t - before.t);
      speed += 0.3 * (Math.hypot(pt.x - before.x, pt.y - before.y) / dt - speed);
      return { ...pt, p: 1 - clamp(speed / FAST, 0, 1) };
    }
    return { ...pt, p: s.widthBy === 'pressure' ? clamp(pt.p, 0, 1) : 1 };
  };

  const feed = (smoothed: Pt): Pt[] => {
    control.push(smoothed);
    const out = interp.push(smoothed);
    stroke.samples.push(...out);
    return out;
  };

  return {
    stroke,
    raw,
    control,
    add(point) {
      const pt = withWidth(point);
      raw.push(pt);
      return feed(smoother.push(pt));
    },
    end() {
      const last = raw[raw.length - 1];
      const done = last ? smoother.end(last) : null;
      const at = control[control.length - 1];
      const tail =
        done && (!at || Math.hypot(done.x - at.x, done.y - at.y) > 0.01) ? feed(done) : [];
      const rest = interp.end();
      stroke.samples.push(...rest);
      return [...tail, ...rest];
    },
    tail(native) {
      if (s.predict === 'native') return native ?? [];
      return predictTail(raw, s.predict, s.lookahead, s.damping);
    },
  };
}

export type Op = { kind: 'stroke'; stroke: Stroke } | { kind: 'clear' };

export interface History {
  done: Op[];
  undone: Op[];
}

export const EMPTY_HISTORY: History = { done: [], undone: [] };

/** Adds an operation. Anything that was undone is dropped, as in every editor. */
export const commit = (h: History, op: Op): History => ({ done: [...h.done, op], undone: [] });

export function undo(h: History): History {
  const op = h.done[h.done.length - 1];
  return op ? { done: h.done.slice(0, -1), undone: [...h.undone, op] } : h;
}

export function redo(h: History): History {
  const op = h.undone[h.undone.length - 1];
  return op ? { done: [...h.done, op], undone: h.undone.slice(0, -1) } : h;
}

/** The strokes on the canvas: everything after the last "clear". */
export function visibleStrokes(h: History): Stroke[] {
  const out: Stroke[] = [];
  for (const op of h.done) {
    if (op.kind === 'clear') out.length = 0;
    else out.push(op.stroke);
  }
  return out;
}
