import { describe, expect, it } from 'vitest';
import { filterHierarchy, nextHierarchyId } from './hierarchy-model';

const rows = [{ label: 'Floor' }, { label: 'Crate A' }, { label: 'crate b' }];

describe('filterHierarchy', () => {
  it('keeps every row for an empty or blank query', () => {
    expect(filterHierarchy(rows, '')).toHaveLength(3);
    expect(filterHierarchy(rows, '   ')).toHaveLength(3);
  });

  it('matches labels case-insensitively and keeps their order', () => {
    expect(filterHierarchy(rows, 'CRATE').map((r) => r.label)).toEqual(['Crate A', 'crate b']);
  });

  it('returns a new array, so the caller can not change the source by accident', () => {
    const copy = filterHierarchy(rows, '');
    copy.pop();
    expect(rows).toHaveLength(3);
  });
});

describe('nextHierarchyId', () => {
  const ids = ['a', 'b', 'c'];

  it('moves down and up one row, stopping at the ends', () => {
    expect(nextHierarchyId(ids, 'a', 'ArrowDown')).toBe('b');
    expect(nextHierarchyId(ids, 'c', 'ArrowDown')).toBe('c');
    expect(nextHierarchyId(ids, 'b', 'ArrowUp')).toBe('a');
    expect(nextHierarchyId(ids, 'a', 'ArrowUp')).toBe('a');
  });

  it('starts at the first row when nothing is selected', () => {
    expect(nextHierarchyId(ids, null, 'ArrowDown')).toBe('a');
  });

  it('jumps to the first and last rows with Home and End', () => {
    expect(nextHierarchyId(ids, 'b', 'Home')).toBe('a');
    expect(nextHierarchyId(ids, 'b', 'End')).toBe('c');
  });

  it('returns null for an empty list or an unrelated key', () => {
    expect(nextHierarchyId([], null, 'ArrowDown')).toBeNull();
    expect(nextHierarchyId(ids, 'a', 'Enter')).toBeNull();
  });
});
