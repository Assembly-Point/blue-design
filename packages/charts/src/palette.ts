/** Categorical series colour by fixed slot; resolved through CSS variables so light and dark both work. */
export const SLOTS = 8;
export function seriesColor(index: number): string {
  return `var(--apds-chart-${(index % SLOTS) + 1})`;
}
/** Marker shapes give a second, non-colour channel for the first four series. */
export const MARKERS = ['circle', 'square', 'diamond', 'triangle'] as const;
export type Marker = (typeof MARKERS)[number];
export function markerFor(index: number): Marker {
  return MARKERS[index % MARKERS.length] ?? 'circle';
}
/** Heat colour: 0..1 mix of series 1 into the panel. */
export function heatColor(t: number): string {
  const p = Math.round(Math.max(0, Math.min(1, t)) * 100);
  return `color-mix(in srgb, var(--apds-chart-1) ${p}%, var(--apds-panel))`;
}
