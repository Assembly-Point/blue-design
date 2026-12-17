/**
 * cursor.ts: the pointer engine that makes spinners react to the mouse.
 *
 * Where it lives: packages/ui. Spinner.tsx calls trackCursor on each loader, so a loader
 * can follow, avoid, tilt, orbit or point at the cursor. It is a pure visual helper.
 *
 * What it gives you: trackCursor(el, mode, kind) watches the pointer near an element and
 * writes the result as CSS variables on it, so the CSS does the animation. poseFor() works
 * out the position for one mode, and outlinePos() gives a point on the outline for the
 * trace mode. It returns a function that stops tracking, for use in effects.
 *
 * Worth knowing: the mode is read through a getter on every frame, so the spinner can change
 * mode without being re-created. Keep the list of modes in sync with SPINNER_CURSOR.
 */
/**
 * How a spinner reacts to the pointer.
 * follow/attract/avoid/orbit move it, tilt/grow reshape it, and the rest drive CSS variables:
 * aim turns it to face the cursor, axis spins it about the axis pointing at the cursor,
 * trace slides a highlight round its outline, hands points clock hands, shrink shrinks cells under the cursor.
 */
export type CursorMode =
  | 'follow'
  | 'attract'
  | 'avoid'
  | 'orbit'
  | 'tilt'
  | 'grow'
  | 'aim'
  | 'axis'
  | 'trace'
  | 'hands'
  | 'shrink';

interface Pose {
  x: number;
  y: number;
  rx: number;
  ry: number;
  s: number;
  /** Angle to the cursor in degrees, continuous (never wraps), 0 when there is no cursor. */
  ang: number;
  /** Position of the highlight round an outline, 0 to 100. */
  tp: number;
}

const REST: Pose = { x: 0, y: 0, rx: 0, ry: 0, s: 1, ang: 0, tp: 0 };
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

type Pt = [number, number];
interface Outline {
  /** Corners clockwise, relative to the centre the ray starts from. */
  pts: Pt[];
  /** Where position 0 of the SVG path sits, as a percentage along the outline from the first corner. */
  start: number;
}
const OUTLINES = {
  triangle: {
    pts: [
      [0, -11.667],
      [10, 5.833],
      [-10, 5.833],
    ],
    start: 0,
  },
  square: {
    pts: [
      [-9, -9],
      [9, -9],
      [9, 9],
      [-9, 9],
    ],
    // The rounded rect path starts 3 units along the top edge.
    start: (3 / 72) * 100,
  },
} satisfies Record<string, Outline>;
export type OutlineKind = keyof typeof OUTLINES;

/** Where on the outline (0 to 100, in path order) a ray from the centre towards (ux, uy) lands. Pure. */
export function outlinePos(kind: OutlineKind, ux: number, uy: number): number {
  const { pts, start } = OUTLINES[kind];
  const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0];
  const u: Pt = [ux, uy];
  const edges = pts.map((a, i) => {
    const b = pts[(i + 1) % pts.length] as Pt;
    return { a: a as Pt, e: [b[0] - a[0], b[1] - a[1]] as Pt };
  });
  const lens = edges.map((x) => Math.hypot(x.e[0], x.e[1]));
  const total = lens.reduce((s, l) => s + l, 0);
  let acc = 0;
  for (const [i, { a, e }] of edges.entries()) {
    const den = cross(u, e);
    if (Math.abs(den) > 1e-9) {
      const k = cross(a, u) / den;
      const r = cross(a, e) / den;
      if (k >= -1e-9 && k <= 1 + 1e-9 && r > 0) {
        return (((acc + k * (lens[i] ?? 0)) / total) * 100 - start + 100) % 100;
      }
    }
    acc += lens[i] ?? 0;
  }
  return 0;
}

/** Target pose for a spinner of `size` px whose centre is (cx, cy), with the pointer at (px, py). Pure. */
export function poseFor(
  mode: CursorMode,
  size: number,
  cx: number,
  cy: number,
  px: number,
  py: number,
  kind?: string,
): Pose {
  const dx = px - cx;
  const dy = py - cy;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  switch (mode) {
    case 'follow': {
      const range = size * 7;
      const m = size * 0.4 * clamp(d / size) * clamp(1 - d / range);
      return { ...REST, x: ux * m, y: uy * m, ang };
    }
    case 'attract': {
      const range = size * 12;
      const m = size * 0.7 * clamp(d / (size * 1.5)) * clamp(1.4 - d / range);
      return { ...REST, x: ux * m, y: uy * m, s: 1 + 0.15 * clamp(1 - d / (size * 4)), ang };
    }
    case 'avoid': {
      const m = size * 0.6 * clamp(1 - d / (size * 3));
      return { ...REST, x: -ux * m, y: -uy * m, s: 1 - 0.2 * clamp(1 - d / (size * 3)), ang };
    }
    case 'orbit': {
      const k = clamp(1 - d / (size * 6));
      const m = size * 0.45 * k;
      return { ...REST, x: -uy * m + ux * m * 0.25, y: ux * m + uy * m * 0.25, ang };
    }
    case 'tilt': {
      const k = clamp(1.5 - d / (size * 8));
      return {
        ...REST,
        ry: clamp(dx / (size * 3), -1, 1) * 38 * k,
        rx: -clamp(dy / (size * 3), -1, 1) * 38 * k,
        ang,
      };
    }
    case 'grow':
      return { ...REST, s: 1 + 0.45 * clamp(1 - d / (size * 3.5)), ang };
    case 'trace':
      return {
        ...REST,
        ang,
        tp: kind && kind in OUTLINES ? outlinePos(kind as OutlineKind, ux, uy) : 0,
      };
    default:
      // aim, axis, hands, shrink: only the angle and the pointer position matter.
      return { ...REST, ang };
  }
}

