import { describe, expect, it } from 'vitest';
import {
  EMPTY_SELECTION,
  keyboardMove,
  nextFocus,
  pointerSelect,
  pruneSelection,
  rangeIds,
  selectEverything,
  toggleFocused,
} from './grid-selection';

const ids = ['a', 'b', 'c', 'd', 'e', 'f'];

describe('rangeIds', () => {
  it('returns the inclusive slice in display order, either direction', () => {
    expect(rangeIds(ids, 'b', 'd')).toEqual(['b', 'c', 'd']);
    expect(rangeIds(ids, 'd', 'b')).toEqual(['b', 'c', 'd']);
  });

  it('returns nothing when an id is not in the list', () => {
    expect(rangeIds(ids, 'b', 'zz')).toEqual([]);
  });
});

describe('pointerSelect', () => {
  it('a plain click selects only that row and sets the anchor', () => {
    const s = pointerSelect(EMPTY_SELECTION, ids, 'c', {});
    expect(s).toEqual({ selected: ['c'], anchor: 'c', focus: 'c' });
  });

  it('ctrl click adds and removes a row, keeping display order', () => {
    let s = pointerSelect(EMPTY_SELECTION, ids, 'e', {});
    s = pointerSelect(s, ids, 'a', { toggle: true });
    expect(s.selected).toEqual(['a', 'e']);
    s = pointerSelect(s, ids, 'e', { toggle: true });
    expect(s.selected).toEqual(['a']);
  });

  it('shift click selects the range from the anchor and keeps the anchor', () => {
    const start = pointerSelect(EMPTY_SELECTION, ids, 'b', {});
    const s = pointerSelect(start, ids, 'e', { shift: true });
    expect(s.selected).toEqual(['b', 'c', 'd', 'e']);
    expect(s.anchor).toBe('b');
    expect(s.focus).toBe('e');
  });

  it('ignores ids that are not in the list', () => {
    const s = pointerSelect(EMPTY_SELECTION, ids, 'zz', {});
    expect(s).toBe(EMPTY_SELECTION);
  });
});

describe('nextFocus', () => {
  it('moves by one cell left and right, clamped at the ends', () => {
    expect(nextFocus(ids, 'b', 'ArrowRight', 3)).toBe('c');
    expect(nextFocus(ids, 'a', 'ArrowLeft', 3)).toBe('a');
    expect(nextFocus(ids, 'f', 'ArrowRight', 3)).toBe('f');
  });

  it('moves by one row up and down using the column count', () => {
    expect(nextFocus(ids, 'a', 'ArrowDown', 3)).toBe('d');
    expect(nextFocus(ids, 'e', 'ArrowDown', 3)).toBe('f');
    expect(nextFocus(ids, 'e', 'ArrowUp', 3)).toBe('b');
  });

  it('jumps to the first and last row with Home and End', () => {
    expect(nextFocus(ids, 'c', 'Home', 3)).toBe('a');
    expect(nextFocus(ids, 'c', 'End', 3)).toBe('f');
  });

  it('starts at the first row when nothing has focus', () => {
    expect(nextFocus(ids, null, 'ArrowDown', 3)).toBe('a');
    expect(nextFocus([], null, 'ArrowDown', 3)).toBeNull();
  });
});

describe('keyboardMove', () => {
  it('a plain arrow moves focus but keeps the selection', () => {
    const s0 = { selected: ['a'], anchor: 'a', focus: 'a' };
    const s = keyboardMove(s0, ids, 'ArrowRight', 3, false);
    expect(s.focus).toBe('b');
    expect(s.selected).toEqual(['a']);
  });

  it('shift arrow extends the range from the anchor', () => {
    const s0 = { selected: ['b'], anchor: 'b', focus: 'b' };
    const s = keyboardMove(s0, ids, 'ArrowDown', 2, true);
    expect(s.focus).toBe('d');
    expect(s.selected).toEqual(['b', 'c', 'd']);
    expect(s.anchor).toBe('b');
  });
});

describe('toggleFocused and selectEverything', () => {
  it('toggles the focused row', () => {
    const s = toggleFocused({ selected: [], anchor: 'c', focus: 'c' }, ids);
    expect(s.selected).toEqual(['c']);
    expect(toggleFocused(s, ids).selected).toEqual([]);
  });

  it('selects every row in display order', () => {
    expect(selectEverything(ids).selected).toEqual(ids);
    expect(selectEverything([]).selected).toEqual([]);
  });
});

describe('pruneSelection', () => {
  it('drops selected ids that a filter removed from the list', () => {
    const s = pruneSelection({ selected: ['a', 'x'], anchor: 'x', focus: 'a' }, ids);
    expect(s).toEqual({ selected: ['a'], anchor: null, focus: 'a' });
  });
});
