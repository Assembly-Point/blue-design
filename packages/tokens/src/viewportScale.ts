/**
 * viewportScale.ts: grows the whole UI on very large screens, so nobody has to fiddle with browser zoom.
 *
 * Context: ported from the Chess table app, which runs on a projector-sized monitor. The person's own
 * text scale (data-scale, 50 to 130 percent) stays the base; this adds an automatic factor on top.
 * What it implements: viewportScaleFor (the factor for a viewport size, 1 up to 1.75, never below 1),
 * applyViewportScale (writes --ap-viewport-scale on the root) and installViewportScale (keeps it
 * current while the window resizes).
 * Gotcha: the factor never shrinks the UI. Small screens already have the scale choice in Appearance
 * and the responsive breakpoints. tokens.css multiplies the root font size by the variable, so
 * everything sized in rem follows, and an app that never calls installViewportScale sees no change.
 */

/** Width in CSS pixels at which the factor reaches 1 (a 1080p laptop viewport). */
export const VIEWPORT_BASE_WIDTH = 1800;
/** Height in CSS pixels at which the factor reaches 1. */
export const VIEWPORT_BASE_HEIGHT = 1000;
/** The factor never goes past this, so a wall display stays usable. */
export const VIEWPORT_SCALE_MAX = 1.75;

export const VIEWPORT_SCALE_VAR = '--ap-viewport-scale';

/**
 * The factor for a viewport of `width` by `height` CSS pixels. It follows the tighter side, so a
 * tall narrow window does not blow up, and is clamped to the range 1 to VIEWPORT_SCALE_MAX.
 */
export function viewportScaleFor(width: number, height: number): number {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return 1;
  const raw = Math.min(width / VIEWPORT_BASE_WIDTH, height / VIEWPORT_BASE_HEIGHT);
  return Math.max(1, Math.min(VIEWPORT_SCALE_MAX, raw));
}

/** The subset of the root element that applyViewportScale needs, so it tests without a DOM. */
export interface ViewportTarget {
  style: {
    setProperty(name: string, value: string): void;
    removeProperty(name: string): void;
  };
}

/** Writes the factor, rounded to three decimals; a factor of 1 removes the variable. */
export function applyViewportScale(target: ViewportTarget, scale: number): void {
  if (scale <= 1) target.style.removeProperty(VIEWPORT_SCALE_VAR);
  else target.style.setProperty(VIEWPORT_SCALE_VAR, scale.toFixed(3));
}

/** The browser objects installViewportScale uses, narrowed so a test can pass fakes. */
export interface ViewportWindow {
  innerWidth: number;
  innerHeight: number;
  addEventListener(type: 'resize', listener: () => void): void;
  removeEventListener(type: 'resize', listener: () => void): void;
}

/**
 * Applies the factor now and on every resize. Returns a function that stops it and restores the
 * default. Call it once at startup, after the theme.
 */
export function installViewportScale(
  win: ViewportWindow = window,
  target: ViewportTarget = document.documentElement,
): () => void {
  const apply = () => applyViewportScale(target, viewportScaleFor(win.innerWidth, win.innerHeight));
  apply();
  win.addEventListener('resize', apply);
  return () => {
    win.removeEventListener('resize', apply);
    applyViewportScale(target, 1);
  };
}
