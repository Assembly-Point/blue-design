import { useEffect, useState } from 'react';

/** Smallest canvas, in px, so a short window still shows a usable graph. */
const MIN_CANVAS_PX = 420;
/** Share of the viewport height the graph canvas takes on phones and laptops alike. */
const CANVAS_VIEWPORT_SHARE = 0.6;

/** Canvas height for a viewport: 60 percent of its height, never below MIN_CANVAS_PX. */
export const canvasHeight = (viewportPx: number) =>
  Math.max(MIN_CANVAS_PX, Math.round(viewportPx * CANVAS_VIEWPORT_SHARE));

/** Canvas height that follows the window height, so the graph is tall on a phone too. */
export function useCanvasHeight() {
  const [h, setH] = useState(() => canvasHeight(window.innerHeight));
  useEffect(() => {
    const onResize = () => setH(canvasHeight(window.innerHeight));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return h;
}
