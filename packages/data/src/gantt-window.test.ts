import { describe, expect, it } from 'vitest';
import { rowOffsets, visibleRows } from './gantt-window';

const offsets = rowOffsets(Array.from({ length: 500 }, () => 36));

describe('rowOffsets', () => {
  it('gives the top of each row and the total height last', () => {
    expect(rowOffsets([36, 44, 36])).toEqual([0, 36, 80, 116]);
  });
});

describe('visibleRows', () => {
  it('starts at row 0 for the top of the chart, with overscan below the viewport', () => {
    // A 630 px viewport shows rows 0 to 17; 8 more rows are drawn below it.
    expect(visibleRows(offsets, 0, 630, 8)).toEqual({ first: 0, end: 26 });
  });

  it('finds the first and last row for a scroll position in the middle', () => {
    // scrollTop 8640 is the top of row 240; 720 px shows rows 240 to 259, so 260 is the last touched.
    expect(visibleRows(offsets, 8640, 720, 0)).toEqual({ first: 240, end: 261 });
  });

  it('widens the window by the overscan on each side', () => {
    expect(visibleRows(offsets, 8640, 720, 8)).toEqual({ first: 232, end: 269 });
  });

  it('clamps at the end of the list', () => {
    expect(visibleRows(offsets, 99999, 630, 8)).toEqual({ first: 491, end: 500 });
  });

  it('clamps a negative top to the first row', () => {
    expect(visibleRows(offsets, -40, 100, 2)).toEqual({ first: 0, end: 5 });
  });

  it('returns an empty window for no rows', () => {
    expect(visibleRows([0], 0, 600, 8)).toEqual({ first: 0, end: 0 });
  });
});
