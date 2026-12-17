/**
 * Spinner3D.tsx: a single rotating 3D object used as the showcase preview on the demo's front page.
 *
 * Where it lives: apps/demo/src, rendered inside the Showcase. Scene3D.tsx is the full gallery.
 * Problem: the front page should show that APDS can do real 3D, without a heavy scene or a
 * page-long load. One small, cheap object is enough to prove the lighting and shadow rig works.
 * What it does: builds a spinning torus knot inside the shared Scene and StudioFloor, so it gets
 * the same lights, shadows and quality tiers as the 3D page, and adds orbit controls to move the camera.
 * Gotcha: the spin runs in useFrame, so it follows the economy setting. Economy mode keeps it,
 * but at a lower frame rate.
 */
import { Scene, StudioFloor } from '@apds/three';
import { OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Mesh } from 'three';

function Knot() {
  const ref = useRef<Mesh>(null);
  useFrame((_, dt) => {
    if (ref.current) {
      ref.current.rotation.x += dt * 0.5;
      ref.current.rotation.y += dt * 0.8;
    }
  });
  return (
    <mesh ref={ref} position={[0, 0.2, 0]} castShadow receiveShadow>
      <torusKnotGeometry args={[0.7, 0.25, 128, 16]} />
      <meshStandardMaterial color="#2f81f7" metalness={0.3} roughness={0.35} />
    </mesh>
  );
}

/** The showcase 3D area: same lighting, shadows and quality rig as the /3d page. */
export default function Spinner3D() {
  return (
    <Scene label="Spinning knot" camera={{ position: [0, 1.6, 4.5], fov: 45 }}>
      <StudioFloor y={-1.2} radius={8} kind="floor" />
      <Knot />
      <OrbitControls enableZoom={false} />
    </Scene>
  );
}
