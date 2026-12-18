/**
 * imageViewerBoxes.ts: the demo detection boxes, one set per harvest photo, in percent of the image.
 *
 * Where it lives: apps/site/src/demo, used by ImageViewerDemo.tsx.
 * Gotcha: a box is drawn over the picture on screen, so it must sit on the object it names. Each
 * number was read from the SVG geometry of its photo (800 x 600 viewBox). Photos without a set
 * show no boxes. The layer counts in ImageViewerDemo are album-wide demo numbers.
 */

export interface DemoBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type DemoLayerId = 'berries' | 'bees' | 'spots';

export const PHOTO_BOXES: Record<string, Partial<Record<DemoLayerId, DemoBox[]>>> = {
  // Six berries (circles in berries.svg).
  berries: {
    berries: [
      { x: 0.21, y: 0.46, w: 0.16, h: 0.2 },
      { x: 0.31, y: 0.43, w: 0.11, h: 0.15 },
      { x: 0.4, y: 0.53, w: 0.18, h: 0.24 },
      { x: 0.52, y: 0.64, w: 0.13, h: 0.17 },
      { x: 0.12, y: 0.72, w: 0.13, h: 0.17 },
      { x: 0.34, y: 0.68, w: 0.14, h: 0.19 },
    ],
  },
  // The bee body and wings (group at translate(430 330) in bee.svg).
  bee: {
    bees: [{ x: 0.385, y: 0.4567, w: 0.2675, h: 0.2033 }],
  },
  // The six brown spots on the leaf (circles in leaf.svg), padded by 4 px.
  leaf: {
    spots: [
      { x: 0.385, y: 0.38, w: 0.055, h: 0.0733 },
      { x: 0.4875, y: 0.5, w: 0.075, h: 0.1 },
      { x: 0.6025, y: 0.42, w: 0.045, h: 0.06 },
      { x: 0.455, y: 0.64, w: 0.04, h: 0.0533 },
      { x: 0.5575, y: 0.66, w: 0.06, h: 0.08 },
      { x: 0.3575, y: 0.56, w: 0.035, h: 0.0467 },
    ],
  },
};
