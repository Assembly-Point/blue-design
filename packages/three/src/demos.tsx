import { OrbitControls } from '@react-three/drei';
import { DotHero, FoldCardHero, HexTerrainHero } from './heroes';
import { MapExtrusion } from './MapExtrusion';
import { Pickable, PickerProvider } from './Picker';
import { Scene } from './Scene';
import { Viewport3D } from './Viewport3D';

const frame = (h: number): React.CSSProperties => ({ height: h, position: 'relative' });

export function SceneDemo({ stats }: { stats?: boolean }) {
  return (
    <div style={frame(280)}>
      <Scene stats={stats} label="Assembly Point dot" camera={{ position: [0, 3, 8], fov: 45 }}>
        <DotHero rings={2} />
      </Scene>
    </div>
  );
}

export function HeroDemo({ kind }: { kind: 'dot' | 'fold' | 'hex' }) {
  return (
    <div style={frame(360)}>
      <Scene
        label={kind}
        camera={
          kind === 'hex'
            ? { position: [0, 6, 8], fov: 40 }
            : kind === 'fold'
              ? { position: [0, 0.6, 5], fov: 40 }
              : { position: [0, 3.5, 9], fov: 42 }
        }
      >
        {kind === 'dot' && <DotHero rings={3} />}
        {kind === 'fold' && <FoldCardHero />}
        {kind === 'hex' && <HexTerrainHero />}
      </Scene>
    </div>
  );
}

export function ViewportDemo({ grid }: { grid: boolean }) {
  return (
    <Viewport3D grid={grid} camera={{ position: [5, 4, 6], fov: 45 }}>
      <FoldCardHero />
      <mesh position={[3, 0.5, 1]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#2f81f7" />
      </mesh>
    </Viewport3D>
  );
}

const SHAPES: { id: string; pos: [number, number, number]; geo: 'box' | 'sphere' | 'cone' }[] = [
  { id: 'a', pos: [-2, 0.5, 0], geo: 'box' },
  { id: 'b', pos: [0, 0.5, 0], geo: 'sphere' },
  { id: 'c', pos: [2, 0.5, 0], geo: 'cone' },
];

export function PickerDemo({ gizmo }: { gizmo: boolean }) {
  return (
    <div style={frame(320)}>
      <Scene label="Picker" camera={{ position: [0, 3, 6], fov: 45 }}>
        <OrbitControls makeDefault enableDamping />
        <PickerProvider>
          {SHAPES.map((s) => (
            <Pickable key={s.id} id={s.id} position={s.pos} gizmo={gizmo ? 'translate' : undefined}>
              {(outline) => (
                <mesh>
                  {s.geo === 'box' && <boxGeometry args={[1, 1, 1]} />}
                  {s.geo === 'sphere' && <sphereGeometry args={[0.6, 32, 24]} />}
                  {s.geo === 'cone' && <coneGeometry args={[0.6, 1.1, 3]} />}
                  <meshStandardMaterial color="#8b949e" roughness={0.5} />
                  {outline}
                </mesh>
              )}
            </Pickable>
          ))}
        </PickerProvider>
      </Scene>
    </div>
  );
}

export function MapDemo({ colorMode }: { colorMode: 'value' | 'category' }) {
  return (
    <Viewport3D grid={false} height={340} camera={{ position: [0, 6, 7], fov: 40 }}>
      <MapExtrusion colorMode={colorMode} />
    </Viewport3D>
  );
}
