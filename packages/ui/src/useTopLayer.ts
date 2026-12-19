/**
 * useTopLayer.ts: lifts an open floating panel into the browser's top layer.
 *
 * Where it lives: packages/ui, used by Popover, Tooltip and Combobox. Nothing here renders.
 *
 * Problem: the panels are position: fixed and placed from screen coordinates. A parent with a
 * backdrop-filter (every surface of the glass skin, Dialog included) makes "fixed" mean "relative
 * to that parent", so the panel landed far from its field, and a scrolling parent cut it off.
 *
 * What it does: while open, shows the element with the Popover API in manual mode. The top layer is
 * always placed from the window and never clipped. Browsers without that API keep the old behaviour.
 *
 * Worth knowing: call it before the layout effect that measures the panel, because the element has
 * to be on screen to have a size. Closing and focus stay with useLayer, not with the browser.
 */
import { type RefObject, useLayoutEffect } from 'react';

export function useTopLayer(ref: RefObject<HTMLElement | null>, open: boolean) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!open || !el || typeof el.showPopover !== 'function') return;
    el.setAttribute('popover', 'manual');
    el.showPopover();
    // Removing the attribute also takes the element out of the top layer.
    return () => el.removeAttribute('popover');
  }, [ref, open]);
}
