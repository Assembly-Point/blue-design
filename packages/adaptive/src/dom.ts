import type { PerfPref, PerfProfile } from './types';

/** The part of an element the adapter touches, so tests can pass a fake. */
export interface RootLike {
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  style?: { setProperty(name: string, value: string): void; removeProperty(name: string): string };
}

/**
 * Writes the profile onto <html>. CSS (adaptive.css) keys off these attributes:
 * data-perf (mode), data-perf-source (auto or user), data-perf-motion/blur/shadows ("off" when removed).
 */
export function applyToRoot(root: RootLike, profile: PerfProfile, pref: PerfPref): void {
  root.setAttribute('data-perf', profile.mode);
  root.setAttribute('data-perf-source', pref === 'auto' ? 'auto' : 'user');
  if (profile.animationScale <= 0) root.setAttribute('data-perf-motion', 'off');
  else if (profile.animationScale < 1) root.setAttribute('data-perf-motion', 'reduced');
  else root.removeAttribute('data-perf-motion');
  if (profile.blur) root.removeAttribute('data-perf-blur');
  else root.setAttribute('data-perf-blur', 'off');
  if (profile.shadows) root.removeAttribute('data-perf-shadows');
  else root.setAttribute('data-perf-shadows', 'off');
  root.style?.setProperty('--apds-animation-scale', String(profile.animationScale));
  if (profile.blur) root.style?.removeProperty('--apds-backdrop-blur');
  else root.style?.setProperty('--apds-backdrop-blur', '0px');
}

/** Pause looping media (video[autoplay], [data-perf-pausable]) while motion is off; resume after. */
export function syncAutoplay(doc: Document, motionOff: boolean): void {
  const nodes = doc.querySelectorAll<HTMLMediaElement>('video[autoplay], [data-perf-pausable]');
  for (const n of nodes) {
    if (typeof n.pause !== 'function') continue;
    if (motionOff) {
      if (!n.paused) {
        n.dataset.perfPaused = '1';
        n.pause();
      }
    } else if (n.dataset.perfPaused) {
      delete n.dataset.perfPaused;
      void n.play?.().catch(() => {});
    }
  }
}
