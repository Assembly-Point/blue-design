import { type RefObject, useEffect, useState } from 'react';

/** Smallest canvas, in px, so a short window still shows a usable graph. */
const MIN_CANVAS_PX = 420;
/** Smallest desktop canvas, in px: it fills the viewport but never shrinks below this. */
const MIN_FILL_PX = 480;
/** Share of the viewport height the graph canvas takes on phones. */
const CANVAS_VIEWPORT_SHARE = 0.6;
/** Below this width the page is a phone layout and keeps the share-based height. */
const DESKTOP_MIN_PX = 768;
/** Space above the canvas inside the editor card: toolbar (one or two rows), hint line and gaps. */
const CHROME_ABOVE_CANVAS_PX = 120;
/** Space under the page for its bottom padding. */
const PAGE_BOTTOM_PX = 40;

/** Canvas height for a viewport: 60 percent of its height, never below MIN_CANVAS_PX. */
export const canvasHeight = (viewportPx: number) =>
  Math.max(MIN_CANVAS_PX, Math.round(viewportPx * CANVAS_VIEWPORT_SHARE));

/**
 * Desktop canvas height: the viewport minus what sits above the card (`topPx`), the toolbar
 * chrome, the dock under the canvas (`dockPx`) and the page bottom. Never below MIN_FILL_PX.
 */
export const fillCanvasHeight = (viewportPx: number, topPx: number, dockPx: number) =>
  Math.max(
    MIN_FILL_PX,
    Math.round(viewportPx - topPx - CHROME_ABOVE_CANVAS_PX - dockPx - PAGE_BOTTOM_PX),
  );

/**
 * Canvas height that follows the window. On desktop it fills the height left under the card's
 * top edge, above the dock; on a phone it stays a share of the window height.
 */
export function useCanvasHeight(cardRef: RefObject<HTMLElement | null>) {
  const [h, setH] = useState(() => canvasHeight(window.innerHeight));
  useEffect(() => {
    const measure = () => {
      const card = cardRef.current;
      if (window.innerWidth < DESKTOP_MIN_PX || !card) {
        setH(canvasHeight(window.innerHeight));
        return;
      }
      const top = card.getBoundingClientRect().top;
      const dock = card.lastElementChild?.getBoundingClientRect().height ?? 0;
      setH(fillCanvasHeight(window.innerHeight, top, dock));
    };
    measure();
    window.addEventListener('resize', measure);
    const observer = new ResizeObserver(measure);
    if (cardRef.current) observer.observe(cardRef.current);
    return () => {
      window.removeEventListener('resize', measure);
      observer.disconnect();
    };
  }, [cardRef]);
  return h;
}
