import { describe, expect, it } from 'vitest';
import { VVD_ICON_NAMES } from './VvdIcon';
import { volumeIconName } from './volumeLevel';

describe('volumeIconName', () => {
  it('goes from muted to three lines as the level rises', () => {
    expect(volumeIconName(0)).toBe('volume-off');
    expect(volumeIconName(20)).toBe('volume');
    expect(volumeIconName(50)).toBe('volume-high');
    expect(volumeIconName(90)).toBe('volume-max');
    expect(volumeIconName(100)).toBe('volume-max');
  });

  it('shows muted whatever the level, and clamps out-of-range values', () => {
    expect(volumeIconName(80, 0, 100, true)).toBe('volume-off');
    expect(volumeIconName(-5)).toBe('volume-off');
    expect(volumeIconName(500)).toBe('volume-max');
  });

  it('works on a 0 to 1 range', () => {
    expect(volumeIconName(0.5, 0, 1)).toBe('volume-high');
  });

  it('only returns icons that exist in the vvd-icons set', () => {
    for (const v of [0, 10, 50, 100]) expect(VVD_ICON_NAMES).toContain(volumeIconName(v));
  });
});
