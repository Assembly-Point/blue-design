/**
 * paint.ts: draws strokes, and the helper overlays, on canvas 2D contexts.
 *
 * Where it lives: apps/site/src/inputs/mouse. DrawCanvas calls these; nothing here holds state.
 * What it does: paintSamples draws the new part of a stroke as round-capped segments whose width
 * follows each sample. paintStroke draws a whole stroke, using a scratch canvas when the stroke is
 * translucent so overlapping segments do not darken (the whole stroke gets one opacity). paintOverlay
 * draws the cursor ring, the raw and smoothed points, and the predicted tail.
 * Gotcha: contexts are scaled by the device pixel ratio, so every coordinate here is in CSS pixels.
 */
import { type Stroke, widthOf } from './builder';
import type { BrushSettings, Pt } from './settings';

/** Draws samples[from..] of a stroke. from 0 also draws the start dot. */
export function paintSamples(ctx: CanvasRenderingContext2D, stroke: Stroke, from: number): void {
  const s = stroke.samples;
  if (!s.length) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke.color;
  ctx.fillStyle = stroke.color;
  ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
  const first = s[0] as Pt;
  if (from === 0) {
    ctx.beginPath();
    ctx.arc(first.x, first.y, widthOf(stroke, first.p) / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = Math.max(1, from); i < s.length; i++) {
    const a = s[i - 1] as Pt;
    const b = s[i] as Pt;
    ctx.lineWidth = widthOf(stroke, (a.p + b.p) / 2);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws a whole stroke onto base. Translucent pen strokes go through the scratch canvas first. */
export function paintStroke(
  base: CanvasRenderingContext2D,
  stroke: Stroke,
  scratch: HTMLCanvasElement,
  ratio: number,
): void {
  if (stroke.tool === 'eraser' || stroke.opacity >= 1) {
    paintSamples(base, stroke, 0);
    return;
  }
  const ctx = scratch.getContext('2d');
  if (!ctx) return;
  scratch.width = base.canvas.width;
  scratch.height = base.canvas.height;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  paintSamples(ctx, stroke, 0);
  composite(base, scratch, stroke.opacity);
}

/** Copies a canvas, pixel for pixel, onto base with one opacity. */
export function composite(base: CanvasRenderingContext2D, from: HTMLCanvasElement, alpha: number) {
  base.save();
  base.setTransform(1, 0, 0, 1, 0, 0);
  base.globalAlpha = alpha;
  base.drawImage(from, 0, 0);
  base.restore();
}

export function clearAll(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}

export interface OverlayState {
  hover: { x: number; y: number } | null;
  size: number;
  raw: Pt[];
  control: Pt[];
  /** The last painted sample, where the predicted tail starts. */
  end: Pt | null;
  tail: Pt[];
  color: string;
  fg: string;
  settings: BrushSettings;
  eraser: boolean;
}

const RAW_COLOR = '#ff6b6b';
const CONTROL_COLOR = '#4dabf7';
const PREDICT_COLOR = '#ffd43b';
const TRAIL = 240;

function dots(ctx: CanvasRenderingContext2D, pts: Pt[], r: number, color: string) {
  ctx.fillStyle = color;
  for (const p of pts.slice(-TRAIL)) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Redraws the overlay layer: it is cleared first, so call it once per frame. */
export function paintOverlay(ctx: CanvasRenderingContext2D, o: OverlayState): void {
  clearAll(ctx);
  ctx.save();
  if (o.settings.showRaw) dots(ctx, o.raw, 2, RAW_COLOR);
  if (o.settings.showControl) dots(ctx, o.control, 2.5, CONTROL_COLOR);
  if (o.end && o.tail.length) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(o.end.x, o.end.y);
    for (const p of o.tail) ctx.lineTo(p.x, p.y);
    if (o.settings.showPrediction) {
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = PREDICT_COLOR;
      ctx.stroke();
      const last = o.tail[o.tail.length - 1] as Pt;
      ctx.setLineDash([]);
      ctx.fillStyle = PREDICT_COLOR;
      ctx.beginPath();
      ctx.arc(last.x, last.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (!o.eraser) {
      ctx.globalAlpha = 0.55 * o.settings.opacity;
      ctx.lineWidth = widthOf({ size: o.size, widthMin: o.settings.widthMin }, o.end.p);
      ctx.strokeStyle = o.color;
      ctx.stroke();
    }
  }
  if (o.hover) {
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = o.fg;
    ctx.beginPath();
    ctx.arc(o.hover.x, o.hover.y, Math.max(2, o.size / 2), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
