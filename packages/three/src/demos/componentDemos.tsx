/**
 * componentDemos.tsx: live 3D demos for the design wiki, one per 3D building block, all about blueberries.
 *
 * Where it lives: packages/three. The wiki renders these demos so a designer can try the heroes (a bush, a
 * pie, hex fields), the viewer, the picker (crates), the field map, the materials, the orchard and the
 * quality comparison.
 * What it gives you: SceneDemo, HeroDemo (bush, pie or orchard), ViewportDemo, PickerDemo, MapDemo,
 * MaterialDemo, OrchardDemo and QualityCompareDemo, each a small, self-contained scene with its own controls
 * (a ripeness slider where the berries can ripen). The file brings together the other modules of the
 * package, so a demo shows real components, not copies.
 * Worth knowing: demo data and orbit settings stay here. Production screens import the components
 * themselves, never this file.
 */
import { OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import type { Group } from 'three';
import { useAnimTime } from '../anim';
import { BerryCluster } from '../Blueberry';
import { BlueberryBush } from '../BlueberryBush';
import { FARM_FIELDS, STATUS_RIPENESS } from '../berries';
import { useT } from '../catalog';
import { HarvestCrate, PottedBush } from '../HarvestCrate';
import { BushHero, OrchardHexHero, SoilMound } from '../heroes';
import { MapExtrusion } from '../MapExtrusion';
import { OrchardRows } from '../OrchardRows';
import { Pickable, PickerProvider } from '../Picker';
import { PieHero } from '../PieHero';
import { Scene } from '../Scene';
import { StudioFloor } from '../StudioFloor';
import { ComparisonRig, MaterialShowcase } from '../showcase';
import { Viewport3D } from '../Viewport3D';
import { Caption, frame, RipenessControl, Tag } from './controls';

/** A slow turntable for whatever it holds. */
function Spin({ children, speed = 0.4 }: { children: React.ReactNode; speed?: number }) {
  const t = useAnimTime();
  const ref = useRef<Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.rotation.y = t.current * speed;
  });
  return <group ref={ref}>{children}</group>;
}

export function SceneDemo({ stats }: { stats?: boolean }) {
  const t = useT();
  const [ripeness, setRipeness] = useState(0.7);
  return (
    <div style={frame(300)}>
      <Scene
        displayLayers
        stats={stats}
        label={t('Three.Demo.Scene.Label')}
        camera={{ position: [0, 1.4, 6], fov: 45 }}
      >
        <StudioFloor y={-1.6} radius={8} kind="floor" />
        <Spin>
          <BerryCluster count={9} ripeness={ripeness} scale={1.6} position={[0, 1, 0]} />
        </Spin>
      </Scene>
      <RipenessControl value={ripeness} onChange={setRipeness} />
    </div>
  );
}

export function HeroDemo({ kind }: { kind: 'bush' | 'pie' | 'orchard' }) {
  const t = useT();
  const [ripeness, setRipeness] = useState(kind === 'bush' ? 0.85 : 0.9);
  const label =
    kind === 'bush'
      ? t('Three.Hero.Bush.Label')
      : kind === 'pie'
        ? t('Three.Hero.Pie.Label')
        : t('Three.Hero.Orchard.Label');
  return (
    <div style={frame(380)}>
      <Scene
        displayLayers
        label={label}
        camera={
          kind === 'orchard'
            ? { position: [0, 5, 6.4], fov: 40 }
            : kind === 'pie'
              ? { position: [0, 4.2, 6.2], fov: 40 }
              : { position: [0, 1.0, 5.0], fov: 42 }
        }
      >
        {kind === 'bush' && (
          <>
            <StudioFloor y={-1.15} radius={9} kind="floor" />
            <BushHero ripeness={ripeness} />
          </>
        )}
        {kind === 'pie' && (
          <>
            <StudioFloor y={-0.15} radius={9} kind="tiles" repeat={5} />
            <PieHero />
          </>
        )}
        {kind === 'orchard' && (
          <>
            <StudioFloor y={-0.05} radius={12} kind="floor" />
            <OrchardHexHero ripeness={ripeness} />
          </>
        )}
      </Scene>
      {kind !== 'pie' && <RipenessControl value={ripeness} onChange={setRipeness} />}
    </div>
  );
}

export function ViewportDemo({ grid }: { grid: boolean }) {
  const t = useT();
  const [ripeness, setRipeness] = useState(0.9);
  return (
    <div style={frame(380)}>
      <Viewport3D
        displayLayers
        grid={grid}
        height={380}
        label={t('Three.Demo.Viewport.Label')}
        floor={{ y: -0.01, radius: 14, kind: 'floor' }}
        camera={{ position: [3, 2.2, 3.8], fov: 45 }}
      >
        <SoilMound />
        <BlueberryBush seed={2} ripeness={ripeness} scale={1.3} />
        <HarvestCrate ripeness={ripeness} position={[2.3, 0, 0.9]} rotationY={-0.4} />
      </Viewport3D>
      <RipenessControl value={ripeness} onChange={setRipeness} />
    </div>
  );
}

