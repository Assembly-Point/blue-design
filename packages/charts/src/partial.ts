/**
 * partial.ts: where a series stops being final.
 *
 * Context: dashboards often show the period that is still running (this month, today). Its value
 * is low only because the period is not over, so charts draw it as in progress: dotted line,
 * hollow markers, a striped band. The app says where the open period starts, because only the app
 * knows what "now" means for its x values.
 * Gotcha: an index outside the data, or not an integer, means "everything is final" (-1).
 */

/** The first open index, or -1 when every point is final. */
export function partialIndex(count: number, partialFrom: number | undefined): number {
  if (partialFrom === undefined || !Number.isInteger(partialFrom)) return -1;
  return partialFrom >= 0 && partialFrom < count ? partialFrom : -1;
}

/**
 * Splits ordered points into the final run and the open run. The open run starts at the last final
 * point, so the dotted segment joins the solid line instead of leaving a gap.
 */
export function splitPartial<T>(points: T[], indexOf: (p: T) => number, from: number) {
  if (from < 0) return { done: points, open: [] as T[] };
  const done = points.filter((p) => indexOf(p) < from);
  const rest = points.filter((p) => indexOf(p) >= from);
  const bridge = done.length && rest.length ? [done[done.length - 1] as T] : [];
  return { done, open: rest.length ? [...bridge, ...rest] : [] };
}
