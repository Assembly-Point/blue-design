import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void): () => void {
  const mq = window.matchMedia?.(QUERY);
  mq?.addEventListener?.('change', onChange);
  return () => mq?.removeEventListener?.('change', onChange);
}

const snapshot = (): boolean => window.matchMedia?.(QUERY).matches ?? false;

/**
 * True while the device asks for reduced motion (prefers-reduced-motion: reduce).
 *
 * Where it lives: packages/ui. Use it on a demo that cannot show its point without motion, to tell
 * the person up front that their device will not render it properly. It follows the setting live, so
 * switching it in the system settings updates the page without a reload. Server render: false.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
