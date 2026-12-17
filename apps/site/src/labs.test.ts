import { describe, expect, it } from 'vitest';
import { parseLabs } from './labs';

describe('parseLabs', () => {
  it('is all off when nothing is stored or the value is broken', () => {
    const off = { flags: {}, devMode: false, showIds: false };
    expect(parseLabs(null)).toEqual(off);
    expect(parseLabs('not json')).toEqual(off);
  });

  it('keeps only true flags and the developer switches', () => {
    const state = parseLabs(
      JSON.stringify({ flags: { 'log-levels': true, other: 'yes' }, devMode: true, showIds: 1 }),
    );
    expect(state).toEqual({
      flags: { 'log-levels': true, other: false },
      devMode: true,
      showIds: false,
    });
  });
});
