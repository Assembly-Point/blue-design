/**
 * physics.ts: a small rigid-box simulation for demos: gravity, bounce, friction and box-to-box contact.
 *
 * Where it lives: packages/three. The Mini Unity demo plays its scene with it, and PhysicsBodies
 * (PhysicsBodies.tsx) draws the result. It has no three.js dependency, so every rule is tested as data.
 *
 * What it implements: each body is an axis-aligned box (its position is the centre, its size is the
 * full width, height and depth). Bodies with mass 0 are static (floors, walls, platforms). Dynamic
 * bodies fall under gravity, bounce by their `bounce` value, lose sideways speed on contact (friction),
 * and push each other apart along the axis of least overlap. The solver runs a few passes per step
 * so stacks settle. Time moves in fixed steps (advancePhysics), so the result does not depend on the
 * frame rate.
 *
 * Gotcha: boxes are not rotated by the physics. A body's rotation is only drawn, so a rotated box
 * collides as the box it was before. Tilted ramps need a different collider, not a new field here.
 * Gotcha: the simulation mutates the bodies it is given. Copy them first if you need the start state.
 */

export type Vec3 = [number, number, number];

export interface PhysicsBody {
  id: string;
  position: Vec3;
  velocity: Vec3;
  /** Full size of the box on each axis. */
  size: Vec3;
  /** Mass in kilograms. 0 means static: the body never moves and never receives an impulse. */
  mass: number;
  /** 0 = no bounce, 1 = bounces back at full speed. */
  bounce: number;
}

export const GRAVITY: Vec3 = [0, -9.81, 0];
/** Seconds per simulation step (60 steps a second). */
export const FIXED_STEP = 1 / 60;
/** Longest frame the simulation will catch up on, so a paused tab does not replay minutes at once. */
const MAX_FRAME = 0.25;
const SOLVER_PASSES = 4;
/** Friction coefficient: a box resting on a surface loses FRICTION * g of sideways speed per second. */
const FRICTION = 0.5;
/** Closing speeds below this (m/s) do not bounce, so resting boxes do not jitter. */
const RESTING_SPEED = 0.5;

type Axis = 0 | 1 | 2;
const AXES: Axis[] = [0, 1, 2];

const isStatic = (b: PhysicsBody) => b.mass <= 0;
const inverseMass = (b: PhysicsBody) => (isStatic(b) ? 0 : 1 / b.mass);

/** Dynamic bodies that touched a surface from above or below during the current step. */
type Contacts = Set<PhysicsBody>;

function separateAndBounce(a: PhysicsBody, b: PhysicsBody, contacts: Contacts) {
  const ia = inverseMass(a);
  const ib = inverseMass(b);
  const total = ia + ib;
  if (total === 0) return;

  const delta = AXES.map((i) => b.position[i] - a.position[i]) as Vec3;
  const overlap = AXES.map((i) => (a.size[i] + b.size[i]) / 2 - Math.abs(delta[i])) as Vec3;
  if (overlap.some((o) => o <= 0)) return;

  // Push apart along the axis where the boxes overlap least: that is the shortest way out.
  let axis: Axis = 0;
  for (const i of [1, 2] as const) if (overlap[i] < overlap[axis]) axis = i;
  const normal = delta[axis] >= 0 ? 1 : -1;
  const depth = overlap[axis];
  a.position[axis] -= normal * depth * (ia / total);
  b.position[axis] += normal * depth * (ib / total);

  // Closing speed along the normal (negative means the boxes move towards each other).
  const closing = (b.velocity[axis] - a.velocity[axis]) * normal;
  if (closing >= 0) return;
  const bounce = Math.abs(closing) < RESTING_SPEED ? 0 : Math.min(a.bounce, b.bounce);
  const impulse = (-(1 + bounce) * closing) / total;
  a.velocity[axis] -= impulse * ia * normal;
  b.velocity[axis] += impulse * ib * normal;

  // A surface pressing on a dynamic body is where its sideways friction comes from.
  if (axis === 1) {
    for (const body of [a, b]) if (!isStatic(body)) contacts.add(body);
  }
}

/** Sideways friction, applied once per step to each body that touched a surface. */
function applyFriction(body: PhysicsBody, dt: number) {
  const drop = FRICTION * Math.abs(GRAVITY[1]) * dt;
  for (const i of [0, 2]) {
    const v = body.velocity[i] as number;
    body.velocity[i] = Math.sign(v) * Math.max(0, Math.abs(v) - drop);
  }
}

/** Advances the bodies by one fixed step of `dt` seconds. Mutates them. */
export function stepPhysics(bodies: PhysicsBody[], dt: number, gravity: Vec3 = GRAVITY): void {
  for (const body of bodies) {
    if (isStatic(body)) continue;
    for (let i = 0; i < 3; i++) {
      body.velocity[i] = (body.velocity[i] as number) + (gravity[i] as number) * dt;
      body.position[i] = (body.position[i] as number) + (body.velocity[i] as number) * dt;
    }
  }
  const contacts: Contacts = new Set();
  for (let pass = 0; pass < SOLVER_PASSES; pass++) {
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        separateAndBounce(bodies[i] as PhysicsBody, bodies[j] as PhysicsBody, contacts);
      }
    }
  }
  for (const body of contacts) applyFriction(body, dt);
}

/**
 * Runs as many fixed steps as the frame time allows and returns the time left over.
 * Keep the returned accumulator and pass it back on the next frame.
 */
export function advancePhysics(
  bodies: PhysicsBody[],
  frameDt: number,
  accumulator: number,
): number {
  let acc = accumulator + Math.min(Math.max(frameDt, 0), MAX_FRAME);
  while (acc >= FIXED_STEP) {
    stepPhysics(bodies, FIXED_STEP);
    acc -= FIXED_STEP;
  }
  return acc;
}

/**
 * A deep copy, so the simulation can run on one copy while the editor keeps the other.
 * Extra fields on the bodies (a name, a colour) are copied as they are.
 */
export function clonePhysicsBodies<T extends PhysicsBody>(bodies: T[]): T[] {
  return bodies.map((b) => ({
    ...b,
    position: [...b.position] as Vec3,
    velocity: [...b.velocity] as Vec3,
    size: [...b.size] as Vec3,
  }));
}
