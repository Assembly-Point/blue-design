import { useEffect, useState } from 'react';

/** Smallest canvas, in px, so a short window still shows a usable graph. */
const MIN_CANVAS_PX = 420;
/** Share of the viewport height the graph canvas takes; the dock sits under it and the page scrolls. */
const CANVAS_VIEWPORT_SHARE = 0.6;

/** Canvas height for a viewport: 60 percent of its height, never below MIN_CANVAS_PX. */
export const canvasHeight = (viewportPx: number) =>
  Math.max(MIN_CANVAS_PX, Math.round(viewportPx * CANVAS_VIEWPORT_SHARE));

/** Canvas height that follows the window height, so the canvas keeps its share on every screen. */
export function useCanvasHeight() {
  const [h, setH] = useState(() => canvasHeight(window.innerHeight));
  useEffect(() => {
    const measure = () => setH(canvasHeight(window.innerHeight));
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  return h;
}
