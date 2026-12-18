import { describe, expect, it } from 'vitest';
import { commit, history, restoreTo, undo } from './graphModel';

describe('restoreTo', () => {
  it('returns the snapshot at the index and keeps the later steps for redo', () => {
    let h = history('a');
    h = commit(h, 'b');
    h = commit(h, 'c');
    const back = restoreTo(h, 0);
    expect(back.present).toBe('a');
    expect(back.past).toEqual([]);
    expect(back.future).toEqual(['b', 'c']);
  });

  it('matches what repeated undo reaches', () => {
    let h = history('a');
    h = commit(h, 'b');
    h = commit(h, 'c');
    const viaUndo = undo(undo(h));
    expect(restoreTo(h, 0).present).toBe(viaUndo.present);
  });

  it('ignores an index outside the past', () => {
    const h = commit(history('a'), 'b');
    expect(restoreTo(h, 5)).toBe(h);
    expect(restoreTo(h, -1)).toBe(h);
  });
});
