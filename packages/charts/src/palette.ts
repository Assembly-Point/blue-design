/**
 * palette.ts: the colours and marker shapes every chart uses for its series.
 *
 * Context: charts in @blue-design/charts must read well in light and dark mode, in every skin, and with
 * the yellow blue-light filter on. Hard-coded hex values would break all of that.
 * What it implements: seriesColor (a CSS variable per series slot, --ap-chart-1 to --ap-chart-8,
 * wrapping after eight), markerFor (a shape per index: circle, square, diamond, triangle), and
 * heatColor (a 0 to 1 mix of the first series colour into the panel surface, used by heatmaps).
 * Why: the palette is resolved through CSS variables from the tokens package, so a theme change
 * recolours every chart with no code change. The shapes are a second channel for colour-blind
 * users.
 */
/** Categorical series colour by fixed slot; resolved through CSS variables so light and dark both work. */
export const SLOTS = 8;
export function seriesColor(index: number): string {
  return `var(--ap-chart-${(index % SLOTS) + 1})`;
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
  return `color-mix(in srgb, var(--ap-chart-1) ${p}%, var(--ap-surface))`;
}
