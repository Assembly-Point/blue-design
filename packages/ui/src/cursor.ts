/**
 * cursor.ts: the pointer engine that makes spinners react to the mouse.
 *
 * Where it lives: packages/ui. Spinner.tsx calls trackCursor on each loader. The rule is
 * restraint: a spinner only reacts when the pointer is close, never runs away from it, and
 * goes back to its own animation when the pointer leaves. A click gives it a short kick.
 *
 * What it gives you: trackCursor(el, mode, kind) watches the pointer and writes the result
 * as CSS variables and a data-live flag on the element, so the CSS does the drawing.
 * kick(el) speeds a spinner up for a moment. outlinePos() gives a point on an outline for
 * the trace mode. trackCursor returns a function that stops tracking, for use in effects.
 *
 * Worth knowing: the mode is read through a getter on every frame, so a spinner can change
 * mode without being re-created. Keep the list of modes in sync with SPINNER_CURSOR.
 */

/**
 * How a spinner reacts to a nearby pointer.
 * speed: spins faster the closer the pointer. bars: bars nearest the pointer grow.
 * shrink: cells under the pointer shrink. aim: turns to face the pointer. axis: spins about
 * the axis pointing at the pointer. trace: a highlight slides round the outline to the pointer.
 * hands: hands or a sweep point at the pointer. jump: moves sideways to the pointer's spot.
 * none: nothing, except the click kick.
 */
export type CursorMode =
  'none' | 'speed' | 'bars' | 'shrink' | 'aim' | 'axis' | 'trace' | 'hands' | 'jump';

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

/** Spinner sizes away from the pointer at which a mode starts to react. */
const REACH: Record<CursorMode, number> = {
  none: 0,
  speed: 2.5,
  bars: 1.6,
  shrink: 1.6,
  aim: 2.2,
  axis: 2.2,
  trace: 2.2,
  hands: 2.2,
  jump: 3,
};

/** Modes that take over the spinner's own animation while the pointer is close. */
const TAKEOVER: ReadonlySet<CursorMode> = new Set(['aim', 'axis', 'trace', 'hands']);

interface Entry {
  el: HTMLElement;
  mode: () => CursorMode;
  kind: string;
  /** Sideways offset in px (jump). */
  x: number;
  /** Angle to the pointer in degrees, continuous, kept while the pointer is close. */
  ang: number;
  /** Highlight position round an outline, 0 to 100. */
  tp: number;
  /** Playback rate of the spinner's own animations. */
  rate: number;
  /** Extra speed from a click, fades out. */
  kick: number;
  appliedRate: number;
}

const entries = new Map<HTMLElement, Entry>();
let pointer: { x: number; y: number } | null = null;
let raf = 0;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function setRate(e: Entry, rate: number) {
  if (Math.abs(rate - e.appliedRate) < 0.01) return;
  e.appliedRate = rate;
  for (const a of e.el.getAnimations({ subtree: true })) a.playbackRate = rate;
}

function frame() {
  raf = 0;
  let busy = false;
  for (const e of entries.values()) {
    const size = e.el.offsetWidth || 1;
    const b = e.el.getBoundingClientRect();
    const cx = b.left + b.width / 2 - e.x;
    const cy = b.top + b.height / 2;
    const mode = e.mode();
    const dx = pointer ? pointer.x - cx : 0;
    const dy = pointer ? pointer.y - cy : 0;
    const d = Math.hypot(dx, dy) || 1;
    const near = pointer ? clamp(1 - d / (size * REACH[mode])) : 0;
    const s = e.el.style;

    // Speed: ease towards a rate that grows with closeness, plus the click kick.
    const rateTarget = 1 + (mode === 'speed' ? near * 1.4 : 0) + e.kick * 3;
    e.rate += (rateTarget - e.rate) * 0.1;
    setRate(e, e.rate);
    e.kick *= 0.94;
    if (e.kick < 0.01) e.kick = 0;

    // Jump: slide to the pointer's column, gently.
    const xTarget = mode === 'jump' && near > 0 ? clamp(dx, -size * 0.9, size * 0.9) : 0;
    e.x += (xTarget - e.x) * 0.1;
    s.transform = Math.abs(e.x) > 0.05 ? `translateX(${e.x.toFixed(2)}px)` : '';

    // Take over the spinner's own animation only while the pointer is close.
    const live = TAKEOVER.has(mode) && near > 0;
    if (live) {
      const target = (Math.atan2(dy, dx) * 180) / Math.PI;
      const dAng = ((((target - e.ang) % 360) + 540) % 360) - 180;
      e.ang += dAng * 0.2;
      const tpTarget = e.kind in OUTLINES ? outlinePos(e.kind as OutlineKind, dx / d, dy / d) : 0;
      const dTp = ((((tpTarget - e.tp) % 100) + 150) % 100) - 50;
      e.tp = (((e.tp + dTp * 0.2) % 100) + 100) % 100;
      e.el.dataset.live = '1';
      s.setProperty('--ang', e.ang.toFixed(2));
      s.setProperty('--tp', e.tp.toFixed(2));
      if (mode === 'aim' || mode === 'axis') s.setProperty('--rot', `${e.ang.toFixed(2)}deg`);
      busy = true;
    } else {
      delete e.el.dataset.live;
      s.removeProperty('--rot');
      // Keep the angle continuous with where the pointer will next appear.
      e.ang = pointer ? (Math.atan2(dy, dx) * 180) / Math.PI : e.ang;
    }

    // Cells: shrink (3 by 3 grid) and bars each scale with how close the pointer is to them.
    if ((mode === 'shrink' || mode === 'bars') && near > 0) {
      const mx = dx / size;
      const my = dy / size;
      const n = mode === 'shrink' ? 9 : 5;
      for (let k = 0; k < n; k++) {
        if (mode === 'shrink') {
          const dist = Math.hypot(mx - ((k % 3) - 1) / 3, my - (Math.floor(k / 3) - 1) / 3);
          s.setProperty(`--s${k}`, Math.max(0.15, 1 - 0.85 * clamp(1 - dist / 0.7)).toFixed(3));
        } else {
          const dist = Math.hypot(mx - (k - 2) * 0.2, my * 0.6);
          s.setProperty(`--s${k}`, (1 + 0.3 * clamp(1 - dist / 0.6)).toFixed(3));
        }
      }
      busy = true;
    } else if (mode === 'shrink' || mode === 'bars') {
      for (let k = 0; k < 9; k++) s.removeProperty(`--s${k}`);
    }

    if (
      Math.abs(e.rate - rateTarget) > 0.01 ||
      Math.abs(e.x - xTarget) > 0.05 ||
      e.kick > 0 ||
      near > 0 ||
      busy
    )
      busy = true;
  }
  if (busy) raf = requestAnimationFrame(frame);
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

/** A click or tap: the spinner runs faster for a moment. */
export function kick(el: HTMLElement) {
  const e = entries.get(el);
  if (!e) return;
  e.kick = 1;
  wake();
}

/** Makes `el` react to the pointer. Returns the cleanup. One shared listener and frame loop for all spinners. */
export function trackCursor(el: HTMLElement, mode: () => CursorMode, kind = ''): () => void {
  if (reduced()) return () => {};
  if (!entries.size) {
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
  }
  entries.set(el, { el, mode, kind, x: 0, ang: 0, tp: 0, rate: 1, kick: 0, appliedRate: 1 });
  wake();
  return () => {
    setRate(entries.get(el) ?? ({ el, appliedRate: 0 } as Entry), 1);
    entries.delete(el);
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
