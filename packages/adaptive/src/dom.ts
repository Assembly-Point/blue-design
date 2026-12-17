/**
 * dom.ts: writes the chosen performance profile onto the page
 * Once the controller picks a mode, the page has to actually change: fewer animations, lower pixel ratio, no heavy effects.
 * applyToRoot writes the profile onto the root element (the html tag) as data attributes and CSS custom properties, so CSS and components read one source.
 * syncAutoplay pauses or resumes autoplaying media when the person asks for reduced motion or the page enters economy mode.
 * RootLike is a small interface, not the real DOM type, so tests can pass a fake object and check the output.
 * The file never reads state itself: it only writes what it is given, which keeps the rules in controller.ts and profile.ts.
 */

import type { PerfPref, PerfProfile } from './types';

/** The part of an element the adapter touches, so tests can pass a fake. */
export interface RootLike {
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  style?: {
    setProperty(name: string, value: string): void;
    removeProperty(name: string): string;
    getPropertyValue(name: string): string;
  };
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
  root.style?.setProperty('--ap-animation-scale', String(profile.animationScale));
  setBlur(root, profile.blur);
}

/** The person's own blur value (BackdropControls), kept while economy overrides it. */
const savedBlur = new WeakMap<object, string>();

function setBlur(root: RootLike, on: boolean): void {
  const st = root.style;
  if (!st) return;
  if (!on) {
    if (!savedBlur.has(root)) savedBlur.set(root, st.getPropertyValue('--ap-backdrop-blur'));
    st.setProperty('--ap-backdrop-blur', '0px');
  } else if (savedBlur.has(root)) {
    const v = savedBlur.get(root) ?? '';
    savedBlur.delete(root);
    if (v) st.setProperty('--ap-backdrop-blur', v);
    else st.removeProperty('--ap-backdrop-blur');
  }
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
