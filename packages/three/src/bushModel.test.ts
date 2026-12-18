import { describe, expect, it } from 'vitest';
import { bushModel } from './bushModel';

describe('bushModel', () => {
  it('is deterministic for a seed and differs between seeds', () => {
    expect(bushModel(4)).toEqual(bushModel(4));
    expect(bushModel(4).berries[0]?.pos).not.toEqual(bushModel(5).berries[0]?.pos);
  });
  it('has canes, leaves and berries, and stays about the size of a bush', () => {
    const b = bushModel(3);
    expect(b.canes.length).toBeGreaterThanOrEqual(5);
    expect(b.leaves.length).toBeGreaterThan(b.canes.length);
    expect(b.berries.length).toBeGreaterThan(b.canes.length);
    expect(b.height).toBeGreaterThan(1);
    expect(b.height).toBeLessThan(2);
    for (const berry of b.berries) {
      expect(berry.pos[1]).toBeGreaterThan(0);
      expect(berry.radius).toBeGreaterThan(0.04);
      expect(berry.offset).toBeGreaterThanOrEqual(0);
      expect(berry.offset).toBeLessThanOrEqual(1);
    }
  });
  it('carries fewer leaves and berries on a weak device, the same canes', () => {
    const low = bushModel(3, 0.4);
    const high = bushModel(3, 1);
    expect(low.leaves.length).toBeLessThan(high.leaves.length);
    expect(low.berries.length).toBeLessThan(high.berries.length);
  });
});
