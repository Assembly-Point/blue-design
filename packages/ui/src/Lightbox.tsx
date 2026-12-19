/**
 * Lightbox.tsx: an image opened full screen on top of the page, with zoom and pan.
 *
 * Where it lives: packages/ui, built on Dialog (popups over the page, focus trap, Escape to
 * close, focus back to the button that opened it). Zoom and pan maths are in zoom-model.ts.
 *
 * What it gives you: drag to move the picture at any zoom; the mouse wheel and a pinch zoom toward
 * the pointer or fingers; double click zooms in on the spot, and again to fit; buttons for zoom
 * in, zoom out and fit (each with an icon); the keys + - 0 and arrows. Arrow keys and zoom keys
 * stop at the lightbox, so the page underneath does not move.
 *
 * Worth knowing: the picture is fitted to the viewport first, so "actual size" means fitted,
 * not the pixel size of the file. It can be dragged anywhere while some of it stays in view. The labels come from the catalog (fr first).
 */
import { Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Button } from './Button';
import { useUiT } from './catalog';
import { Dialog } from './Dialog';
import {
  clampPan,
  doubleClickZoom,
  type LightboxView,
  panKeyDelta,
  pinchZoom,
  wheelZoom,
  ZOOM_RESET,
  zoomAtPoint,
  zoomIn,
  zoomKeyAction,
  zoomOut,
} from './zoom-model';

export interface LightboxProps {
  open: boolean;
  onClose: () => void;
  src: string;
  alt: string;
  /** Title shown in the popup header. */
  title: string;
}

const REST: LightboxView = { zoom: ZOOM_RESET, x: 0, y: 0 };

type Point = { x: number; y: number };

