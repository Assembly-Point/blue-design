import { type RefObject, useLayoutEffect, useRef } from 'react';
import { motionReduced } from './motionPref';

/**
 * Smooth reorder for lists and tables (FLIP): children marked `data-flip-id`
 * slide from their old position to the new one whenever the render moves them.
 * Positions are measured with offsetTop so page scrolling never fakes a move.
 * Skipped when motion is reduced (OS, Appearance or economy mode).
 */
export function useFlip(ref: RefObject<HTMLElement | null>, duration = 320) {
  const tops = useRef(new Map<string, number>());

  // Runs after every render of the caller, so row height changes keep the baseline fresh.
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduce = motionReduced();
    const next = new Map<string, number>();
    for (const el of root.querySelectorAll<HTMLElement>('[data-flip-id]')) {
      const id = el.dataset.flipId as string;
      const top = el.offsetTop;
      next.set(id, top);
      const before = tops.current.get(id);
      if (reduce || before === undefined || before === top || !el.animate) continue;
      el.animate([{ transform: `translateY(${before - top}px)` }, { transform: 'translateY(0)' }], {
        duration,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      });
    }
    tops.current = next;
  });
}
