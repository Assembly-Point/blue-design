/**
 * measure.ts: reading where blocks are on the canvas, in page pixels.
 *
 * Where it lives: apps/builder/src. Used by Canvas, its overlays and the store (new block placement).
 * Problem: the page is drawn scaled by the zoom, and a block wrapper may be display:contents, so
 * plain getBoundingClientRect numbers are neither page pixels nor always the visible box.
 * What it does: boxEl finds the visible box of a wrapper, relRect gives a rect relative to the
 * frame divided by the zoom, topLevel lists the top-level wrappers, bottomOfNode feeds nextFreeSpot.
 * Gotcha: the frame must never scroll (it is overflow:clip), or relRect drifts from what is drawn.
 */
import type { BNode } from './model';
import type { Rect } from './snap';

/** The visible box of a node wrapper (display:contents wrappers have none of their own). */
export function boxEl(w: Element): Element {
  return getComputedStyle(w).display === 'contents' ? (w.firstElementChild ?? w) : w;
}

/** The rect of el inside the frame, in page pixels (screen pixels divided by the zoom). */
export function relRect(el: Element, frame: Element, zoom: number): Rect {
  const r = el.getBoundingClientRect();
  const f = frame.getBoundingClientRect();
  return {
    x: (r.left - f.left) / zoom,
    y: (r.top - f.top) / zoom,
    w: r.width / zoom,
    h: r.height / zoom,
  };
}

/** The wrappers of the top-level blocks of a frame, wherever their layer put them. */
export function topLevel(frame: Element): HTMLElement[] {
  return [...frame.querySelectorAll<HTMLElement>('[data-node-id]')].filter(
    (w) => !w.parentElement?.closest('[data-node-id]'),
  );
}

/** Bottom edge of a drawn top-level block, in page pixels, or undefined when it is not drawn. */
export function bottomOfNode(n: BNode, zoom: number): number | undefined {
  if (typeof document === 'undefined') return undefined;
  const frame = document.querySelector('.ab-frame');
  const w = frame?.querySelector(`[data-node-id="${n.id}"]`);
  if (!frame || !w) return undefined;
  const r = relRect(boxEl(w), frame, zoom);
  return r.y + r.h;
}