export function Lightbox({ open, onClose, src, alt, title }: LightboxProps) {
  const t = useUiT();
  const [view, setView] = useState<LightboxView>(REST);
  const [dragging, setDragging] = useState(false);
  // Gesture state lives in refs: pointer events arrive faster than React re-renders.
  const current = useRef<LightboxView>(REST);
  const viewport = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const pinch = useRef<{ view: LightboxView; distance: number; mid: Point } | null>(null);
  const drag = useRef<{ x: number; y: number; originX: number; originY: number } | null>(null);

  const commit = (next: LightboxView) => {
    current.current = next;
    setView(next);
  };

  /** Viewport and fitted-image sizes, to know how far the picture may be moved. */
  const sizes = () => ({
    w: viewport.current?.clientWidth ?? 0,
    h: viewport.current?.clientHeight ?? 0,
    iw: image.current?.offsetWidth ?? 0,
    ih: image.current?.offsetHeight ?? 0,
  });

  /** Sets the view with the pan kept inside its limits. */
  const place = (next: LightboxView) => {
    const { w, h, iw, ih } = sizes();
    commit({
      zoom: next.zoom,
      x: clampPan(next.x, next.zoom, w, iw || w),
      y: clampPan(next.y, next.zoom, h, ih || h),
    });
  };

  /** A point on screen as pixels from the centre of the viewport. */
  const fromCentre = (clientX: number, clientY: number): Point => {
    const box = viewport.current?.getBoundingClientRect();
    if (!box) return { x: 0, y: 0 };
    return { x: clientX - box.left - box.width / 2, y: clientY - box.top - box.height / 2 };
  };

  /** Zooms to a level around a point (the centre when none is given). */
  const zoomTo = (zoom: number, at: Point = { x: 0, y: 0 }) =>
    place(zoomAtPoint(current.current, zoom, at.x, at.y));

  const reset = () => commit(REST);

  // Each time the lightbox opens: back to the fitted view.
  useEffect(() => {
    if (!open) return;
    current.current = REST;
    setView(REST);
  }, [open]);

  // The wheel listener is native and not passive: React's onWheel cannot stop the page behind
  // from scrolling, and a trackpad pinch (ctrl + wheel) would zoom the whole browser.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the handler only reads refs
  useEffect(() => {
    const node = viewport.current;
    if (!open || !node) return;
    const onWheel = (event: globalThis.WheelEvent) => {
      event.preventDefault();
      const zoom = wheelZoom(current.current.zoom, event.deltaY, event.deltaMode, event.ctrlKey);
      const at = fromCentre(event.clientX, event.clientY);
      place(zoomAtPoint(current.current, zoom, at.x, at.y));
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, [open]);

  const midpoint = (): Point => {
    const [a, b] = [...pointers.current.values()];
    return a && b ? fromCentre((a.x + b.x) / 2, (a.y + b.y) / 2) : { x: 0, y: 0 };
  };

  const distance = () => {
    const [a, b] = [...pointers.current.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
    if (pointers.current.size === 2) {
      pinch.current = { view: current.current, distance: distance(), mid: midpoint() };
      drag.current = null;
    } else if (pointers.current.size === 1) {
      drag.current = {
        x: event.clientX,
        y: event.clientY,
        originX: current.current.x,
        originY: current.current.y,
      };
      setDragging(true);
    }
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinch.current && pointers.current.size >= 2) {
      // Zoom around where the fingers started, then follow them as they travel together.
      const start = pinch.current;
      const zoom = pinchZoom(start.view.zoom, start.distance, distance());
      const base = zoomAtPoint(start.view, zoom, start.mid.x, start.mid.y);
      const mid = midpoint();
      place({ zoom, x: base.x + mid.x - start.mid.x, y: base.y + mid.y - start.mid.y });
    } else if (drag.current) {
      place({
        zoom: current.current.zoom,
        x: drag.current.originX + event.clientX - drag.current.x,
        y: drag.current.originY + event.clientY - drag.current.y,
      });
    }
  };

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    // One finger left after a pinch: carry on dragging from where it is now.
    const [left] = [...pointers.current.values()];
    drag.current = left
      ? { x: left.x, y: left.y, originX: current.current.x, originY: current.current.y }
      : null;
    if (!left) setDragging(false);
  };

  const onDoubleClick = (event: MouseEvent<HTMLDivElement>) => {
    const next = doubleClickZoom(current.current.zoom);
    if (next === ZOOM_RESET) reset();
    else zoomTo(next, fromCentre(event.clientX, event.clientY));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const action = zoomKeyAction(event.key);
    const pan = panKeyDelta(event.key);
    if (!action && !pan) return;
    // Handled here, so neither the page below nor the browser (Ctrl +) reacts to the key.
    event.preventDefault();
    event.stopPropagation();
    if (action === 'in') zoomTo(zoomIn(current.current.zoom));
    else if (action === 'out') zoomTo(zoomOut(current.current.zoom));
    else if (action === 'reset') reset();
    else if (pan) {
      const { zoom, x, y } = current.current;
      place({ zoom, x: x + pan.dx, y: y + pan.dy });
    }
  };

  const percent = Math.round(view.zoom * 100);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      wide
      onKeyDown={onKeyDown}
      closeLabel={t('Ui.Lightbox.Close.Action')}
      footer={
        <Button variant="primary" icon={<X className="size-4" />} onClick={onClose}>
          {t('Ui.Lightbox.Close.Action')}
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            icon={<ZoomOut className="size-4" />}
            aria-label={t('Ui.Lightbox.ZoomOut.Action')}
            title={t('Ui.Lightbox.ZoomOut.Action')}
            onClick={() => zoomTo(zoomOut(current.current.zoom))}
          />
          <Button
            variant="secondary"
            icon={<Maximize2 className="size-4" />}
            aria-label={t('Ui.Lightbox.ZoomReset.Action')}
            title={t('Ui.Lightbox.ZoomReset.Action')}
            onClick={reset}
          />
          <Button
            variant="secondary"
            icon={<ZoomIn className="size-4" />}
            aria-label={t('Ui.Lightbox.ZoomIn.Action')}
            title={t('Ui.Lightbox.ZoomIn.Action')}
            onClick={() => zoomTo(zoomIn(current.current.zoom))}
          />
          <span aria-live="polite" className="ml-auto text-sm tabular-nums text-mute">
            {t('Ui.Lightbox.Level.Label', { percent })}
          </span>
        </div>
        <div
          ref={viewport}
          role="img"
          aria-label={t('Ui.Lightbox.Viewport.Label')}
          onDoubleClick={onDoubleClick}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          style={{ touchAction: 'none' }}
          className={`flex h-[min(62vh,48rem)] w-full select-none items-center justify-center overflow-hidden rounded-blue-design ${dragging ? 'cursor-grabbing bg-fg/5' : 'cursor-grab bg-bg'}`}
        >
          <img
            ref={image}
            src={src}
            alt={alt}
            draggable={false}
            className="pointer-events-none max-h-full max-w-full object-contain"
            style={{
              transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`,
            }}
          />
        </div>
      </div>
    </Dialog>
  );
}
