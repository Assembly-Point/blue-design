/**
 * snap.ts: the maths behind "it lines up", used while dragging on the canvas.
 *
 * Where it lives: apps/builder/src, pure functions with no React, called by Canvas.tsx while a
 * drag is in progress and by the drop logic in Canvas to pick a slot.
 * Problem: free dragging makes pages look sloppy. Designers want things to lock to a grid and to
 * the edges and centres of neighbouring elements, with a visible guide, like in a design tool.
 * What it does: snapRect() moves a rectangle onto the 8 px GRID or onto a nearby edge or centre
 * within THRESHOLD (6 px), and returns the guide lines to draw. insertionIndex() finds where a
 * dragged item would land in a list of siblings.
 * Gotcha: the numbers are in canvas pixels, not screen pixels, so a zoomed view still snaps at the
 * same spacing. Change GRID or THRESHOLD in one place only.
 */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Guide {
  axis: 'x' | 'y';
  at: number;
}

export const GRID = 8;
export const THRESHOLD = 6;

interface AxisHit {
  delta: number;
  at: number;
}

function snapAxis(start: number, size: number, targets: number[]): AxisHit | null {
  // Compare the moving rect's start, centre and end against every target line.
  let best: AxisHit | null = null;
  for (const edge of [start, start + size / 2, start + size]) {
    for (const t of targets) {
      const d = t - edge;
      if (Math.abs(d) <= THRESHOLD && (!best || Math.abs(d) < Math.abs(best.delta))) {
        best = { delta: d, at: t };
      }
    }
  }
  return best;
}

/**
 * Snaps a moving rect to the edges and centres of other rects and the frame, falling back to the
 * 8px grid. Returns the new origin and the guide lines to draw.
 */
export function snapRect(
  rect: Rect,
  others: Rect[],
  frame: { w: number; h?: number },
  grid = GRID,
): { x: number; y: number; guides: Guide[] } {
  const xs = [0, frame.w / 2, frame.w];
  const ys: number[] = [0];
  for (const o of others) {
    xs.push(o.x, o.x + o.w / 2, o.x + o.w);
    ys.push(o.y, o.y + o.h / 2, o.y + o.h);
  }
  const guides: Guide[] = [];
  let { x, y } = rect;
  const hx = snapAxis(rect.x, rect.w, xs);
  if (hx) {
    x += hx.delta;
    guides.push({ axis: 'x', at: hx.at });
  } else x = Math.round(x / grid) * grid;
  const hy = snapAxis(rect.y, rect.h, ys);
  if (hy) {
    y += hy.delta;
    guides.push({ axis: 'y', at: hy.at });
  } else y = Math.round(y / grid) * grid;
  return { x: Math.max(0, Math.round(x)), y: Math.max(0, Math.round(y)), guides };
}

/** Index at which to insert among sibling rects, along the container's main axis. */
export function insertionIndex(
  siblings: Rect[],
  point: { x: number; y: number },
  horizontal: boolean,
): number {
  for (let i = 0; i < siblings.length; i++) {
    const r = siblings[i] as Rect;
    if (!horizontal) {
      if (point.y < r.y + r.h / 2) return i;
    } else if (point.y < r.y || (point.y <= r.y + r.h && point.x < r.x + r.w / 2)) {
      // Rows and grids read left to right, then top to bottom.
      return i;
    }
  }
  return siblings.length;
}
