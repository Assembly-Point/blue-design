import { Scene, StudioFloor } from '@blue-design/three';
import { OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Mesh } from 'three';
import { useShowcaseT } from './catalog.showcase';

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
  const t = useShowcaseT();
  return (
    <Scene
      displayLayers
      label={t('Demo.Showcase.Spinner3D.Label')}
      camera={{ position: [0, 1.6, 4.5], fov: 45 }}
    >
      <StudioFloor y={-1.2} radius={8} kind="floor" />
      <Knot />
      <OrbitControls enableZoom={false} />
    </Scene>
  );
}
