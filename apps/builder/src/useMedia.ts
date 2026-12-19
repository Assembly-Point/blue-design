/**
 * useMedia.ts: whether a CSS media query currently matches, as a React value.
 *
 * Where it lives: apps/builder/src, used by App.tsx (phone layout) and Toolbar.tsx (compact bar).
 * Problem: the layout changes structure (panels become bottom sheets), which CSS alone cannot do.
 * What it does: subscribes to matchMedia and returns the live result. Without matchMedia (tests) it is false.
 * Gotcha: the first render already has the right value, so there is no flash of the wrong layout.
 */
import { useSyncExternalStore } from 'react';

export const PHONE_QUERY = '(max-width: 767.98px)';
export const COMPACT_QUERY = '(max-width: 1023.98px)';

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      if (typeof matchMedia === 'undefined') return () => {};
      const m = matchMedia(query);
      m.addEventListener('change', notify);
      return () => m.removeEventListener('change', notify);
    },
    () => (typeof matchMedia === 'undefined' ? false : matchMedia(query).matches),
    () => false,
  );
}
