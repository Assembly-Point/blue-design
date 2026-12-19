import { describe, expect, it } from 'vitest';
import { edgeIndex, matchIndex, stepIndex } from './menuKeys';

const items = [
  { label: 'Alpha' },
  { label: 'Beta', disabled: true },
  { label: 'Apple' },
  { label: 'Gamma' },
];

describe('menuKeys', () => {
  it('steps forward and back, wrapping and skipping disabled items', () => {
    expect(stepIndex(items, 0, 1)).toBe(2);
    expect(stepIndex(items, 3, 1)).toBe(0);
    expect(stepIndex(items, 0, -1)).toBe(3);
    expect(stepIndex(items, 2, -1)).toBe(0);
  });

  it('from -1 lands on the first (forward) or last (backward) enabled item', () => {
    expect(stepIndex(items, -1, 1)).toBe(0);
    expect(stepIndex(items, -1, -1)).toBe(3);
  });

  it('returns -1 when everything is disabled', () => {
    expect(stepIndex([{ label: 'a', disabled: true }], 0, 1)).toBe(-1);
  });

  it('finds the first and last enabled item', () => {
    expect(edgeIndex(items, 'first')).toBe(0);
    expect(edgeIndex(items, 'last')).toBe(3);
  });

  it('typeahead cycles through matches and ignores disabled ones', () => {
    expect(matchIndex(items, 'a', -1)).toBe(0);
    expect(matchIndex(items, 'a', 0)).toBe(2);
    expect(matchIndex(items, 'b', -1)).toBe(-1);
    expect(matchIndex(items, 'G', 0)).toBe(3);
  });
});
