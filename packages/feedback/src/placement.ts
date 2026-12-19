/**
 * placement.ts: where a popover opened from a button sits on screen.
 *
 * Why it exists: a popover that is positioned relative to its button inherits the button's
 * container. When the button sits in a side drawer on the left, a right-aligned popover runs off
 * the left edge of the window. So the popover is placed from the button's rectangle on the
 * screen itself and clamped to the viewport, the same way the lens panel and context menus are.
 */

export interface AnchorRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Viewport {
  width: number;
  height: number;
}

export interface Placement {
  left: number;
  width: number;
  /** Set when the popover opens downward from the anchor. */
  top?: number;
  /** Set when the popover opens upward from the anchor. */
  bottom?: number;
  maxHeight: number;
}

/**
 * Places a popover of `width` next to `anchor`. Its right edge follows the anchor's right edge
 * when that fits, and it is pushed inside the viewport otherwise. It opens upward when the anchor
 * is in the lower half of the screen, so it never runs past the bottom edge.
 */
export function placeBeside(
  anchor: AnchorRect,
  view: Viewport,
  width: number,
  margin = 8,
): Placement {
  const w = Math.max(0, Math.min(width, view.width - 2 * margin));
  const left = Math.max(margin, Math.min(anchor.right - w, view.width - w - margin));
  if (anchor.top > view.height / 2) {
    return {
      left,
      width: w,
      bottom: view.height - anchor.top + margin,
      maxHeight: Math.max(0, anchor.top - 2 * margin),
    };
  }
  return {
    left,
    width: w,
    top: anchor.bottom + margin,
    maxHeight: Math.max(0, view.height - anchor.bottom - 2 * margin),
  };
}
