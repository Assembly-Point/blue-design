import { Group, Mesh } from 'three';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LAYERS,
  effectiveAo,
  effectiveShadows,
  isKept,
  LAYER_KEYS,
  toggleLayer,
} from './displayLayers';

describe('display layers', () => {
  it('starts with everything on except X-ray and wireframe', () => {
    expect(DEFAULT_LAYERS.textures && DEFAULT_LAYERS.scene && DEFAULT_LAYERS.ao).toBe(true);
    expect(DEFAULT_LAYERS.xray || DEFAULT_LAYERS.wireframe).toBe(false);
  });

  it('flips one switch and leaves the input untouched', () => {
    const next = toggleLayer(DEFAULT_LAYERS, 'wireframe');
    expect(next.wireframe).toBe(true);
    expect(DEFAULT_LAYERS.wireframe).toBe(false);
    expect(next.textures).toBe(DEFAULT_LAYERS.textures);
  });

  it('lists every layer once in button order', () => {
    expect(new Set(LAYER_KEYS).size).toBe(7);
    expect(LAYER_KEYS.length).toBe(Object.keys(DEFAULT_LAYERS).length);
  });

  it('draws AO and shadows only when the tier allows them', () => {
    expect(effectiveAo(DEFAULT_LAYERS, false)).toBe(false);
    expect(effectiveAo(DEFAULT_LAYERS, true)).toBe(true);
    expect(effectiveAo({ ...DEFAULT_LAYERS, ao: false }, true)).toBe(false);
    expect(effectiveShadows(DEFAULT_LAYERS, false)).toBe(false);
    expect(effectiveShadows({ ...DEFAULT_LAYERS, shadows: false }, true)).toBe(false);
  });

  it('keeps backdrop objects and their children through layer switches', () => {
    const backdrop = new Group();
    backdrop.userData = { blueDesignKeep: true };
    const floorMesh = new Mesh();
    backdrop.add(floorMesh);
    const model = new Mesh();
    expect(isKept(floorMesh)).toBe(true);
    expect(isKept(model)).toBe(false);
  });
});
