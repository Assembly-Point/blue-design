/**
 * PhysicsBodies.tsx: draws a list of physics boxes, makes each one pickable, and steps them while playing.
 *
 * Where it lives: packages/three. It is the 3D half of the Mini Unity demo: physics.ts decides where
 * each box is, this component shows it and lets a person click it.
 *
 * What it gives you: <PhysicsBodies bodies={...} playing={...} /> renders one Pickable box per body
 * (its id is the picker id, so the hierarchy and the inspector can use the same id). While playing it
 * advances the simulation every frame at the fixed step and writes the new positions into the bodies
 * it was given. The meshes read those positions each frame, so nothing re-renders in React.
 *
 * Worth knowing: it must sit inside a <PickerProvider> and inside <Scene>. The bodies are mutated in
 * place, so the caller owns them: copy them before playing if you must restore the start state.
 */
import { useFrame } from '@react-three/fiber';
import { type ReactNode, useRef } from 'react';
import type * as THREE from 'three';
import { KEEP_KEY } from './displayLayers';
import { Pickable } from './Picker';
import { advancePhysics, type PhysicsBody } from './physics';

export interface PhysicsBodiesProps {
  bodies: PhysicsBody[];
  playing?: boolean;
  /** Colour per body id. Bodies without an entry use the default grey. */
  colors?: Record<string, string>;
  /** The selected body id. It also glows, so the selection reads at a distance. */
  selectedId?: string | null;
  /** Glow colour of the selected body. */
  highlight?: string;
  /** Ids of bodies that are backdrop (a floor): the display layer "scene" never hides them. */
  backdropIds?: string[];
}

function BodyBox({
  body,
  color,
  outline,
  glow,
  backdrop,
}: {
  body: PhysicsBody;
  color: string;
  outline: ReactNode;
  /** Emissive colour while selected, or null. */
  glow: string | null;
  backdrop: boolean;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const m = mesh.current;
    if (!m) return;
    m.position.set(body.position[0], body.position[1], body.position[2]);
  });
  const isStatic = body.mass <= 0;
  return (
    <mesh
      ref={mesh}
      castShadow={!isStatic}
      receiveShadow
      userData={backdrop ? { [KEEP_KEY]: true } : undefined}
    >
      <boxGeometry args={body.size} />
      <meshStandardMaterial
        color={color}
        roughness={isStatic ? 0.9 : 0.45}
        metalness={0.05}
        emissive={glow ?? '#000000'}
        emissiveIntensity={glow ? 0.35 : 0}
      />
      {outline}
    </mesh>
  );
}

const DEFAULT_COLOR = '#8a9aa6';

/** Physics boxes that can be picked, and advanced in time while `playing` is true. */
export function PhysicsBodies({
  bodies,
  playing = false,
  colors = {},
  selectedId = null,
  highlight = '#7cf2c4',
  backdropIds = [],
}: PhysicsBodiesProps) {
  const latest = useRef(bodies);
  latest.current = bodies;
  const accumulator = useRef(0);

  useFrame((_, dt) => {
    if (!playing) {
      accumulator.current = 0;
      return;
    }
    accumulator.current = advancePhysics(latest.current, dt, accumulator.current);
  });

  return (
    <>
      {bodies.map((body) => (
        <Pickable key={body.id} id={body.id}>
          {(outline) => (
            <BodyBox
              body={body}
              color={colors[body.id] ?? DEFAULT_COLOR}
              outline={outline}
              glow={body.id === selectedId ? highlight : null}
              backdrop={backdropIds.includes(body.id)}
            />
          )}
        </Pickable>
      ))}
    </>
  );
}
