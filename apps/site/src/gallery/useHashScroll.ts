import { useRouterState } from '@tanstack/react-router';
import { useEffect } from 'react';

/** How long the page keeps pulling the target back into place while demos above it settle. */
const SETTLE_MS = 2500;

/**
 * Scrolls to the section named by the address hash, now and whenever it changes.
 * The hash is read from the router, not from window.location, so a client-side link from the design lens works
 * without a reload. The live demos above the target mount as they come near the screen and change its position,
 * so for a short time the target is scrolled back into place whenever the page around it resizes. Any scroll
 * by the person (wheel, touch, key, click) ends that at once.
 */
export function useHashScroll(): void {
  const hash = useRouterState({ select: (s) => s.location.hash });
  useEffect(() => {
    if (!hash) return;
    const observers: ResizeObserver[] = [];
    let done = false;
    const go = () => document.getElementById(hash)?.scrollIntoView({ block: 'start' });
    const end = () => {
      done = true;
      for (const o of observers) o.disconnect();
    };
    const first = requestAnimationFrame(() => {
      go();
      if (typeof ResizeObserver === 'undefined') return;
      for (let el = document.getElementById(hash)?.parentElement; el; el = el.parentElement) {
        const o = new ResizeObserver(() => {
          if (!done) go();
        });
        o.observe(el);
        observers.push(o);
      }
    });
    const timer = window.setTimeout(end, SETTLE_MS);
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    for (const e of events) window.addEventListener(e, end, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      window.clearTimeout(timer);
      for (const e of events) window.removeEventListener(e, end);
      end();
    };
  }, [hash]);
}
