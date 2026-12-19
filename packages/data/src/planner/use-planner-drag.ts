/**
 * use-planner-drag.ts: pointer drag for the blocks of DayPlanner (move, and resize from the bottom edge).
 *
 * Context: DayPlanner.tsx owns the drawing; this hook owns the gesture so the component stays small.
 * Problem: the time axis is elastic and changes as blocks move; a drag computed against a moving axis jitters.
 * What it does: freezes the scale at pointer down, turns pointer travel into minutes through that frozen scale,
 * snaps to the 5 minute grid (moveBlock, resizeBlock) and holds a live preview. A press that never moved
 * 4 pixels is a click and calls onOpen. Mouse, pen and touch share the same pointer events.
 * Gotcha: the block element needs touch-action: none, or a touch drag scrolls the page instead.
 */
import { type PointerEvent, useCallback, useRef, useState } from 'react';
import { type ElasticScale, moveBlock, resizeBlock } from './planner-model';

export type DragMode = 'move' | 'resize';

export interface DragPreview {
  id: string;
  start: number;
  end: number;
  mode: DragMode;
}

interface Session {
  id: string;
  mode: DragMode;
  startY: number;
  orig: { start: number; end: number };
  scale: ElasticScale;
  moved: boolean;
  last: { start: number; end: number };
}

const CLICK_SLOP = 4;

export function usePlannerDrag(opts: {
  scale: ElasticScale;
  onChange: (id: string, start: number, end: number) => void;
  onOpen: (id: string) => void;
}) {
  const { onChange, onOpen } = opts;
  const scaleRef = useRef(opts.scale);
  scaleRef.current = opts.scale;
  const session = useRef<Session | null>(null);
  const [preview, setPreview] = useState<DragPreview | null>(null);
  const [frozen, setFrozen] = useState<ElasticScale | null>(null);

  const begin = useCallback(
    (
      e: PointerEvent<HTMLElement>,
      id: string,
      mode: DragMode,
      orig: { start: number; end: number },
    ) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      const scale = scaleRef.current;
      session.current = { id, mode, startY: e.clientY, orig, scale, moved: false, last: orig };
      setFrozen(scale);
    },
    [],
  );

  const move = useCallback((e: PointerEvent<HTMLElement>) => {
    const s = session.current;
    if (!s) return;
    const dy = e.clientY - s.startY;
    if (!s.moved && Math.abs(dy) < CLICK_SLOP) return;
    s.moved = true;
    const bounds = { from: s.scale.from, to: s.scale.to };
    let next: { start: number; end: number };
    if (s.mode === 'move') {
      const minute = s.scale.minOf(s.scale.yOf(s.orig.start) + dy);
      next = moveBlock(s.orig, minute - s.orig.start, bounds);
    } else {
      next = resizeBlock(s.orig, s.scale.minOf(s.scale.yOf(s.orig.end) + dy), bounds);
    }
    s.last = next;
    setPreview({ id: s.id, mode: s.mode, ...next });
  }, []);

  const end = useCallback(
    (e: PointerEvent<HTMLElement>, cancelled = false) => {
      const s = session.current;
      session.current = null;
      setPreview(null);
      setFrozen(null);
      if (!s) return;
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      if (cancelled) return;
      if (!s.moved) {
        if (s.mode === 'move') onOpen(s.id);
        return;
      }
      if (s.last.start !== s.orig.start || s.last.end !== s.orig.end)
        onChange(s.id, s.last.start, s.last.end);
    },
    [onChange, onOpen],
  );

  return {
    preview,
    /** The scale to draw with: frozen while a drag is on. */
    frozen,
    begin,
    move,
    end,
    cancel: (e: PointerEvent<HTMLElement>) => end(e, true),
  };
}
