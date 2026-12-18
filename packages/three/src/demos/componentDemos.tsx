/**
 * demos.tsx: live 3D demos for the design wiki, one per 3D building block.
 *
 * Where it lives: packages/three. The wiki render these demos so a designer can
 * try the hero visuals, the viewer, the picker, the map, the materials and the scene itself.
 *
 * What it gives you: SceneDemo, HeroDemo (dot, fold or hex), ViewportDemo, PickerDemo, MapDemo and
 * MaterialDemo, each a small, self-contained scene with its own controls. The file brings together
 * the other modules of the package, so a demo shows real components, not copies.
 *
 * Worth knowing: demo data and orbit settings stay here. Production screens import the components
 * themselves, never this file.
 */
import { OrbitControls } from '@react-three/drei';
import { useT } from '../catalog';
import { DotHero, FoldCardHero, HexTerrainHero } from '../heroes';
import { MapExtrusion } from '../MapExtrusion';
import { Pickable, PickerProvider } from '../Picker';
import { Scene } from '../Scene';
import { StudioFloor } from '../StudioFloor';
import { ComparisonRig, MaterialShowcase } from '../showcase';
import { Viewport3D } from '../Viewport3D';

const frame = (h: number): React.CSSProperties => ({ height: h, position: 'relative' });

export function SceneDemo({ stats }: { stats?: boolean }) {
  return (
    <div style={frame(280)}>
      <Scene
        displayLayers
        stats={stats}
        label="Assembly Point dot" // i18n-ignore
        camera={{ position: [0, 3, 8], fov: 45 }}
      >
        <DotHero rings={2} />
      </Scene>
    </div>
  );
}

export function HeroDemo({ kind }: { kind: 'dot' | 'fold' | 'hex' }) {
  return (
    <div style={frame(360)}>
      <Scene
        displayLayers
        label={kind}
        camera={
          kind === 'hex'
            ? { position: [0, 6, 8], fov: 40 }
            : kind === 'fold'
              ? { position: [0, 0.6, 8], fov: 40 }
              : { position: [0, 3.5, 9], fov: 42 }
        }
      >
        {kind === 'dot' && (
          <>
            <StudioFloor y={-1.6} kind="floor" />
            <DotHero rings={3} />
          </>
        )}
        {kind === 'fold' && (
          <>
            <StudioFloor y={-1.25} kind="paper" />
            <FoldCardHero />
          </>
        )}
        {kind === 'hex' && (
          <>
            <StudioFloor y={-0.05} kind="floor" />
            <HexTerrainHero />
          </>
        )}
      </Scene>
    </div>
  );
}

export function ViewportDemo({ grid }: { grid: boolean }) {
  return (
    <Viewport3D
      displayLayers
      grid={grid}
      floor={{ y: -1.1, radius: 14, kind: 'floor' }}
      camera={{ position: [5, 4, 6], fov: 45 }}
    >
      <FoldCardHero />
      <mesh position={[3, 0.5, 1]} castShadow receiveShadow>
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
  const t = useT();
  return (
    <div style={frame(320)}>
      <Scene
        displayLayers
        label={t('Three.Demo.Picker.Label')}
        camera={{ position: [0, 3, 6], fov: 45 }}
      >
        <OrbitControls makeDefault enableDamping />
        <StudioFloor y={0} radius={9} kind="floor" />
        <PickerProvider>
          {SHAPES.map((s) => (
            <Pickable key={s.id} id={s.id} position={s.pos} gizmo={gizmo ? 'translate' : undefined}>
              {(outline) => (
                <mesh castShadow receiveShadow>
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
    <Viewport3D
      displayLayers
      grid={false}
      height={340}
      floor={{ y: -0.02, radius: 12, kind: 'floor' }}
      camera={{ position: [0, 6, 7], fov: 40 }}
    >
      <MapExtrusion colorMode={colorMode} />
    </Viewport3D>
  );
}

export function MaterialDemo() {
  return (
    <Viewport3D
      displayLayers
      grid={false}
      height={380}
      floor={{ kind: 'floor', radius: 9, repeat: 5 }}
      camera={{ position: [0, 5.2, 7.5], fov: 40 }}
    >
      <MaterialShowcase />
    </Viewport3D>
  );
}

function Label({ text }: { text: string }) {
  return (
    <span
      style={{
        position: 'absolute',
        left: 8,
        top: 8,
        zIndex: 3,
        padding: '2px 8px',
        font: '12px system-ui, sans-serif',
        color: 'var(--ap-text)',
        background: 'color-mix(in srgb, var(--ap-surface) 88%, transparent)',
        border: '1px solid var(--ap-border)',
        borderRadius: 6,
      }}
    >
      {text}
    </span>
  );
}

/** Low and Ultra side by side on the same turntable: compare shadows, AO, antialiasing and textures. */
export function QualityCompareDemo() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: 8,
      }}
    >
      {(['low', 'ultra'] as const).map((tier) => (
        <div key={tier} style={frame(320)}>
          <Scene
            displayLayers
            quality={tier}
            label={`Quality ${tier}`}
            camera={{ position: [0, 3.2, 6], fov: 40 }}
          >
            <ComparisonRig />
          </Scene>
          <Label text={tier === 'low' ? 'Low' : 'Ultra'} />
        </div>
      ))}
    </div>
  );
}
