// Zoom and pan for the image lightbox, pure state. No DOM: Lightbox.tsx renders from these functions.
// Zoom is a factor: 1 is the actual fit, ZOOM_MIN and ZOOM_MAX bound it. Pan is in CSS pixels
// from the centre of the viewport; the image is always fitted to the viewport first.

export const ZOOM_MIN = 0.25;
export const ZOOM_MAX = 5;
export const ZOOM_RESET = 1;
/** One click of the + or - button multiplies or divides the zoom by this factor. */
export const ZOOM_STEP = 1.25;
/** Pixels moved by one arrow key press while zoomed. */
export const PAN_STEP = 40;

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

/** Mouse wheel: scrolling down (deltaY > 0) zooms out, up zooms in, smoothly. */
export function wheelZoom(zoom: number, deltaY: number): number {
  if (!Number.isFinite(deltaY) || deltaY === 0) return clampZoom(zoom);
  return clampZoom(zoom * Math.exp(-deltaY * 0.002));
}

/** Pinch: the zoom at the start of the gesture, scaled by how far the two fingers moved apart. */
export function pinchZoom(startZoom: number, startDistance: number, distance: number): number {
  if (!(startDistance > 0) || !Number.isFinite(distance)) return clampZoom(startZoom);
  return clampZoom((startZoom * distance) / startDistance);
}

/** Largest pan offset (per axis) that keeps the zoomed image covering the viewport edge. */
export function maxPan(zoom: number, viewport: number): number {
  return Math.max(0, (viewport * (clampZoom(zoom) - 1)) / 2);
}

/** Keeps a pan offset inside what the zoom allows. Below 1x the image is centred and cannot move. */
export function clampPan(offset: number, zoom: number, viewport: number): number {
  const limit = maxPan(zoom, viewport);
  if (!Number.isFinite(offset)) return 0;
  return Math.min(limit, Math.max(-limit, offset));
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
