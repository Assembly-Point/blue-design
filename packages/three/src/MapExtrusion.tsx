/**
 * MapExtrusion.tsx: turns geographic regions into a 3D relief map (each region is a raised block).
 *
 * Where it lives: packages/three. It is the 3D counterpart of a flat map. The demo shows the fields of
 * the blueberry farm extruded by their season yield; any app can pass its own regions.
 *
 * What it gives you: <MapExtrusion> projects the features (the farm's fields by default, from
 * berries.ts) into a flat plane, builds a THREE.Shape per region (holes included) and extrudes it to a
 * height that follows its value. colorMode is 'value' (soil to leaf green by value) or 'category' (one
 * colour per field). With `bushes` each field is planted with bushes whose berries ripen to the
 * field's own `ripeness`. Hovering a region shows its name and value (with `unit`) through drei's Html.
 *
 * Worth knowing: the projection comes from geo.ts and the fields from berries.ts, so the data logic can
 * be tested without WebGL.
 */
import { Html } from '@react-three/drei';
import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { type BushSpot, fieldFeatures } from './berries';
import { type GeoFeature, type ProjectedFeature, projectFeatures } from './geo';
import { BushInstances } from './OrchardRows';
import { useSceneEnv } from './Scene';
import { mulberry32 } from './textures';

function shapeFor(f: ProjectedFeature): THREE.Shape {
  const [outer, ...holes] = f.local;
  const shape = new THREE.Shape((outer ?? []).map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes)
    shape.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  return shape;
}

export type MapColorMode = 'value' | 'category';

const FIELD_PALETTE = ['#3d4f98', '#4f8a3f', '#d4626f', '#8a4a86', '#c0803a', '#2c6535'];
const LOW = new THREE.Color('#9a7a52');
const HIGH = new THREE.Color('#5a4130');

/** Bush spots on top of each field, in scene coordinates (the map group is rotated, the bushes are not). */
function fieldBushes(
  projected: ProjectedFeature[],
  ripeness: Record<string, number>,
  density: number,
): BushSpot[] {
  const rnd = mulberry32(17);
  return projected.flatMap((f) => {
    const pts = f.local.flat();
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
    const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
    const cols = Math.max(3, Math.round(((x1 - x0) / 0.2) * density));
    const rows = Math.max(3, Math.round(((y1 - y0) / 0.2) * density));
    const spots: BushSpot[] = [];
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        spots.push({
          x: x0 + (x1 - x0) * (0.14 + (0.72 * (i + 0.5)) / cols),
          // The extruded shape lies in XY and is rotated so that its Y becomes -Z.
          z: -(y0 + (y1 - y0) * (0.14 + (0.72 * (j + 0.5)) / rows)),
          y: f.height + 0.03,
          scale: 0.3 + rnd() * 0.07,
          rot: rnd() * 6.28,
          offset: rnd(),
          ripe: ripeness[f.id] ?? 0.9,
        });
      }
    }
    return spots;
  });
}

/**
 * Extrudes GeoJSON-like polygons into 3D blocks. Height follows `value`. No network: data is passed in
 * (defaults to a small invented sample). Hover lifts a region and shows its name.
 */
export function MapExtrusion({
  features,
  size = 6,
  maxHeight = 1.4,
  colorMode = 'value',
  unit = '',
  bushes = false,
  ripeness = {},
}: {
  features?: GeoFeature[];
  size?: number;
  maxHeight?: number;
  colorMode?: MapColorMode;
  /** Shown after the value in the hover label, for example "t". */
  unit?: string;
  /** Plant bushes on every region. */
  bushes?: boolean;
  /** Ripeness 0..1 of each region's berries, by region id. */
  ripeness?: Record<string, number>;
}) {
  const { tokens, quality } = useSceneEnv();
  const data = useMemo(() => features ?? fieldFeatures(), [features]);
  const [hover, setHover] = useState<string | null>(null);
  const projected = useMemo(() => projectFeatures(data, size, maxHeight), [data, size, maxHeight]);
  const spots = useMemo(
    () => (bushes ? fieldBushes(projected, ripeness, Math.min(1, quality.detail)) : []),
    [bushes, projected, ripeness, quality.detail],
  );
  const geoms = useMemo(
    () =>
      projected.map(
        (f) =>
          new THREE.ExtrudeGeometry(shapeFor(f), {
            depth: f.height,
            bevelEnabled: true,
            bevelSize: 0.03,
            bevelThickness: 0.03,
            bevelSegments: 1,
          }),
      ),
    [projected],
  );

  return (
    <group>
      {/* Shapes live in XY and extrude along +Z; rotate so Z becomes up. */}
      <group rotation={[-Math.PI / 2, 0, 0]}>
        {projected.map((f, i) => {
          const isHover = hover === f.id;
          const color =
            colorMode === 'category'
              ? FIELD_PALETTE[i % FIELD_PALETTE.length]
              : `#${LOW.clone()
                  .lerp(HIGH, 0.15 + 0.85 * (f.height / maxHeight))
                  .getHexString()}`;
          return (
            <mesh
              key={f.id}
              castShadow
              receiveShadow
              geometry={geoms[i]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHover(f.id);
              }}
              onPointerOut={() => setHover(null)}
            >
              <meshStandardMaterial
                color={color}
                emissive={isHover ? tokens.acc : '#000000'}
                emissiveIntensity={isHover ? 0.35 : 0}
                roughness={0.6}
              />
              {isHover && (
                <Html position={[0, 0, f.height + 0.2]} center style={{ pointerEvents: 'none' }}>
                  <div
                    style={{
                      padding: '2px 8px',
                      font: '12px system-ui, sans-serif',
                      color: 'var(--ap-text)',
                      background: 'var(--ap-surface)',
                      border: '1px solid var(--ap-border)',
                      borderRadius: 6,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {f.name}: {f.value}
                    {unit}
                  </div>
                </Html>
              )}
            </mesh>
          );
        })}
      </group>
      {spots.length > 0 && <BushInstances spots={spots} />}
    </group>
  );
}
