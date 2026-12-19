/**
 * motionPref.ts: one answer to "should this script-driven effect move right now?".
 *
 * Context: CSS animations already stop through tokens (data-motion zeroes --ap-dur-*) and the
 * adaptive stylesheet (data-perf-motion). Effects drawn from JavaScript (ripple, FLIP reorder,
 * particles, the custom cursor, orbs, force layouts) bypass CSS, so each used to read only the
 * OS media query and kept moving after the person turned motion off in Appearance or the device
 * fell back to economy mode.
 * What it checks, any one is enough: the OS asks for reduced motion; the person chose "reduce" in
 * Appearance (<html data-motion="reduce">, packages/tokens theme.ts); adaptive performance turned
 * motion off (<html data-perf-motion="off">, packages/adaptive dom.ts). "reduced" (balanced mode)
 * only shortens CSS durations, so script effects keep running there.
 */

/** True when script-driven motion should not play. Safe on the server (returns false). */
export function motionReduced(): boolean {
  if (typeof window === 'undefined') return false;
  const root = document.documentElement;
  if (root.getAttribute('data-motion') === 'reduce') return true;
  if (root.getAttribute('data-perf-motion') === 'off') return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}
