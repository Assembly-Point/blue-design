import { type RefObject, useCallback, useEffect, useState } from 'react';

/** Dock body never shorter than this, in px, so its tabs and rows stay readable. */
export const MIN_DOCK_PX = 160;
/** Dock tab strip and divider, in px: the dock pane is this much taller than its body. */
export const DOCK_CHROME_PX = 56;
/** Top and bottom border of the graph frame, in px (1 px each). */
const FRAME_BORDER_PX = 2;
/** Canvas share of the space above the footer, before the user drags the divider. */
const CANVAS_SHARE = 0.6;
/** Below this viewport height, the dock starts collapsed and opens as a sheet over the canvas. */
export const SHEET_BELOW_PX = 800;
/** Collapsed dock: the tab strip alone, one 44 px tap row. */
export const STRIP_PX = 44;

/** True when the viewport is too short for a docked body beside a useful canvas. */
export function dockStartsCollapsed(viewportPx: number): boolean {
  return viewportPx < SHEET_BELOW_PX;
}

/** Follows the window height: true while the viewport is below SHEET_BELOW_PX. */
export function useShortViewport(): boolean {
  const [short, setShort] = useState(() => dockStartsCollapsed(window.innerHeight));
  useEffect(() => {
    const onResize = () => setShort(dockStartsCollapsed(window.innerHeight));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return short;
}

export interface GraphSplit {
  /** Space above the footer that the graph gets, in px. */
  total: number;
  canvas: number;
  dock: number;
}

/** Canvas and dock panes for the space above the footer: canvas 60 percent, dock body at least MIN_DOCK_PX. */
export function graphSplit(availablePx: number): GraphSplit {
  const total = Math.max(availablePx, 2 * MIN_DOCK_PX);
  const dock = Math.max(MIN_DOCK_PX + DOCK_CHROME_PX, Math.round(total * (1 - CANVAS_SHARE)));
  return { total, canvas: total - dock, dock };
}

/**
 * Space the graph can use: from its top down to the bottom of the page's main area, which ends above
 * the footer (the footer sits in the column after main). Independent of how far the page is scrolled.
 */
function measureAvailable(el: HTMLElement): number {
  const main = el.closest('main');
  if (!main) return window.innerHeight;
  const top = el.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop;
  // The frame's own top and bottom border sit outside the split, so they come off the room too.
  return main.clientHeight - top - FRAME_BORDER_PX;
}

/** Graph split that follows the room above the footer, on window resize and when the page re-lays out. */
export function useGraphSplit(ref: RefObject<HTMLElement | null>): GraphSplit {
  const [split, setSplit] = useState(() => graphSplit(window.innerHeight - 320));
  const measure = useCallback(() => {
    if (ref.current) setSplit(graphSplit(measureAvailable(ref.current)));
  }, [ref]);
  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    const main = ref.current?.closest('main') ?? null;
    const observer = main ? new ResizeObserver(measure) : null;
    if (main && observer) observer.observe(main);
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [measure, ref]);
  return split;
}