interface Pickables {
  id: string;
  nameKey:
    | 'Three.Crate.Bluecrop.Name'
    | 'Three.Crate.Duke.Name'
    | 'Three.Crate.Liberty.Name'
    | 'Three.Demo.Pot.Name';
  pos: [number, number, number];
  kg?: number;
  ripeness: number;
}

const PICKABLES: Pickables[] = [
  {
    id: 'bluecrop',
    nameKey: 'Three.Crate.Bluecrop.Name',
    pos: [-2.3, 0, 0.2],
    kg: 18,
    ripeness: 1,
  },
  { id: 'duke', nameKey: 'Three.Crate.Duke.Name', pos: [-0.6, 0, -0.3], kg: 12, ripeness: 0.78 },
  { id: 'liberty', nameKey: 'Three.Crate.Liberty.Name', pos: [1.1, 0, 0.3], kg: 15, ripeness: 0.9 },
  { id: 'pot', nameKey: 'Three.Demo.Pot.Name', pos: [2.7, 0, -0.2], ripeness: 0.85 },
];

export function PickerDemo({ gizmo }: { gizmo: boolean }) {
  const t = useT();
  const [picked, setPicked] = useState<string | null>(null);
  const item = PICKABLES.find((p) => p.id === picked);
  const caption = item
    ? item.kg
      ? t('Three.Demo.Picked.Crate', { name: t(item.nameKey), kg: item.kg })
      : t(item.nameKey)
    : t('Three.Demo.Picked.None');
  return (
    <div style={frame(340)}>
      <Scene
        displayLayers
        label={t('Three.Demo.Picker.Label')}
        camera={{ position: [0, 2.6, 5], fov: 45 }}
      >
        <OrbitControls makeDefault enableDamping />
        <StudioFloor y={0} radius={9} kind="floor" />
        <PickerProvider onChange={setPicked}>
          {PICKABLES.map((p) => (
            <Pickable key={p.id} id={p.id} position={p.pos} gizmo={gizmo ? 'translate' : undefined}>
              {(outline) =>
                p.kg ? (
                  <HarvestCrate ripeness={p.ripeness} outline={outline} />
                ) : (
                  <PottedBush ripeness={p.ripeness} outline={outline} />
                )
              }
            </Pickable>
          ))}
        </PickerProvider>
      </Scene>
      <Caption text={caption} />
    </div>
  );
}

/** Ripeness of each field's berries on the map, from the state of the field. */
const FIELD_RIPENESS = Object.fromEntries(
  FARM_FIELDS.map((f) => [f.id, STATUS_RIPENESS[f.status]]),
);

export function MapDemo({ colorMode }: { colorMode: 'value' | 'category' }) {
  const t = useT();
  return (
    <Viewport3D
      displayLayers
      grid={false}
      height={380}
      label={t('Three.Demo.Map.Label')}
      fitMargin={0.9}
      floor={{ y: -0.02, radius: 12, kind: 'floor' }}
      camera={{ position: [0, 5, 5.6], fov: 40 }}
    >
      <MapExtrusion
        colorMode={colorMode}
        unit={` ${t('Three.Map.Unit')}`}
        bushes
        ripeness={FIELD_RIPENESS}
      />
    </Viewport3D>
  );
}

export function MaterialDemo() {
  const t = useT();
  return (
    <Viewport3D
      displayLayers
      grid={false}
      height={380}
      label={t('Three.Demo.Material.Label')}
      fitMargin={0.75}
      floor={{ kind: 'tiles', radius: 10, repeat: 5 }}
      camera={{ position: [0, 3.2, 6.4], fov: 40 }}
    >
      <MaterialShowcase />
    </Viewport3D>
  );
}

/** Rows of bushes: thousands of instances, a slider for the season. */
export function OrchardDemo() {
  const t = useT();
  const [ripeness, setRipeness] = useState(0.8);
  return (
    <div style={frame(420)}>
      <Viewport3D
        displayLayers
        grid={false}
        height={420}
        label={t('Three.Demo.Orchard.Label')}
        fitMargin={0.55}
        floor={{ y: -0.01, radius: 34, kind: 'floor', repeat: 12 }}
        camera={{ position: [0, 13, 24], fov: 42 }}
      >
        <OrchardRows ripeness={ripeness} />
      </Viewport3D>
      <RipenessControl value={ripeness} onChange={setRipeness} />
    </div>
  );
}

/** Low and Ultra side by side on the same turntable: compare shadows, AO, antialiasing and textures. */
export function QualityCompareDemo() {
  const t = useT();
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
            label={t(
              tier === 'low' ? 'Three.Quality.Tier.Low.Label' : 'Three.Quality.Tier.Ultra.Label',
            )}
            camera={{ position: [0, 3.2, 6], fov: 40 }}
          >
            <ComparisonRig />
          </Scene>
          <Tag
            text={t(
              tier === 'low' ? 'Three.Quality.Tier.Low.Label' : 'Three.Quality.Tier.Ultra.Label',
            )}
          />
        </div>
      ))}
    </div>
  );
}
