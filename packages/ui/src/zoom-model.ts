// Zoom and pan for the image lightbox, pure state. No DOM: Lightbox.tsx renders from these functions.
// Zoom is a factor: 1 is the actual fit, ZOOM_MIN and ZOOM_MAX bound it. Pan is in CSS pixels
// from the centre of the viewport; the image is fitted to the viewport first, and can be moved
// anywhere at any zoom while part of it stays in view.

export const ZOOM_MIN = 0.25;
export const ZOOM_MAX = 8;
export const ZOOM_RESET = 1;
/** Where a double click on a fitted image zooms to. */
export const ZOOM_DOUBLE_CLICK = 2.5;
/** One click of the + or - button multiplies or divides the zoom by this factor. */
export const ZOOM_STEP = 1.25;
/** Pixels moved by one arrow key press. */
export const PAN_STEP = 40;
/** The image can be dragged anywhere, as long as this many pixels of it stay in view. */
export const PAN_KEEP = 64;

export interface LightboxView {
  zoom: number;
  x: number;
  y: number;
}

/** Keeps a zoom factor inside ZOOM_MIN..ZOOM_MAX (ZOOM_RESET for values that are not numbers). */
export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return ZOOM_RESET;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom));
}

export function zoomIn(zoom: number): number {
  return clampZoom(zoom * ZOOM_STEP);
}

export function zoomOut(zoom: number): number {
  return clampZoom(zoom / ZOOM_STEP);
}

/**
 * Mouse wheel: scrolling down (deltaY > 0) zooms out, up zooms in, smoothly.
 * `lineMode` is the wheel's deltaMode (0 pixels, 1 lines, 2 pages); a trackpad pinch arrives as
 * a wheel with ctrlKey and tiny deltas, so it gets a stronger factor.
 */
export function wheelZoom(zoom: number, deltaY: number, lineMode = 0, pinch = false): number {
  if (!Number.isFinite(deltaY) || deltaY === 0) return clampZoom(zoom);
  const pixels = deltaY * (lineMode === 1 ? 16 : lineMode === 2 ? 400 : 1);
  return clampZoom(zoom * Math.exp(-pixels * (pinch ? 0.01 : 0.002)));
}

/** Pinch: the zoom at the start of the gesture, scaled by how far the two fingers moved apart. */
export function pinchZoom(startZoom: number, startDistance: number, distance: number): number {
  if (!(startDistance > 0) || !Number.isFinite(distance)) return clampZoom(startZoom);
  return clampZoom((startZoom * distance) / startDistance);
}

/**
 * Zooms to `zoom` keeping the image point under (px, py) where it is. The point is in pixels
 * from the centre of the viewport, as is the pan.
 */
export function zoomAtPoint(
  view: LightboxView,
  zoom: number,
  px: number,
  py: number,
): LightboxView {
  const z = clampZoom(zoom);
  const ratio = z / view.zoom;
  return { zoom: z, x: px - (px - view.x) * ratio, y: py - (py - view.y) * ratio };
}

/**
 * Largest pan offset (per axis) that keeps `keep` pixels of the zoomed image in the viewport.
 * `image` is the fitted size of the picture on that axis (the viewport size when unknown).
 */
export function maxPan(zoom: number, viewport: number, image = viewport, keep = PAN_KEEP): number {
  const reach = viewport / 2 + (image * clampZoom(zoom)) / 2 - keep;
  return Math.max(0, reach);
}

/** Keeps a pan offset inside what maxPan allows. */
export function clampPan(
  offset: number,
  zoom: number,
  viewport: number,
  image = viewport,
  keep = PAN_KEEP,
): number {
  const limit = maxPan(zoom, viewport, image, keep);
  if (!Number.isFinite(offset)) return 0;
  return Math.min(limit, Math.max(-limit, offset));
}

/** Double click: back to the fitted view when zoomed in, otherwise in to ZOOM_DOUBLE_CLICK at the point. */
export function doubleClickZoom(zoom: number): number {
  return zoom > ZOOM_RESET + 0.05 ? ZOOM_RESET : ZOOM_DOUBLE_CLICK;
}

export type LightboxZoomAction = 'in' | 'out' | 'reset';

/** Maps a key to a zoom action: + or = zooms in, - zooms out, 0 resets. Null for other keys. */
export function zoomKeyAction(key: string): LightboxZoomAction | null {
  switch (key) {
    case '+':
    case '=':
      return 'in';
    case '-':
    case '_':
      return 'out';
    case '0':
      return 'reset';
    default:
      return null;
  }
}

/** Maps an arrow key to the pan move of the image in pixels (the image moves the way the arrow points), or null when the key is not an arrow. */
export function panKeyDelta(
  key: string,
  step: number = PAN_STEP,
): { dx: number; dy: number } | null {
  switch (key) {
    case 'ArrowLeft':
      return { dx: -step, dy: 0 };
    case 'ArrowRight':
      return { dx: step, dy: 0 };
    case 'ArrowUp':
      return { dx: 0, dy: -step };
    case 'ArrowDown':
      return { dx: 0, dy: step };
    default:
      return null;
  }
}
