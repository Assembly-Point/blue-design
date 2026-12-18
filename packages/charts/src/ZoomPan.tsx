/**
 * ZoomPan.tsx: a wrapper that adds zoom and pan gestures to any chart or graph.
 *
 * Context: the charts and the node editor of @blue-design/charts need the same gestures, so they share
 * this one wrapper instead of each handling wheel, pinch, drag and keys on its own.
 * What it implements: ZoomPan listens for Ctrl or Cmd plus the wheel and for pinch to zoom, drags
 * to pan, and keys (plus, minus, arrows, zero) when focused. It reports the change through the
 * onZoom, onPan and onReset callbacks and leaves the actual maths to the chart.
 * Gotcha: by default a plain wheel is left alone so the page keeps scrolling past the chart. The
 * node graph passes plainWheel, because a canvas is expected to zoom on the wheel like Miro does.
 * The optional onKey runs first and can claim a key by returning true.
 */
// biome-ignore-all lint/a11y: SVG marks carry explicit roles, labels and keyboard handlers
import { type KeyboardEvent, type ReactNode, useEffect, useRef } from 'react';
import { useT } from './catalog';
import { pinchDistance, wheelFactor, wheelZooms, zoomKey } from './zoom';

export interface ZoomPanHandlers {
  /** factor > 1 zooms in; anchor is the fraction (0..1) across the element. */
  onZoom: (factor: number, anchorX: number, anchorY: number) => void;
  /** Fractions of the element size; positive moves the content window right / down. */
  onPan: (dxFrac: number, dyFrac: number) => void;
  onReset: () => void;
}

/**
 * Gesture wrapper: Ctrl/Meta + wheel and pinch zoom, drag pans, keys + - arrows 0 work when
 * focused. A plain wheel is left alone so the page keeps scrolling.
 */
export function ZoomPan({
  children,
  label,
  className,
  zoomed,
  plainWheel,
  onKey,
  ...h
}: ZoomPanHandlers & {
  children: ReactNode;
  label: string;
  className?: string;
  zoomed?: boolean;
  /** A plain wheel zooms too (canvases like the node graph). Charts leave it off. */
  plainWheel?: boolean;
  /** Runs first; return true when the key was handled. */
  onKey?: (e: KeyboardEvent) => boolean;
}) {
  const t = useT();
  const el = useRef<HTMLDivElement>(null);
  const hRef = useRef(h);
  hRef.current = h;
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const last = useRef<{ x: number; y: number } | null>(null);
  const pinch = useRef(0);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const onWheel = (e: WheelEvent) => {
      if (!plainWheel && !wheelZooms(e)) return;
      e.preventDefault();
      const r = node.getBoundingClientRect();
      hRef.current.onZoom(
        wheelFactor(e.deltaY),
        (e.clientX - r.left) / (r.width || 1),
        (e.clientY - r.top) / (r.height || 1),
      );
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, [plainWheel]);

  const rect = () => el.current?.getBoundingClientRect() ?? new DOMRect(0, 0, 1, 1);
  const down = (e: React.PointerEvent) => {
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    last.current = { x: e.clientX, y: e.clientY };
    if (pts.current.size === 2) {
      const [a, b] = [...pts.current.values()];
      if (a && b) pinch.current = pinchDistance(a, b);
    }
  };
  const move = (e: React.PointerEvent) => {
    if (!pts.current.has(e.pointerId)) return;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = rect();
    if (pts.current.size >= 2) {
      const [a, b] = [...pts.current.values()];
      if (!a || !b) return;
      const d = pinchDistance(a, b);
      if (pinch.current > 0 && d > 0)
        h.onZoom(d / pinch.current, ((a.x + b.x) / 2 - r.left) / r.width, 0.5);
      pinch.current = d;
      return;
    }
    if (!zoomed || !last.current) return;
    h.onPan(-(e.clientX - last.current.x) / r.width, -(e.clientY - last.current.y) / r.height);
    last.current = { x: e.clientX, y: e.clientY };
  };
  const up = (e: React.PointerEvent) => {
    pts.current.delete(e.pointerId);
    pinch.current = 0;
    const rest = pts.current.size === 1 ? [...pts.current.values()][0] : undefined;
    last.current = rest ? { x: rest.x, y: rest.y } : null;
  };
  const key = (e: KeyboardEvent) => {
    if (onKey?.(e)) {
      e.preventDefault();
      return;
    }
    const a = zoomKey(e.key);
    if (!a) return;
    e.preventDefault();
    if (a.type === 'zoom') h.onZoom(a.factor, 0.5, 0.5);
    else if (a.type === 'pan') h.onPan(a.dx, a.dy);
    else h.onReset();
  };

  return (
    <div
      ref={el}
      role="group"
      aria-label={t('Charts.Zoom.Hint.Label', { label })}
      tabIndex={0}
      className={`apc-focus ${className ?? ''}`}
      style={{ touchAction: zoomed ? 'none' : 'pan-y', cursor: zoomed ? 'grab' : undefined }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
      onDoubleClick={() => h.onReset()}
    >
      {children}
    </div>
  );
}
