import { describe, expect, it } from 'vitest';
import {
  applyInspectorChange,
  createDemoScene,
  inspectorValues,
  isStaticObject,
  type SceneObject,
} from './miniUnityScene';

const labels = {
  floor: 'Soil',
  bed: 'Bed',
  bush: (n: number) => `Bush ${n}`,
  berry: (n: number) => `Berry ${n}`,
  bee: (n: number) => `Bee ${n}`,
};

const berry = (): SceneObject =>
  createDemoScene(labels).find((o) => o.id === 'berry-2') as SceneObject;

describe('createDemoScene', () => {
  it('plants a static soil, bed and three bushes, with berries and bees free to move', () => {
    const scene = createDemoScene(labels);
    expect(scene.filter(isStaticObject).map((o) => o.id)).toEqual([
      'floor',
      'bed',
      'bush-1',
      'bush-2',
      'bush-3',
    ]);
    expect(scene.filter((o) => o.kind === 'berry')).toHaveLength(6);
    expect(scene.filter((o) => o.kind === 'bee')).toHaveLength(2);
  });

  it('shows berries at several stages of ripeness, from green to deep blue', () => {
    const colors = new Set(
      createDemoScene(labels)
        .filter((o) => o.kind === 'berry')
        .map((o) => o.color),
    );
    expect(colors.size).toBeGreaterThanOrEqual(3);
    expect(colors.has('#8fbf5a')).toBe(true);
  });

  it('puts every berry above a bush, so it lands on the plant and not the floor', () => {
    const scene = createDemoScene(labels);
    const bushes = scene.filter((o) => o.kind === 'bush');
    for (const b of scene.filter((o) => o.kind === 'berry')) {
      const over = bushes.some(
        (bush) => Math.abs(b.position[0] - bush.position[0]) <= bush.size[0] / 2,
      );
      expect(over).toBe(true);
    }
  });

  it('gives every object its own arrays, so one scene can not change another', () => {
    const a = createDemoScene(labels);
    const b = createDemoScene(labels);
    a[5]?.position.splice(0, 3, 9, 9, 9);
    expect(b[5]?.position).toEqual([-4.3, 2.8, 0.2]);
  });
});

describe('applyInspectorChange', () => {
  it('stores a new position and reads it back in the inspector values', () => {
    const o = berry();
    applyInspectorChange(o, 'py', 4.5);
    expect(inspectorValues(o).transform?.py).toBe(4.5);
  });

  it('never lets a size go to zero or negative', () => {
    const o = berry();
    applyInspectorChange(o, 'sx', -3);
    expect(o.size[0]).toBe(0.2);
  });

  it('keeps bounce between 0 and 1 and mass between 0 and the maximum', () => {
    const o = berry();
    applyInspectorChange(o, 'bounce', 4);
    applyInspectorChange(o, 'mass', -1);
    expect(o.bounce).toBe(1);
    expect(o.mass).toBe(0);
  });

  it('ignores a colour that is not a six digit hex value', () => {
    const o = berry();
    const before = o.color;
    applyInspectorChange(o, 'color', 'javascript:alert(1)');
    expect(o.color).toBe(before);
    applyInspectorChange(o, 'color', '#ff0000');
    expect(o.color).toBe('#ff0000');
  });

  it('ignores a number that is not finite (NaN from an empty field)', () => {
    const o = berry();
    const before = o.position[0];
    applyInspectorChange(o, 'px', Number.NaN);
    expect(o.position[0]).toBe(before);
  });

  it('ignores an empty name and trims a real one', () => {
    const o = berry();
    applyInspectorChange(o, 'name', '   ');
    expect(o.name).toBe('Berry 2');
    applyInspectorChange(o, 'name', '  Big one  ');
    expect(o.name).toBe('Big one');
  });
});
