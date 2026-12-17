/**
 * Width of the splash bar as a percentage. `undefined` means unknown progress: the bar keeps
 * its indeterminate slide. Known values are clamped to 0 to 100 and never NaN.
 */
export function splashBarPercent(progress?: number): number | null {
  if (progress === undefined) return null;
  if (!Number.isFinite(progress)) return 0;
  return Math.round(Math.max(0, Math.min(1, progress)) * 100);
}
