import { describe, expect, it } from 'vitest';
import { loadRecent, orderByRecent, RECENT_MAX, recordRecent } from './recents';

const item = (id: string) => ({ id, label: id });

describe('recordRecent', () => {
  it('puts the newest id first and drops its older copy', () => {
    expect(recordRecent(['a', 'b', 'c'], 'b')).toEqual(['b', 'a', 'c']);
  });

  it('keeps at most RECENT_MAX ids', () => {
    const full = Array.from({ length: RECENT_MAX }, (_, i) => `id${i}`);
    const out = recordRecent(full, 'new');
    expect(out).toHaveLength(RECENT_MAX);
    expect(out[0]).toBe('new');
    expect(out).not.toContain(`id${RECENT_MAX - 1}`);
  });
});

describe('orderByRecent', () => {
  it('lists recent items first, most recent first, then the rest in order', () => {
    const items = [item('x'), item('y'), item('z'), item('w')];
    const out = orderByRecent(items, ['z', 'y']).map((i) => i.id);
    expect(out).toEqual(['z', 'y', 'x', 'w']);
  });

  it('ignores recent ids that no longer exist', () => {
    const out = orderByRecent([item('a'), item('b')], ['gone', 'b']).map((i) => i.id);
    expect(out).toEqual(['b', 'a']);
  });

  it('returns the original order when nothing is recent', () => {
    const out = orderByRecent([item('a'), item('b')], []).map((i) => i.id);
    expect(out).toEqual(['a', 'b']);
  });
});

describe('loadRecent', () => {
  it('returns an empty list when storage is missing', () => {
    expect(loadRecent()).toEqual([]);
  });
});
