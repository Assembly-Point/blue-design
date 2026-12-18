import {
  Blueberry,
  Scene,
  StudioFloor,
  seasonLoop,
  useAnimTime,
  useThreeT,
} from '@blue-design/three';
import { OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import type { Group } from 'three';

/** A blueberry that spins and ripens from green to deep blue, then starts over. */
function SpinningBerry() {
  const t = useAnimTime();
  const ref = useRef<Group>(null);
  const [ripeness, setRipeness] = useState(0);
  const last = useRef(0);
  useFrame(() => {
    if (ref.current) {
      ref.current.rotation.y = t.current * 0.9;
      ref.current.rotation.x = 0.35 + Math.sin(t.current * 0.6) * 0.2;
    }
    // Colours change a few times a second, not on every frame.
    const r = seasonLoop(t.current, 12);
    if (Math.abs(r - last.current) > 0.02) {
      last.current = r;
      setRipeness(r);
    }
  });
  return (
    <group ref={ref} position={[0, 0.2, 0]}>
      <Blueberry radius={1} ripeness={ripeness} />
    </group>
  );
}

/** The showcase 3D area: same lighting, shadows and quality rig as the /3d page. */
export default function Spinner3D() {
  const t = useThreeT();
  return (
    <Scene
      displayLayers
      label={t('Three.Spinner.Label')}
      camera={{ position: [0, 1.6, 4.5], fov: 45 }}
    >
      <StudioFloor y={-1.2} radius={8} kind="floor" />
      <SpinningBerry />
      <OrbitControls enableZoom={false} />
    </Scene>
  );
}
