/**
 * useLayer.ts: decides which open floating panel a key press or an outside press belongs to.
 *
 * Where it lives: packages/ui, used by Popover and Tooltip. Nothing here renders.
 *
 * Problem: panels are drawn in portals, so a popover opened from inside another popover is not inside
 * it in the page. Each panel on its own sees the press as "outside" and closes, and one Escape closes
 * them all.
 *
 * What it does: open panels sit in one list, newest last. Escape goes to the newest only. A press
 * counts as outside for a panel only when it is also outside every panel opened after it.
 */
import { type RefObject, useEffect, useRef } from 'react';

interface Layer {
  contains: (target: Node) => boolean;
}

const layers: Layer[] = [];

export interface LayerOptions {
  open: boolean;
  /** The trigger wrapper and the panel: a press in either one is inside. */
  parts: readonly RefObject<HTMLElement | null>[];
  onEscape: () => void;
  onOutside?: () => void;
}

export function useLayer(options: LayerOptions) {
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });

  const { open } = options;
  useEffect(() => {
    if (!open) return;
    const me: Layer = {
      contains: (t) => latest.current.parts.some((p) => p.current?.contains(t)),
    };
    layers.push(me);
    const onKey = (e: KeyboardEvent) => {
      // defaultPrevented: a newer panel took this same press a moment ago and has left the list since.
      if (e.key !== 'Escape' || e.defaultPrevented || layers.at(-1) !== me) return;
      // Stopped so an enclosing Dialog stays open.
      e.preventDefault();
      e.stopPropagation();
      latest.current.onEscape();
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (layers.slice(layers.indexOf(me)).some((l) => l.contains(target))) return;
      latest.current.onOutside?.();
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onDown, true);
    return () => {
      layers.splice(layers.indexOf(me), 1);
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onDown, true);
    };
  }, [open]);
}
