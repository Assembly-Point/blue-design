/**
 * timescale.ts: one dial that slows down (or speeds up) every animation in an app.
 *
 * Global scale: setTimescale(0.25) makes CSS animations, CSS transitions, particles and 3D
 * scenes run at a quarter speed. It is remembered per device and mirrored on <html> as
 * --ap-timescale for CSS authors.
 * Local scale: put data-timescale="0.5" on any element (or use <TimeScale>) and everything
 * inside runs at that factor on top of the global one. Factors multiply down the tree.
 *
 * How: CSS animations and transitions are not rewritten; their Web Animations playbackRate is
 * set instead, so no stylesheet needs editing and new animations are caught when they start.
 * JS loops (particles, three) call scaledDt(dt, element) once per frame.
 */

import { localAdapter, registerKey } from '@blue-design/core/storage';

export const TIMESCALE_KEY = 'apds:timescale';
registerKey({
  key: TIMESCALE_KEY,
  version: 1,
  label: 'Animation speed',
  fallback: 1,
  format: 'string',
});
export const MIN_TIMESCALE = 0.05;
export const MAX_TIMESCALE = 4;

/** Any bad value (NaN, 0, negative) falls back to normal speed. */
export function clampTimescale(v: unknown): number {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return 1;
  return Math.min(MAX_TIMESCALE, Math.max(MIN_TIMESCALE, n));
}

/** Product of every data-timescale from the element up to the root (no global factor). */
export function localTimescale(el: Element | null | undefined): number {
  let k = 1;
  for (let n: Element | null | undefined = el; n; n = n.parentElement) {
    const v = n.getAttribute?.('data-timescale');
    if (v != null) k *= clampTimescale(v);
  }
  return k;
}

let globalScale = 1;
const listeners = new Set<() => void>();

export const getTimescale = (): number => globalScale;

/** Global times local: the factor to apply to a time step drawn inside `el`. */
export function timescaleFor(el?: Element | null): number {
  return globalScale * localTimescale(el);
}

export function scaledDt(dt: number, el?: Element | null): number {
  return dt * timescaleFor(el);
}

export function subscribeTimescale(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Applies the factor to every running CSS animation and transition. */
export function syncAnimations(doc: Document): void {
  // The theme fade is a fixed-length effect that the theme store ends on a timer: leave it alone.
  const fading = doc.documentElement.classList.contains('ap-theme-fade');
  for (const a of doc.getAnimations()) {
    if (fading && 'transitionProperty' in a) continue;
    const target = (a.effect as KeyframeEffect | null)?.target ?? null;
    const rate = timescaleFor(target);
    if (a.playbackRate !== rate) a.playbackRate = rate;
  }
}

function paint(doc: Document): void {
  doc.documentElement.style.setProperty('--ap-timescale', String(globalScale));
  syncAnimations(doc);
}

/** Changes the global scale: saved, mirrored to CSS, applied to running animations. */
export function setTimescale(v: number): void {
  globalScale = clampTimescale(v);
  try {
    localAdapter().setItem(TIMESCALE_KEY, String(globalScale));
  } catch {
    // Storage blocked: the scale still applies for this session.
  }
  if (typeof document !== 'undefined') paint(document);
  for (const fn of listeners) fn();
}

/** Loads the saved scale and starts catching new animations. Returns a stop function. */
export function installTimescale(doc: Document = document): () => void {
  try {
    globalScale = clampTimescale(localAdapter().getItem(TIMESCALE_KEY) ?? 1);
  } catch {
    globalScale = 1;
  }
  paint(doc);
  const onStart = (e: Event) => {
    // The animation exists by the time its start event fires; transitions fire "run" first.
    for (const a of (e.target as Element).getAnimations?.() ?? []) {
      const rate = timescaleFor((a.effect as KeyframeEffect | null)?.target ?? null);
      if (a.playbackRate !== rate) a.playbackRate = rate;
    }
  };
  doc.addEventListener('animationstart', onStart, true);
  doc.addEventListener('transitionrun', onStart, true);
  const mo = new MutationObserver(() => syncAnimations(doc));
  mo.observe(doc.documentElement, {
    attributes: true,
    attributeFilter: ['data-timescale'],
    subtree: true,
  });
  return () => {
    doc.removeEventListener('animationstart', onStart, true);
    doc.removeEventListener('transitionrun', onStart, true);
    mo.disconnect();
  };
}
