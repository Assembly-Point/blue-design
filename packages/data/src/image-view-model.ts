// Pure state for the image viewer (ImageViewer.tsx): zoom, rotation, slideshow index and the
// detection layer toggles. No DOM, so every rule is a unit test.
// Zoom is a factor on top of the fitted image: 1 is "fit", ZOOM_MIN..ZOOM_MAX bound it.

export const VIEW_ZOOM_MIN = 0.1;
export const VIEW_ZOOM_MAX = 8;
/** One press of the + or - button (or the + and - keys) multiplies or divides by this factor. */
export const VIEW_ZOOM_STEP = 1.25;

export type Rotation = 0 | 90 | 180 | 270;

export interface ImageViewState {
  /** Zoom factor over the fitted image. */
  zoom: number;
  rotation: Rotation;
}

export const FIT_STATE: ImageViewState = { zoom: 1, rotation: 0 };

/** Keeps a zoom factor inside VIEW_ZOOM_MIN..VIEW_ZOOM_MAX (1 for values that are not numbers). */
export function clampViewZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.min(VIEW_ZOOM_MAX, Math.max(VIEW_ZOOM_MIN, zoom));
}

export function zoomStep(zoom: number, direction: 'in' | 'out'): number {
  return clampViewZoom(direction === 'in' ? zoom * VIEW_ZOOM_STEP : zoom / VIEW_ZOOM_STEP);
}

/**
 * Zoom factor that shows the file at its real pixel size, given the natural width and the width
 * the image is fitted to on screen. Returns null until both sizes are known.
 */
export function actualSizeZoom(naturalWidth: number, fittedWidth: number): number | null {
  if (!(naturalWidth > 0) || !(fittedWidth > 0)) return null;
  return clampViewZoom(naturalWidth / fittedWidth);
}

/** Rotates clockwise by quarter turns (negative turns go anticlockwise), always in 0, 90, 180, 270. */
export function rotateBy(rotation: Rotation, quarterTurns: 1 | -1): Rotation {
  const turns = (rotation / 90 + quarterTurns + 4) % 4;
  return (turns * 90) as Rotation;
}

/** Index after step, wrapping at both ends. Returns 0 when there is nothing to show. */
export function wrapIndex(index: number, step: 1 | -1, total: number): number {
  if (!(total > 0)) return 0;
  return (((index + step) % total) + total) % total;
}

/** Text for the counter, "3 / 24" in a neutral form. Empty list gives "0 / 0". */
export function counterParts(index: number, total: number): { current: number; total: number } {
  if (!(total > 0)) return { current: 0, total: 0 };
  return { current: Math.min(total, Math.max(1, index + 1)), total };
}

/** Adds the layer id when it is off, removes it when it is on. Never mutates the input. */
export function toggleImageLayer(enabled: readonly string[], id: string): string[] {
  return enabled.includes(id) ? enabled.filter((x) => x !== id) : [...enabled, id];
}

/** A detection box in image coordinates: x, y, w, h are fractions (0..1) of the picture size. */
export interface LayerBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ImageLayer {
  id: string;
  label: string;
  count: number;
  /** Boxes drawn on the picture while the layer is on. */
  boxes?: readonly LayerBox[];
}

/** Keeps a box inside the picture (0..1 on each side) and drops boxes with no area. */
export function clampBox(box: LayerBox): LayerBox | null {
  const x = Math.min(1, Math.max(0, box.x));
  const y = Math.min(1, Math.max(0, box.y));
  const w = Math.min(1 - x, Math.max(0, box.w));
  const h = Math.min(1 - y, Math.max(0, box.h));
  return w > 0 && h > 0 ? { x, y, w, h } : null;
}

/** CSS percentages that place a box over the picture, whatever size the picture is drawn at. */
export function boxPercent(box: LayerBox): {
  left: string;
  top: string;
  width: string;
  height: string;
} {
  return {
    left: `${box.x * 100}%`,
    top: `${box.y * 100}%`,
    width: `${box.w * 100}%`,
    height: `${box.h * 100}%`,
  };
}

/** Boxes of the layers that are on, in layer order, clamped to the picture. */
export function visibleBoxes(
  layers: readonly ImageLayer[],
  enabled: readonly string[],
): LayerBox[] {
  return layers
    .filter((layer) => enabled.includes(layer.id))
    .flatMap((layer) => layer.boxes ?? [])
    .map(clampBox)
    .filter((box): box is LayerBox => box !== null);
}

/** Sum of the counts of the layers that are on: the number of detections the user sees. */
export function visibleCount(layers: readonly ImageLayer[], enabled: readonly string[]): number {
  return layers.reduce((sum, layer) => sum + (enabled.includes(layer.id) ? layer.count : 0), 0);
}
