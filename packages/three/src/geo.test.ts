import { describe, expect, it } from 'vitest';
import {
  foldAngle,
  hexCount,
  hexPatch,
  projectFeatures,
  SAMPLE_REGIONS,
  terrainHeight,
} from './geo';

describe('hexPatch', () => {
  it('has 3r(r+1)+1 cells', () => {
    for (const r of [0, 1, 4]) expect(hexPatch(r)).toHaveLength(hexCount(r));
  });
  it('centres on the origin with unique cells', () => {
    const cells = hexPatch(3);
    expect(cells.find((c) => c.q === 0 && c.r === 0)).toMatchObject({ x: 0, z: 0 });
    expect(new Set(cells.map((c) => `${c.q},${c.r}`)).size).toBe(cells.length);
  });
});

describe('terrainHeight / foldAngle', () => {
  it('stays within 0..1 and is deterministic', () => {
    for (let i = 0; i < 50; i++) {
      const h = terrainHeight(i * 0.37, i * 0.91, i * 0.1);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThanOrEqual(1);
      expect(h).toBe(terrainHeight(i * 0.37, i * 0.91, i * 0.1));
    }
  });
  it('starts flat, peaks mid-period, loops', () => {
    expect(foldAngle(0)).toBeCloseTo(0);
    expect(foldAngle(3)).toBeCloseTo(Math.PI * 0.9);
    expect(foldAngle(6)).toBeCloseTo(0);
  });
});

describe('projectFeatures', () => {
  const out = projectFeatures(SAMPLE_REGIONS, 8, 2);
  it('fits inside the requested square, centred', () => {
    const pts = out.flatMap((f) => f.local.flat());
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    expect(
      Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)),
    ).toBeCloseTo(8);
    expect((Math.max(...xs) + Math.min(...xs)) / 2).toBeCloseTo(0);
  });
  it('scales height by value, tallest = maxHeight', () => {
    expect(Math.max(...out.map((f) => f.height))).toBeCloseTo(2);
    const centre = out.find((f) => f.id === 'centre');
    const ouest = out.find((f) => f.id === 'ouest');
    expect(centre?.height).toBeGreaterThan(ouest?.height ?? 0);
  });
  it('returns nothing for empty input', () => {
    expect(projectFeatures([])).toEqual([]);
  });
});
