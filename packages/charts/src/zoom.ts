/**
 * zoom.ts: pure maths for zooming and panning, shared by charts and the node editor.
 *
 * Context: ZoomPan.tsx turns gestures (wheel, pinch, drag, keys) into numbers. This file does the
 * arithmetic on those numbers, so the chart and the node graph zoom in exactly the same way.
 * What it implements: View (x, y and scale k), zoomAt (zoom a 2D view around a screen point so that
 * point stays put), zoomWindow and panWindow (the same idea for one axis, kept inside the data),
 * wheelZooms and wheelFactor (which wheel events zoom, and by how much), pinchDistance, and zoomKey
 * (maps + - 0 and arrows to an action).
 * Gotcha: zoomAt clamps the scale between minK and maxK (0.2 to 4 by default).
 */
/** Pure viewport math shared by the chart zoom wrapper and the node graph. */

export interface View {
  x: number;
  y: number;
  k: number;
}
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Zoom a 2D view by `factor` keeping the screen point (px, py) fixed. */
export function zoomAt(
  v: View,
  px: number,
  py: number,
  factor: number,
  minK = 0.2,
  maxK = 4,
): View {
  const k = clamp(v.k * factor, minK, maxK);
  const f = k / v.k;
  return { k, x: px - (px - v.x) * f, y: py - (py - v.y) * f };
}

/** Zoom a 1D window [a, b] inside the full extent, anchored at fraction `anchor` of the window. */
export function zoomWindow(
  win: [number, number],
  full: [number, number],
  anchor: number,
  factor: number,
  minSpan = (full[1] - full[0]) / 200,
): [number, number] {
  const fullSpan = full[1] - full[0];
  const span = clamp((win[1] - win[0]) / factor, Math.min(minSpan, fullSpan), fullSpan);
  const at = win[0] + (win[1] - win[0]) * anchor;
  return shiftInto([at - span * anchor, at - span * anchor + span], full);
}

export function panWindow(
  win: [number, number],
  full: [number, number],
  deltaFrac: number,
): [number, number] {
  const d = (win[1] - win[0]) * deltaFrac;
  return shiftInto([win[0] + d, win[1] + d], full);
}

function shiftInto(win: [number, number], full: [number, number]): [number, number] {
  const span = win[1] - win[0];
  let a = win[0];
  if (a < full[0]) a = full[0];
  if (a + span > full[1]) a = full[1] - span;
  return [a, a + span];
}

/**
 * Plain wheel scrolls the page; Ctrl/Meta+wheel (also what pinch sends on trackpads) zooms.
 * `plain` makes the plain wheel zoom too, for canvases that own their whole area.
 */
export const wheelZooms = (e: { ctrlKey: boolean; metaKey: boolean }, plain = false) =>
  plain || e.ctrlKey || e.metaKey;

/** Zoom factor for a wheel delta; smooth and symmetric. */
export const wheelFactor = (deltaY: number) => Math.exp(-deltaY * 0.0015);

export const pinchDistance = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);

export type ZoomKeyAction =
  { type: 'zoom'; factor: number } | { type: 'pan'; dx: number; dy: number } | { type: 'reset' };

/** Keyboard map: + / - zoom, arrows pan, 0 or Home reset. Returns null when the key is unused. */
export function zoomKey(key: string): ZoomKeyAction | null {
  switch (key) {
    case '+':
    case '=':
      return { type: 'zoom', factor: 1.25 };
    case '-':
    case '_':
      return { type: 'zoom', factor: 0.8 };
    case 'ArrowLeft':
      return { type: 'pan', dx: -0.1, dy: 0 };
    case 'ArrowRight':
      return { type: 'pan', dx: 0.1, dy: 0 };
    case 'ArrowUp':
      return { type: 'pan', dx: 0, dy: -0.1 };
    case 'ArrowDown':
      return { type: 'pan', dx: 0, dy: 0.1 };
    case '0':
    case 'Home':
      return { type: 'reset' };
    default:
      return null;
  }
}
