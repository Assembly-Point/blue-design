/**
 * gantt-window.ts: which rows of a long Gantt are on screen, with no React.
 *
 * Context: Gantt.tsx draws one row per task. With 500 tasks that is 500 bars in the DOM, and every
 * scroll step re-lays them out. Rows have a fixed height (ROW, or NARROW_ROW on phones), so their
 * tops are a plain prefix sum and the visible range is two binary searches.
 * What it implements: rowOffsets() turns row heights into tops (offsets[i] is the top of row i and
 * offsets[n] the total), and visibleRows() gives the half-open range [first, end) of rows that touch
 * the viewport, widened by an overscan on each side so fast scrolling does not show blank space.
 * Gotcha: the top is measured from the first row, not from the scroller. The sticky ruler sits in
 * front of the rows, so the caller subtracts its height from scrollTop.
 */

/** Tops of each row, plus the total height as the last entry. */
export function rowOffsets(heights: readonly number[]): number[] {
  const out = [0];
  for (const h of heights) out.push((out[out.length - 1] ?? 0) + h);
  return out;
}

/** Index of the row that contains y, clamped to the rows that exist. */
function rowAt(offsets: readonly number[], y: number, count: number): number {
  let lo = 0;
  let hi = offsets.length - 1;
  // Finds the last offset <= y.
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if ((offsets[mid] ?? 0) <= y) lo = mid;
    else hi = mid - 1;
  }
  return Math.min(Math.max(lo, 0), count - 1);
}

/**
 * Rows [first, end) that touch the band [top, top + height), plus `overscan` rows on each side.
 * A top above zero is clamped, so the window starts at row 0; a band past the end ends at the last row.
 */
export function visibleRows(
  offsets: readonly number[],
  top: number,
  height: number,
  overscan: number,
): { first: number; end: number } {
  const count = offsets.length - 1;
  if (count <= 0) return { first: 0, end: 0 };
  const from = rowAt(offsets, Math.max(0, top), count);
  const to = rowAt(offsets, Math.max(0, top) + Math.max(0, height), count);
  return {
    first: Math.max(0, from - overscan),
    end: Math.min(count, to + 1 + overscan),
  };
}
