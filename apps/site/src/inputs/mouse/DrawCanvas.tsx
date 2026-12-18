/**
 * DrawCanvas.tsx: the drawing area of the mouse page, three canvases and the pointer handling.
 *
 * Where it lives: apps/site/src/inputs/mouse. MouseInput renders it and drives it through the handle.
 * What it does: pressing the left button (or a finger, or a pen tip) starts a stroke and moving draws it.
 * Each raw point goes through the stroke builder (width, smoothing, interpolation) and the new samples
 * are painted at once. The layers: base holds the finished strokes, live holds the stroke in progress
 * (so its opacity applies to the whole stroke), overlay holds the cursor ring, the debug points and the
 * predicted tail. The history lives here, so undo, redo and a resize repaint from data.
 * Gotcha: the right button never draws, it opens the page menu. A pen with its eraser end switches to
 * the eraser by itself. Everything is in CSS pixels; each context is scaled by the pixel ratio.
 */
import {
  forwardRef,
  type PointerEvent as RPointerEvent,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import {
  commit,
  createStrokeBuilder,
  EMPTY_HISTORY,
  type History,
  redo,
  type StrokeBuilder,
  undo,
  visibleStrokes,
} from './builder';
import { clearAll, composite, paintOverlay, paintSamples, paintStroke } from './paint';
import { estimateMotion } from './predict';
import type { BrushSettings, Pt } from './settings';

export interface DrawHandle {
  undo(): void;
  redo(): void;
  clear(): void;
  /** The drawing on an opaque background, as a PNG. */
  toBlob(): Promise<Blob | null>;
}

export interface DrawState {
  canUndo: boolean;
  canRedo: boolean;
  strokes: number;
}

export interface LiveInfo {
  x: number | null;
  y: number | null;
  buttons: number;
  type: string | null;
  drawing: boolean;
  /** Pointer speed, px per second. */
  speed: number;
  /** Pointer events per second while drawing. */
  rate: number;
  /** Distance between the pointer and the end of the painted line, px. */
  lag: number;
  /** Points received and samples painted in the current or last stroke. */
  rawCount: number;
  sampleCount: number;
}

interface Props {
  settings: BrushSettings;
  label: string;
  onLive: (info: LiveInfo) => void;
  onState: (state: DrawState) => void;
}

const ctx2d = (c: HTMLCanvasElement | null) => c?.getContext('2d') ?? null;

export const DrawCanvas = forwardRef<DrawHandle, Props>(function DrawCanvas(
  { settings, label, onLive, onState },
  ref,
) {
  const box = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLCanvasElement>(null);
  const live = useRef<HTMLCanvasElement>(null);
  const over = useRef<HTMLCanvasElement>(null);
  const scratch = useRef<HTMLCanvasElement | null>(null);
  const history = useRef<History>(EMPTY_HISTORY);
  const ratio = useRef(1);
  const builder = useRef<StrokeBuilder | null>(null);
  const pointerId = useRef<number | null>(null);
  const painted = useRef(0);
  const hover = useRef<{ x: number; y: number } | null>(null);
  const native = useRef<Pt[]>([]);
  const info = useRef({ buttons: 0, type: null as string | null });
  const frame = useRef(0);
  const cfg = useRef(settings);
  cfg.current = settings;
  const callbacks = useRef({ onLive, onState });
  callbacks.current = { onLive, onState };

  const publish = useCallback(() => {
    const h = history.current;
    callbacks.current.onState({
      canUndo: h.done.length > 0,
      canRedo: h.undone.length > 0,
      strokes: visibleStrokes(h).length,
    });
  }, []);

  /** Repaints the finished strokes from the history (after undo, redo, clear or a resize). */
  const repaint = useCallback(() => {
    const ctx = ctx2d(base.current);
    if (!ctx) return;
    clearAll(ctx);
    scratch.current ??= document.createElement('canvas');
    for (const s of visibleStrokes(history.current))
      paintStroke(ctx, s, scratch.current, ratio.current);
  }, []);

  const render = useCallback(() => {
    frame.current = 0;
    const o = ctx2d(over.current);
    const el = box.current;
    if (!o || !el) return;
    const b = builder.current;
    const s = cfg.current;
    const raw = b?.raw ?? [];
    const end = b?.stroke.samples[b.stroke.samples.length - 1] ?? null;
    const style = getComputedStyle(el);
    paintOverlay(o, {
      hover: hover.current,
      size: b?.stroke.size ?? s.size,
      raw,
      control: b?.control ?? [],
      end,
      tail: b ? b.tail(native.current) : [],
      color: b?.stroke.color ?? style.color,
      fg: style.color,
      settings: s,
      eraser: (b?.stroke.tool ?? s.tool) === 'eraser',
    });
    const last = raw[raw.length - 1];
    const m = raw.length > 1 ? estimateMotion(raw, 60) : null;
    const span = raw.length > 2 ? (last as Pt).t - (raw[Math.max(0, raw.length - 30)] as Pt).t : 0;
    callbacks.current.onLive({
      x: hover.current?.x ?? null,
      y: hover.current?.y ?? null,
      buttons: info.current.buttons,
      type: info.current.type,
      drawing: !!b,
      speed: m ? Math.hypot(m.vx, m.vy) * 1000 : 0,
      rate: span > 0 ? (Math.min(raw.length, 30) - 1) / (span / 1000) : 0,
      lag: last && end ? Math.hypot(last.x - end.x, last.y - end.y) : 0,
      rawCount: raw.length,
      sampleCount: b?.stroke.samples.length ?? 0,
    });
  }, []);

  const schedule = useCallback(() => {
    if (!frame.current) frame.current = requestAnimationFrame(render);
  }, [render]);

  // Size the canvases to the box and keep them sharp on dense screens; repaint because resizing clears them.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      ratio.current = window.devicePixelRatio || 1;
      for (const c of [base.current, live.current, over.current]) {
        if (!c) continue;
        c.width = Math.max(1, Math.round(r.width * ratio.current));
        c.height = Math.max(1, Math.round(r.height * ratio.current));
        c.getContext('2d')?.setTransform(ratio.current, 0, 0, ratio.current, 0, 0);
      }
      repaint();
      schedule();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [repaint, schedule]);

  useEffect(() => publish(), [publish]);

  // The tool or an overlay changed: show it without waiting for the next pointer move.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the settings object is the trigger
  useEffect(() => schedule(), [settings, schedule]);

  const change = useCallback(
    (next: History) => {
      history.current = next;
      repaint();
      publish();
      schedule();
    },
    [repaint, publish, schedule],
  );

  useImperativeHandle(
    ref,
    () => ({
      undo: () => change(undo(history.current)),
      redo: () => change(redo(history.current)),
      clear: () => {
        if (visibleStrokes(history.current).length)
          change(commit(history.current, { kind: 'clear' }));
      },
      toBlob: () =>
        new Promise((resolve) => {
          const b = base.current;
          const el = box.current;
          if (!b || !el) return resolve(null);
          const out = document.createElement('canvas');
          out.width = b.width;
          out.height = b.height;
          const ctx = out.getContext('2d');
          if (!ctx) return resolve(null);
          ctx.fillStyle = getComputedStyle(el).backgroundColor;
          ctx.fillRect(0, 0, out.width, out.height);
          composite(ctx, b, 1);
          out.toBlob(resolve, 'image/png');
        }),
    }),
    [change],
  );

  const toPt = (e: PointerEvent): Pt => {
    const r = (box.current as HTMLDivElement).getBoundingClientRect();
    return {
      x: e.clientX - r.left,
      y: e.clientY - r.top,
      t: e.timeStamp,
      p: e.pressure > 0 ? e.pressure : 0.5,
    };
  };

  /** Feeds points to the builder and paints what they made available. */
  const paintNew = (b: StrokeBuilder) => {
    const ctx = ctx2d(b.stroke.tool === 'eraser' ? base.current : live.current);
    if (ctx) paintSamples(ctx, b.stroke, painted.current);
    painted.current = b.stroke.samples.length;
  };

  const finish = () => {
    const b = builder.current;
    if (!b) return;
    b.end();
    paintNew(b);
    const baseCtx = ctx2d(base.current);
    if (b.stroke.tool === 'pen' && baseCtx && live.current) {
      composite(baseCtx, live.current, b.stroke.opacity);
      clearAll(ctx2d(live.current) as CanvasRenderingContext2D);
    }
    history.current = commit(history.current, { kind: 'stroke', stroke: b.stroke });
    builder.current = null;
    pointerId.current = null;
    native.current = [];
    publish();
    schedule();
  };

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    const eraserEnd = e.pointerType === 'pen' && (e.buttons & 32) === 32;
    info.current = { buttons: e.buttons, type: e.pointerType };
    if (e.button !== 0 && !eraserEnd) {
      schedule();
      return;
    } // the right button opens the menu, the middle one does nothing
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus({ preventScroll: true });
    const s = eraserEnd ? { ...cfg.current, tool: 'eraser' as const } : cfg.current;
    const color = s.color === 'auto' ? getComputedStyle(e.currentTarget).color : s.color;
    builder.current = createStrokeBuilder(s, color);
    pointerId.current = e.pointerId;
    painted.current = 0;
    info.current = { buttons: e.buttons, type: e.pointerType };
    builder.current.add(toPt(e.nativeEvent));
    paintNew(builder.current);
    schedule();
  };

  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    hover.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    info.current = { buttons: e.buttons, type: e.pointerType };
    const b = builder.current;
    if (b && e.pointerId === pointerId.current) {
      const s = cfg.current;
      const events = s.coalesced ? e.nativeEvent.getCoalescedEvents?.() : undefined;
      const list = events?.length ? events : [e.nativeEvent];
      for (const ev of list) b.add(toPt(ev));
      native.current =
        s.predict === 'native' ? (e.nativeEvent.getPredictedEvents?.() ?? []).map(toPt) : [];
      paintNew(b);
    }
    schedule();
  };

  return (
    <div
      ref={box}
      role="application"
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a drawing surface must take focus for its shortcuts
      tabIndex={0}
      data-testid="pointer-area"
      className="relative h-80 w-full cursor-crosshair touch-none select-none overflow-hidden rounded-blue-design bg-panel text-fg outline-none focus-visible:ring-2 focus-visible:ring-accent-solid sm:h-96"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={(e) => {
        info.current = { buttons: e.buttons, type: e.pointerType };
        finish();
      }}
      onPointerCancel={finish}
      onPointerLeave={(e) => {
        hover.current = null;
        if (!builder.current) info.current = { buttons: e.buttons, type: info.current.type };
        schedule();
      }}
    >
      {/* Layers are decoration for the pointer area; they take no events. */}
      <canvas ref={base} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
      <canvas
        ref={live}
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full"
        style={{ opacity: settings.tool === 'eraser' ? 1 : settings.opacity }}
      />
      <canvas ref={over} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
    </div>
  );
});
