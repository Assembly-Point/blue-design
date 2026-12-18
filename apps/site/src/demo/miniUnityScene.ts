/**
 * miniUnityScene.ts: the starting scene of the Mini Unity demo, and the rules that the Inspector edits.
 *
 * Where it lives: apps/site/src/demo. MiniUnityDemo.tsx builds the page from these pieces.
 * What it gives you: createDemoScene (the objects on a floor and a platform, with a few crates),
 * inspectorSections and inspectorValues (what the Inspector from @blue-design/data shows for one object),
 * and applyInspectorChange (turns a field edit into a legal value: sizes stay positive, bounce stays
 * between 0 and 1, colours must be hex).
 * Gotcha: the names come from the labels the page passes in, so they are fixed when the scene is made.
 */
import type { SectionSpec } from '@blue-design/data';
import type { PhysicsBody, Vec3 } from '@blue-design/three';

export type SceneObject = PhysicsBody & { name: string; color: string };

export interface SceneLabels {
  floor: string;
  platform: string;
  crate: (n: number) => string;
}

const MIN_SIZE = 0.2;
const MAX_SIZE = 20;
const MAX_MASS = 100;
const HEX = /^#[0-9a-f]{6}$/i;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function createDemoScene(labels: SceneLabels): SceneObject[] {
  const object = (
    id: string,
    name: string,
    position: Vec3,
    size: Vec3,
    mass: number,
    bounce: number,
    color: string,
    velocity: Vec3 = [0, 0, 0],
  ): SceneObject => ({ id, name, position, size, mass, bounce, color, velocity: [...velocity] });
  return [
    object('floor', labels.floor, [0, -0.5, 0], [14, 1, 14], 0, 0, '#3a4450'),
    object('platform', labels.platform, [2.6, 1, -1.4], [3, 2, 3], 0, 0.1, '#56646f'),
    object('crate-1', labels.crate(1), [-1.6, 3, 0.2], [1, 1, 1], 1, 0.3, '#7cf2c4', [1.8, 0, 0]),
    object('crate-2', labels.crate(2), [0.2, 5, 0.3], [1.2, 1.2, 1.2], 2, 0.4, '#8fb8ff'),
    object('crate-3', labels.crate(3), [-0.4, 8, -0.2], [0.8, 0.8, 0.8], 0.5, 0.5, '#ffb86b'),
    object('crate-4', labels.crate(4), [2.6, 5, -1.4], [1, 1, 1], 1, 0.2, '#ff8fa3'),
  ];
}

export const isStaticObject = (o: SceneObject) => o.mass <= 0;

/** The Inspector sections for one object. `label` gives the text of each field key. */
export function inspectorSections(label: (key: string) => string): SectionSpec[] {
  const num = (key: string, min?: number, max?: number, step = 0.1) => ({
    key,
    label: label(key),
    type: 'number' as const,
    min,
    max,
    step,
  });
  return [
    {
      id: 'general',
      title: label('section.general'),
      fields: [
        { key: 'name', label: label('name'), type: 'text' },
        { key: 'color', label: label('color'), type: 'color' },
      ],
    },
    {
      id: 'transform',
      title: label('section.transform'),
      fields: [
        num('px'),
        num('py'),
        num('pz'),
        num('sx', MIN_SIZE, MAX_SIZE),
        num('sy', MIN_SIZE, MAX_SIZE),
        num('sz', MIN_SIZE, MAX_SIZE),
      ],
    },
    {
      id: 'physics',
      title: label('section.physics'),
      fields: [num('mass', 0, MAX_MASS, 0.1), num('bounce', 0, 1, 0.05)],
    },
  ];
}

/** The values the Inspector shows for one object, keyed by section and then field. */
export function inspectorValues(o: SceneObject): Record<string, Record<string, unknown>> {
  return {
    general: { name: o.name, color: o.color },
    transform: {
      px: o.position[0],
      py: o.position[1],
      pz: o.position[2],
      sx: o.size[0],
      sy: o.size[1],
      sz: o.size[2],
    },
    physics: { mass: o.mass, bounce: o.bounce },
  };
}

const finite = (v: unknown, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback;

/** Applies one field edit to an object. Illegal values are clamped or ignored, never stored. */
export function applyInspectorChange(o: SceneObject, key: string, value: unknown): void {
  switch (key) {
    case 'name':
      if (typeof value === 'string' && value.trim()) o.name = value.trim();
      return;
    case 'color':
      if (typeof value === 'string' && HEX.test(value)) o.color = value;
      return;
    case 'px':
    case 'py':
    case 'pz':
      o.position[axisIndex(key)] = finite(value, o.position[axisIndex(key)] as number);
      return;
    case 'sx':
    case 'sy':
    case 'sz': {
      const i = axisIndex(key);
      o.size[i] = clamp(finite(value, o.size[i] as number), MIN_SIZE, MAX_SIZE);
      return;
    }
    case 'mass':
      o.mass = clamp(finite(value, o.mass), 0, MAX_MASS);
      return;
    case 'bounce':
      o.bounce = clamp(finite(value, o.bounce), 0, 1);
      return;
    default:
  }
}

const axisIndex = (key: string) => (key.endsWith('x') ? 0 : key.endsWith('y') ? 1 : 2);
