import { Html } from '@react-three/drei';
import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { type GeoFeature, type ProjectedFeature, projectFeatures, SAMPLE_REGIONS } from './geo';
import { useSceneEnv } from './Scene';

function shapeFor(f: ProjectedFeature): THREE.Shape {
  const [outer, ...holes] = f.local;
  const shape = new THREE.Shape((outer ?? []).map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes)
    shape.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  return shape;
}

export type MapColorMode = 'value' | 'category';

/**
 * Extrudes GeoJSON-like polygons into 3D blocks. Height follows `value`. No network: data is passed in
 * (defaults to a small invented sample). Hover lifts a region and shows its name.
 */
export function MapExtrusion({
  features = SAMPLE_REGIONS,
  size = 6,
  maxHeight = 1.4,
  colorMode = 'value',
}: {
  features?: GeoFeature[];
  size?: number;
  maxHeight?: number;
  colorMode?: MapColorMode;
}) {
  const { tokens, reducedMotion } = useSceneEnv();
  const [hover, setHover] = useState<string | null>(null);
  const projected = useMemo(
    () => projectFeatures(features, size, maxHeight),
    [features, size, maxHeight],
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
  const palette = [tokens.acc, tokens.ok, tokens.warn, tokens.bad, tokens.fg];
  const low = useMemo(() => new THREE.Color(tokens.panel), [tokens.panel]);
  const high = useMemo(() => new THREE.Color(tokens.acc), [tokens.acc]);

  return (
    // Shapes live in XY and extrude along +Z; rotate so Z becomes up.
    <group rotation={[-Math.PI / 2, 0, 0]}>
      {projected.map((f, i) => {
        const isHover = hover === f.id;
        const color =
          colorMode === 'category'
            ? palette[i % palette.length]
            : `#${low
                .clone()
                .lerp(high, 0.25 + 0.75 * (f.height / maxHeight))
                .getHexString()}`;
        return (
          <mesh
            key={f.id}
            castShadow
            receiveShadow
            geometry={geoms[i]}
            position={[0, 0, isHover && !reducedMotion ? 0.12 : 0]}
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
                    color: 'var(--apds-fg, #e6edf3)',
                    background: 'var(--apds-panel, #151b23)',
                    border: '1px solid var(--apds-line, #262e38)',
                    borderRadius: 6,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {f.name}: {f.value}
                </div>
              </Html>
            )}
          </mesh>
        );
      })}
    </group>
  );
}
