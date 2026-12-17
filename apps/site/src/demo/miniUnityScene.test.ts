import { describe, expect, it } from 'vitest';
import {
  applyInspectorChange,
  createDemoScene,
  inspectorValues,
  isStaticObject,
  type SceneObject,
} from './miniUnityScene';

const labels = {
  floor: 'Floor',
  platform: 'Platform',
  crate: (n: number) => `Crate ${n}`,
};

const crate = (): SceneObject =>
  createDemoScene(labels).find((o) => o.id === 'crate-2') as SceneObject;

describe('createDemoScene', () => {
  it('starts with a static floor and platform and dynamic crates', () => {
    const scene = createDemoScene(labels);
    const statics = scene.filter(isStaticObject).map((o) => o.id);
    expect(statics).toEqual(['floor', 'platform']);
    expect(scene.filter((o) => !isStaticObject(o))).toHaveLength(4);
  });

  it('gives every object its own arrays, so one scene can not change another', () => {
    const a = createDemoScene(labels);
    const b = createDemoScene(labels);
    a[2]?.position.splice(0, 3, 9, 9, 9);
    expect(b[2]?.position).toEqual([-1.6, 3, 0.2]);
  });
});

describe('applyInspectorChange', () => {
  it('stores a new position and reads it back in the inspector values', () => {
    const o = crate();
    applyInspectorChange(o, 'py', 4.5);
    expect(inspectorValues(o).transform?.py).toBe(4.5);
  });

  it('never lets a size go to zero or negative', () => {
    const o = crate();
    applyInspectorChange(o, 'sx', -3);
    expect(o.size[0]).toBe(0.2);
  });

  it('keeps bounce between 0 and 1 and mass between 0 and the maximum', () => {
    const o = crate();
    applyInspectorChange(o, 'bounce', 4);
    applyInspectorChange(o, 'mass', -1);
    expect(o.bounce).toBe(1);
    expect(o.mass).toBe(0);
  });

  it('ignores a colour that is not a six digit hex value', () => {
    const o = crate();
    applyInspectorChange(o, 'color', 'javascript:alert(1)');
    expect(o.color).toBe('#8fb8ff');
    applyInspectorChange(o, 'color', '#ff0000');
    expect(o.color).toBe('#ff0000');
  });

  it('ignores a number that is not finite (NaN from an empty field)', () => {
    const o = crate();
    const before = o.position[0];
    applyInspectorChange(o, 'px', Number.NaN);
    expect(o.position[0]).toBe(before);
  });

  it('ignores an empty name and trims a real one', () => {
    const o = crate();
    applyInspectorChange(o, 'name', '   ');
    expect(o.name).toBe('Crate 2');
    applyInspectorChange(o, 'name', '  Box  ');
    expect(o.name).toBe('Box');
  });
});
