/**
 * miniUnityScene.ts: the starting scene of the row simulator (Mini Unity), and the rules that the Inspector edits.
 *
 * Where it lives: apps/site/src/demo. MiniUnityDemo.tsx builds the page from these pieces.
 * What it gives you: createDemoScene (a bush row: soil, a raised bed, three bushes, berries at every stage
 * of ripeness and two bees), inspectorSections and inspectorValues (what the Inspector from @blue-design/data
 * shows for one object), and applyInspectorChange (turns a field edit into a legal value: sizes stay positive,
 * bounce stays between 0 and 1, colours must be hex).
 * Gotcha: the names come from the labels the page passes in, so they are fixed when the scene is made.
 */
import type { SectionSpec } from '@blue-design/data';
import type { PhysicsBody, Vec3 } from '@blue-design/three';

export type SceneKind = 'ground' | 'bush' | 'berry' | 'bee';
export type SceneObject = PhysicsBody & { name: string; color: string; kind: SceneKind };

export interface SceneLabels {
  floor: string;
  bed: string;
  bush: (n: number) => string;
  berry: (n: number) => string;
  bee: (n: number) => string;
}

const MIN_SIZE = 0.2;
const MAX_SIZE = 20;
const MAX_MASS = 100;
const HEX = /^#[0-9a-f]{6}$/i;

/** Berry skin from green (unripe) through red-violet (turning) to deep blue (ripe). */
const BERRY_COLORS = ['#8fbf5a', '#9a4a7c', '#3b4aa6', '#2f3b8f', '#3b4aa6', '#2a3680'];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function createDemoScene(labels: SceneLabels): SceneObject[] {
  const object = (
    id: string,
    kind: SceneKind,
    name: string,
    position: Vec3,
    size: Vec3,
    mass: number,
    bounce: number,
    color: string,
    velocity: Vec3 = [0, 0, 0],
  ): SceneObject => ({
    id,
    kind,
    name,
    position,
    size,
    mass,
    bounce,
    color,
    velocity: [...velocity],
  });
  const bush = (n: number, x: number) =>
    object(`bush-${n}`, 'bush', labels.bush(n), [x, 1.4, 0], [2.2, 1.6, 1.8], 0, 0.15, '#2f7a46');
  const berry = (n: number, x: number, y: number, z: number, size: number, mass: number) =>
    object(
      `berry-${n}`,
      'berry',
      labels.berry(n),
      [x, y, z],
      [size, size, size],
      mass,
      0.3,
      BERRY_COLORS[(n - 1) % BERRY_COLORS.length] as string,
    );
  return [
    object('floor', 'ground', labels.floor, [0, -0.5, 0], [16, 1, 10], 0, 0, '#5a3d28'),
    object('bed', 'ground', labels.bed, [0, 0.3, 0], [12.5, 0.6, 2.6], 0, 0.1, '#7a5a3a'),
    bush(1, -4),
    bush(2, 0),
    bush(3, 4),
    berry(1, -4.3, 2.8, 0.2, 0.45, 0.1),
    berry(2, -3.6, 3.4, -0.3, 0.4, 0.1),
    berry(3, -0.2, 2.9, 0.1, 0.5, 0.1),
    berry(4, 0.6, 3.5, -0.2, 0.4, 0.1),
    berry(5, 3.8, 3, 0.3, 0.45, 0.1),
    berry(6, 4.4, 3.6, -0.1, 0.4, 0.1),
    object(
      'bee-1',
      'bee',
      labels.bee(1),
      [-2, 3, 0.4],
      [0.35, 0.3, 0.35],
      0.05,
      0.85,
      '#f4c23a',
      [2.4, 0, 0],
    ),
    object(
      'bee-2',
      'bee',
      labels.bee(2),
      [2.2, 4.2, -0.3],
      [0.35, 0.3, 0.35],
      0.05,
      0.85,
      '#f4c23a',
      [-2, 0, 0.6],
    ),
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
      fields: [num('mass', 0, MAX_MASS, 0.01), num('bounce', 0, 1, 0.05)],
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
