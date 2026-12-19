import { useSyncExternalStore } from 'react';
import { motionReduced } from './motionPref';

const QUERY = '(prefers-reduced-motion: reduce)';

// The in-app settings live as attributes on <html> (motionPref.ts), so watch those too.
function subscribe(onChange: () => void): () => void {
  const mq = window.matchMedia?.(QUERY);
  mq?.addEventListener?.('change', onChange);
  const mo = typeof MutationObserver === 'undefined' ? null : new MutationObserver(onChange);
  mo?.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion', 'data-perf-motion'],
  });
  return () => {
    mq?.removeEventListener?.('change', onChange);
    mo?.disconnect();
  };
}

/**
 * True while motion should be reduced: the OS asks for it, the person chose it in Appearance, or
 * economy mode turned motion off (motionPref.ts).
 *
 * Where it lives: packages/ui. Use it on a demo that cannot show its point without motion, to tell
 * the person up front that it will not render properly, and in 3D scenes to stop idle loops. It
 * follows every setting live, without a reload. Server render: false.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, motionReduced, () => false);
}
