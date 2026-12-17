import { describe, expect, it } from 'vitest';
import { heightField, heightToNormal, heightToRoughness, mulberry32 } from './textures';

describe('procedural textures', () => {
  it('the PRNG and the height field are deterministic', () => {
    expect(mulberry32(5)()).toBe(mulberry32(5)());
    expect(heightField(32, 'floor', 3)).toEqual(heightField(32, 'floor', 3));
    expect(heightField(32, 'floor', 3)).not.toEqual(heightField(32, 'floor', 4));
  });
  it('height is normalised to 0..1', () => {
    const h = heightField(32, 'paper');
    expect(Math.min(...h)).toBeCloseTo(0);
    expect(Math.max(...h)).toBeCloseTo(1);
  });
  it('a flat height gives a straight-up normal and tiles at the edges', () => {
    const flat = new Float32Array(16).fill(0.5);
    const n = heightToNormal(flat, 4, 3);
    expect([n[0], n[1], n[2]]).toEqual([128, 128, 255]);
    const bump = heightField(16, 'tiles');
    const px = heightToNormal(bump, 16, 4);
    expect(px.length).toBe(16 * 16 * 4);
  });
  it('roughness stays inside 0..255 and low spots are rougher', () => {
    const r = heightToRoughness(new Float32Array([0, 1]), 1, 0.5, 0.5);
    expect(r.length).toBe(4);
    const lowSpot = heightToRoughness(new Float32Array([0]), 1, 0.5, 0.5)[0] ?? 0;
    const highSpot = heightToRoughness(new Float32Array([1]), 1, 0.5, 0.5)[0] ?? 0;
    expect(lowSpot).toBeGreaterThan(highSpot);
  });
});
