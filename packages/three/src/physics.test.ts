import { describe, expect, it } from 'vitest';
import {
  advancePhysics,
  clonePhysicsBodies,
  FIXED_STEP,
  type PhysicsBody,
  stepPhysics,
} from './physics';

const floor = (): PhysicsBody => ({
  id: 'floor',
  position: [0, -0.5, 0],
  velocity: [0, 0, 0],
  size: [20, 1, 20],
  mass: 0,
  bounce: 0,
});

const crate = (id: string, position: [number, number, number], extra?: Partial<PhysicsBody>) => ({
  id,
  position,
  velocity: [0, 0, 0] as [number, number, number],
  size: [1, 1, 1] as [number, number, number],
  mass: 1,
  bounce: 0.3,
  ...extra,
});

const run = (bodies: PhysicsBody[], seconds: number) => {
  const steps = Math.round(seconds / FIXED_STEP);
  for (let i = 0; i < steps; i++) stepPhysics(bodies, FIXED_STEP);
};

describe('physics: resting and falling', () => {
  it('a dropped box comes to rest on the floor without sinking into it', () => {
    const bodies = [floor(), crate('a', [0, 6, 0])];
    run(bodies, 4);
    const box = bodies[1] as PhysicsBody;
    // The floor top is at y = 0, so the centre of a 1-unit box rests at y = 0.5.
    expect(box.position[1]).toBeGreaterThan(0.49);
    expect(box.position[1]).toBeLessThan(0.52);
    expect(Math.abs(box.velocity[1])).toBeLessThan(0.1);
  });

  it('a static body never moves, however long the simulation runs', () => {
    const bodies = [floor(), crate('a', [0, 6, 0])];
    run(bodies, 3);
    expect(bodies[0]?.position).toEqual([0, -0.5, 0]);
  });

  it('a box dropped on another box stops on top of it', () => {
    const bodies = [floor(), crate('bottom', [0, 0.5, 0]), crate('top', [0, 5, 0])];
    run(bodies, 4);
    const bottom = bodies[1] as PhysicsBody;
    const top = bodies[2] as PhysicsBody;
    expect(top.position[1] - bottom.position[1]).toBeCloseTo(1, 1);
    expect(top.position[1]).toBeGreaterThan(1.49);
  });

  it('a moving box pushes a box it hits sideways', () => {
    // Friction stops a sliding box after about v² / (2 · μ · g) metres, so it needs enough speed to arrive.
    const bodies = [
      floor(),
      crate('fast', [-3, 0.5, 0], { velocity: [6, 0, 0] }),
      crate('target', [0, 0.5, 0]),
    ];
    run(bodies, 2);
    const target = bodies[2] as PhysicsBody;
    expect(target.position[0]).toBeGreaterThan(0.5);
  });

  it('boxes never end up overlapping after a crowded pile-up', () => {
    const bodies = [
      floor(),
      crate('a', [-0.2, 5, 0]),
      crate('b', [0.3, 6, 0.1]),
      crate('c', [0, 7.5, -0.2], { velocity: [0, -2, 0] }),
    ];
    run(bodies, 5);
    for (let i = 1; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i] as PhysicsBody;
        const b = bodies[j] as PhysicsBody;
        const separated = [0, 1, 2].some(
          (k) =>
            Math.abs((a.position[k] as number) - (b.position[k] as number)) >=
            ((a.size[k] as number) + (b.size[k] as number)) / 2 - 0.01,
        );
        expect(separated).toBe(true);
      }
    }
  });
});

describe('physics: timing', () => {
  it('the same start gives the same result (deterministic)', () => {
    const make = () => [floor(), crate('a', [0, 4, 0], { velocity: [1, 0, 0.5] })];
    const first = make();
    const second = make();
    run(first, 2);
    run(second, 2);
    expect(first[1]).toEqual(second[1]);
  });

  it('advancePhysics runs whole steps and keeps the leftover time', () => {
    const bodies = [crate('a', [0, 10, 0])];
    const left = advancePhysics(bodies, FIXED_STEP * 2.5, 0);
    expect(left).toBeCloseTo(FIXED_STEP * 0.5, 10);
  });

  it('a very long frame is capped, so the simulation does not catch up for seconds', () => {
    const bodies = [crate('a', [0, 10, 0])];
    const before = bodies[0]?.position[1] as number;
    advancePhysics(bodies, 30, 0);
    const fallen = before - (bodies[0]?.position[1] as number);
    expect(fallen).toBeLessThan(1);
  });
});

describe('clonePhysicsBodies', () => {
  it('returns copies that do not share arrays with the original', () => {
    const original = [crate('a', [0, 1, 0])];
    const copy = clonePhysicsBodies(original);
    copy[0]?.position.splice(0, 3, 9, 9, 9);
    expect(original[0]?.position).toEqual([0, 1, 0]);
  });
});