const LIVE: ReadonlySet<CursorMode> = new Set(['aim', 'axis', 'trace', 'hands', 'shrink']);

interface Entry {
  el: HTMLElement;
  mode: () => CursorMode;
  kind: string;
  pose: Pose;
}

const entries = new Set<Entry>();
let pointer: { x: number; y: number } | null = null;
let raf = 0;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function frame() {
  raf = 0;
  let moving = false;
  for (const e of entries) {
    const size = e.el.offsetWidth || 1;
    const b = e.el.getBoundingClientRect();
    const p = e.pose;
    // Centre of the box: transforms scale and rotate about it, only the translation needs removing.
    const cx = b.left + b.width / 2 - p.x;
    const cy = b.top + b.height / 2 - p.y;
    const mode = e.mode();
    const t = pointer ? poseFor(mode, size, cx, cy, pointer.x, pointer.y, e.kind) : REST;
    p.x += (t.x - p.x) * 0.14;
    p.y += (t.y - p.y) * 0.14;
    p.rx += (t.rx - p.rx) * 0.14;
    p.ry += (t.ry - p.ry) * 0.14;
    p.s += (t.s - p.s) * 0.14;
    // Angles take the short way round and stay continuous.
    const dAng = ((((t.ang - p.ang) % 360) + 540) % 360) - 180;
    p.ang += dAng * 0.2;
    const dTp = ((((t.tp - p.tp) % 100) + 150) % 100) - 50;
    if (pointer) p.tp = (((p.tp + dTp * 0.2) % 100) + 100) % 100;
    const spin = mode === 'aim' || mode === 'axis' ? p.ang : 0;
    e.el.style.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0) perspective(320px) rotateZ(${spin.toFixed(2)}deg) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) scale(${p.s.toFixed(3)})`;
    const s = e.el.style;
    if (pointer && LIVE.has(mode)) {
      e.el.dataset.live = '1';
      s.setProperty('--ang', p.ang.toFixed(2));
      s.setProperty('--tp', p.tp.toFixed(2));
      s.setProperty('--mx', clamp((pointer.x - cx) / size, -50, 50).toFixed(3));
      s.setProperty('--my', clamp((pointer.y - cy) / size, -50, 50).toFixed(3));
      if (mode === 'shrink') {
        // Cells of the 3 by 3 grid shrink with how close the cursor is to their own centre.
        const mx = (pointer.x - cx) / size;
        const my = (pointer.y - cy) / size;
        for (let k = 0; k < 9; k++) {
          const dist = Math.hypot(mx - ((k % 3) - 1) / 3, my - (Math.floor(k / 3) - 1) / 3);
          s.setProperty(`--s${k}`, Math.max(0.12, 1 - 0.9 * clamp(1 - dist / 0.8)).toFixed(3));
        }
      }
    } else {
      delete e.el.dataset.live;
      s.removeProperty('--mx');
      s.removeProperty('--my');
      for (let k = 0; k < 9 && mode === 'shrink'; k++) s.removeProperty(`--s${k}`);
    }
    const settled =
      Math.abs(t.x - p.x) +
      Math.abs(t.y - p.y) +
      Math.abs(t.rx - p.rx) +
      Math.abs(t.ry - p.ry) +
      Math.abs(t.s - p.s) +
      Math.abs(dAng) +
      Math.abs(pointer ? dTp : 0);
    if (settled > 0.02) moving = true;
  }
  if (moving) raf = requestAnimationFrame(frame);
}

const wake = () => {
  if (!raf && entries.size) raf = requestAnimationFrame(frame);
};
const onMove = (ev: PointerEvent) => {
  if (ev.pointerType === 'touch') return;
  pointer = { x: ev.clientX, y: ev.clientY };
  wake();
};
const onLeave = () => {
  pointer = null;
  wake();
};

/** Makes `el` react to the pointer. Returns the cleanup. One shared listener and frame loop for all spinners. */
export function trackCursor(el: HTMLElement, mode: () => CursorMode, kind = ''): () => void {
  if (reduced()) return () => {};
  if (!entries.size) {
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
  }
  const entry: Entry = { el, mode, kind, pose: { ...REST } };
  entries.add(entry);
  wake();
  return () => {
    entries.delete(entry);
    el.style.transform = '';
    delete el.dataset.live;
    if (!entries.size) {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}
