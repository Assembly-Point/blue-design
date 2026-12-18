/**
 * Lightbox.tsx: an image opened full screen on top of the page, with zoom and pan.
 *
 * Where it lives: packages/ui, built on Dialog (popups over the page, focus trap, Escape to
 * close, focus back to the button that opened it). Zoom and pan maths are in zoom-model.ts.
 *
 * What it gives you: mouse wheel and double click, pinch and drag on touch screens, buttons
 * for zoom in, zoom out and actual size (each with an icon), and the keys + - 0 and arrows.
 * Arrow keys and zoom keys stop at the lightbox, so the page underneath does not move.
 *
 * Worth knowing: the picture is fitted to the viewport first, so "actual size" means fitted,
 * not the pixel size of the file. The labels come from the catalog (fr first).
 */
import { Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
  type WheelEvent,
} from 'react';
import { Button } from './Button';
import { useUiT } from './catalog';
import { Dialog } from './Dialog';
import {
  clampPan,
  clampZoom,
  panKeyDelta,
  pinchZoom,
  wheelZoom,
  ZOOM_RESET,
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

interface View {
  zoom: number;
  x: number;
  y: number;
}

const REST: View = { zoom: ZOOM_RESET, x: 0, y: 0 };

export function Lightbox({ open, onClose, src, alt, title }: LightboxProps) {
  const t = useUiT();
  const [view, setView] = useState<View>(REST);
  // Gesture state lives in refs: pointer events arrive faster than React re-renders.
  const current = useRef<View>(REST);
  const viewport = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ zoom: number; distance: number } | null>(null);
  const drag = useRef<{ x: number; y: number; originX: number; originY: number } | null>(null);

  const commit = (next: View) => {
    current.current = next;
    setView(next);
  };

  /** Applies a zoom and re-clamps the pan for the new zoom. */
  const zoomTo = (zoom: number) => {
    const size = viewport.current?.clientWidth ?? 0;
    const height = viewport.current?.clientHeight ?? 0;
    const z = clampZoom(zoom);
    commit({
      zoom: z,
      x: clampPan(current.current.x, z, size),
      y: clampPan(current.current.y, z, height),
    });
  };

  const reset = () => commit(REST);

  // Each time the lightbox opens: back to the fitted view.
  useEffect(() => {
    if (!open) return;
    current.current = REST;
    setView(REST);
  }, [open]);

  const distance = () => {
    const [a, b] = [...pointers.current.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };

  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    zoomTo(wheelZoom(current.current.zoom, event.deltaY));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
    if (pointers.current.size === 2) {
      pinch.current = { zoom: current.current.zoom, distance: distance() };
      drag.current = null;
    } else if (pointers.current.size === 1) {
      drag.current = {
        x: event.clientX,
        y: event.clientY,
        originX: current.current.x,
        originY: current.current.y,
      };
    }
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinch.current && pointers.current.size >= 2) {
      zoomTo(pinchZoom(pinch.current.zoom, pinch.current.distance, distance()));
    } else if (drag.current && current.current.zoom > 1) {
      const size = viewport.current?.clientWidth ?? 0;
      const height = viewport.current?.clientHeight ?? 0;
      const { zoom } = current.current;
      commit({
        zoom,
        x: clampPan(drag.current.originX + event.clientX - drag.current.x, zoom, size),
        y: clampPan(drag.current.originY + event.clientY - drag.current.y, zoom, height),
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
      const size = viewport.current?.clientWidth ?? 0;
      const height = viewport.current?.clientHeight ?? 0;
      commit({
        zoom,
        x: clampPan(x + pan.dx, zoom, size),
        y: clampPan(y + pan.dy, zoom, height),
      });
    }
  };

  const percent = Math.round(view.zoom * 100);
  const grabbing = view.zoom > 1;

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
          onWheel={onWheel}
          onDoubleClick={reset}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          style={{ touchAction: 'none' }}
          className={`flex h-[min(55vh,40rem)] w-full select-none items-center justify-center overflow-hidden rounded-blue-design bg-bg ${grabbing ? 'cursor-grab' : ''}`}
        >
          <img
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
