/**
 * hooks.ts: React hooks that connect charts to the browser's size and pixel density.
 *
 * Context: the chart components in @blue-design/charts draw either SVG or a canvas. Both need to know
 * their real size on screen, and canvases must be sharp on high-density (Retina) screens.
 * Problem it solves: charts resize with the window, the side panels (SplitPane) and the phone
 * layout, so they cannot use fixed pixel sizes.
 * What it implements: useResizeObserver (tracks an element's content box), useDprCanvas (keeps a
 * canvas backing store equal to size times devicePixelRatio, and draws in CSS pixels), and
 * useCssColor (turns a var(--ap-...) token into a concrete colour string for canvas drawing).
 * Gotcha: useDprCanvas reruns its draw when the size changes or when the extra deps change;
 * the caller passes those deps, so keep them stable or the chart redraws on every render.
 */
import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { canvasBacking } from './scale';

export interface Size {
  width: number;
  height: number;
}

/** Track an element's content box with a ResizeObserver. */
export function useResizeObserver<T extends HTMLElement | SVGElement>(
  initial: Size = { width: 0, height: 0 },
): [RefObject<T | null>, Size] {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState<Size>(initial);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = (w: number, h: number) =>
      setSize((s) =>
        Math.round(s.width) === Math.round(w) && Math.round(s.height) === Math.round(h)
          ? s
          : { width: w, height: h },
      );
    const r = el.getBoundingClientRect();
    read(r.width, r.height);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const c = entries[0]?.contentRect;
      if (c) read(c.width, c.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size];
}

/** A canvas whose backing store follows size and devicePixelRatio; draw receives a CSS-pixel context. */
export function useDprCanvas(
  size: Size,
  draw: (ctx: CanvasRenderingContext2D, size: Size) => void,
  deps: unknown[],
) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: deps are supplied by the caller
  useEffect(() => {
    const c = ref.current;
    if (!c || size.width <= 0 || size.height <= 0) return;
    const b = canvasBacking(size.width, size.height, window.devicePixelRatio);
    c.width = b.width;
    c.height = b.height;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(b.ratio, 0, 0, b.ratio, 0, 0);
    ctx.clearRect(0, 0, size.width, size.height);
    draw(ctx, size);
  }, [size.width, size.height, ...deps]);
  return ref;
}

/** Resolve a CSS colour expression (var(), color-mix) to a concrete string for canvas use. */
export function useCssColor(): (expr: string) => string {
  return useCallback((expr: string) => {
    const m = /^var\((--[\w-]+)\)$/.exec(expr);
    if (!m?.[1]) return expr;
    return getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim() || '#888';
  }, []);
}
