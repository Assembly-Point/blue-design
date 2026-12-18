import type { CSSProperties } from 'react';
import type { View } from './zoom';

/** World-space distance between grid dots, in px at zoom 1. */
export const GRID_STEP = 24;

/** Dot grid behind the canvas: it moves with the pan and grows with the zoom. */
export function gridStyle(view: View): CSSProperties {
  const step = GRID_STEP * view.k;
  return {
    backgroundImage: 'radial-gradient(var(--ap-border) 1px, transparent 1.2px)',
    backgroundSize: `${step}px ${step}px`,
    backgroundPosition: `${view.x}px ${view.y}px`,
  };
}
