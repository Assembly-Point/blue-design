/** How a spinner reacts to the pointer. */
export type CursorMode = 'follow' | 'attract' | 'avoid' | 'orbit' | 'tilt' | 'grow';

interface Pose {
  x: number;
  y: number;
  rx: number;
  ry: number;
  s: number;
}

const REST: Pose = { x: 0, y: 0, rx: 0, ry: 0, s: 1 };
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Target pose for a spinner of `size` px whose centre is (cx, cy), with the pointer at (px, py). Pure. */
export function poseFor(
  mode: CursorMode,
  size: number,
  cx: number,
  cy: number,
  px: number,
  py: number,
): Pose {
  const dx = px - cx;
  const dy = py - cy;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  switch (mode) {
    case 'follow': {
      const range = size * 7;
      const m = size * 0.4 * clamp(d / size) * clamp(1 - d / range);
      return { ...REST, x: ux * m, y: uy * m };
    }
    case 'attract': {
      const range = size * 12;
      const m = size * 0.7 * clamp(d / (size * 1.5)) * clamp(1.4 - d / range);
      return { ...REST, x: ux * m, y: uy * m, s: 1 + 0.15 * clamp(1 - d / (size * 4)) };
    }
    case 'avoid': {
      const m = size * 0.6 * clamp(1 - d / (size * 3));
      return { ...REST, x: -ux * m, y: -uy * m, s: 1 - 0.2 * clamp(1 - d / (size * 3)) };
    }
    case 'orbit': {
      const k = clamp(1 - d / (size * 6));
      const m = size * 0.45 * k;
      return { ...REST, x: -uy * m + ux * m * 0.25, y: ux * m + uy * m * 0.25 };
    }
    case 'tilt': {
      const k = clamp(1.5 - d / (size * 8));
      return {
        ...REST,
        ry: clamp(dx / (size * 3), -1, 1) * 38 * k,
        rx: -clamp(dy / (size * 3), -1, 1) * 38 * k,
      };
    }
    case 'grow':
      return { ...REST, s: 1 + 0.45 * clamp(1 - d / (size * 3.5)) };
  }
}

interface Entry {
  el: HTMLElement;
  mode: () => CursorMode;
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
    const b = e.el.getBoundingClientRect();
    // Measure the untransformed box: subtract the offset we applied last frame.
    const cx = b.left + b.width / 2 - e.pose.x;
    const cy = b.top + b.height / 2 - e.pose.y;
    const t = pointer ? poseFor(e.mode(), b.width, cx, cy, pointer.x, pointer.y) : REST;
    const p = e.pose;
    p.x += (t.x - p.x) * 0.14;
    p.y += (t.y - p.y) * 0.14;
    p.rx += (t.rx - p.rx) * 0.14;
    p.ry += (t.ry - p.ry) * 0.14;
    p.s += (t.s - p.s) * 0.14;
    e.el.style.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0) perspective(320px) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) scale(${p.s.toFixed(3)})`;
    if (
      Math.abs(t.x - p.x) +
        Math.abs(t.y - p.y) +
        Math.abs(t.rx - p.rx) +
        Math.abs(t.ry - p.ry) +
        Math.abs(t.s - p.s) >
      0.02
    )
      moving = true;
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
export function trackCursor(el: HTMLElement, mode: () => CursorMode): () => void {
  if (reduced()) return () => {};
  if (!entries.size) {
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
  }
  const entry: Entry = { el, mode, pose: { ...REST } };
  entries.add(entry);
  wake();
  return () => {
    entries.delete(entry);
    el.style.transform = '';
    if (!entries.size) {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}
