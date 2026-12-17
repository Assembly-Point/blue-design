/**
 * geo.ts: pure maths behind the 3D shapes (hex grids, terrain, folds, map projection).
 *
 * Where it lives: packages/three. The hero visuals (heroes.tsx) and the relief map (MapExtrusion.tsx)
 * call these helpers. Nothing here touches WebGL or the DOM, so the file is unit tested in geo.test.ts.
 *
 * What it gives you: hexPatch(radius) and hexCount(radius) lay out a hexagonal grid of cells,
 * terrainHeight(x, z, t) gives a smooth, animated ground height, foldAngle(t) returns the angle of a
 * folding card over time, and the projection helpers turn GeoJSON-like rings (Ring) into flat
 * coordinates. SAMPLE_REGIONS is a small built-in dataset for demos.
 *
 * Worth knowing: keep these functions pure. Animations pass a time value in, so the same inputs
 * always give the same shape, which is what makes them testable.
 */

export interface HexCell {
  q: number;
  r: number;
  x: number;
  z: number;
}

/** Pointy-top hex cells in a hexagonal patch of the given radius (radius 0 = one cell). */
export function hexPatch(radius: number, size = 1): HexCell[] {
  const cells: HexCell[] = [];
  for (let q = -radius; q <= radius; q++) {
    for (let r = Math.max(-radius, -q - radius); r <= Math.min(radius, -q + radius); r++) {
      cells.push({
        q,
        r,
        x: size * Math.sqrt(3) * (q + r / 2),
        z: size * 1.5 * r,
      });
    }
  }
  return cells;
}

export function hexCount(radius: number): number {
  return 3 * radius * (radius + 1) + 1;
}

/** Deterministic smooth pseudo-noise in [0,1] (sum of sines, no RNG so snapshots are stable). */
export function terrainHeight(x: number, z: number, t = 0): number {
  const v =
    Math.sin(x * 0.55 + t) * 0.5 +
    Math.sin(z * 0.7 - t * 0.7) * 0.35 +
    Math.sin((x + z) * 0.3 + t * 0.4) * 0.5;
  return Math.min(1, Math.max(0, (v + 1.35) / 2.7));
}

/** Fold angle in radians: 0 = flat, PI*0.9 = nearly closed. Eased, looping every `period` seconds. */
export function foldAngle(t: number, period = 6, max = Math.PI * 0.9): number {
  const phase = (t % period) / period; // 0..1
  const wave = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2); // 0..1..0
  const eased = wave * wave * (3 - 2 * wave);
  return eased * max;
}

export type Ring = [number, number][];

export interface GeoFeature {
  id: string;
  name: string;
  /** Value that drives extrusion height. */
  value: number;
  /** Polygon rings in [lon, lat]. First ring is the outline, the rest are holes. */
  rings: Ring[];
}

export interface ProjectedFeature extends GeoFeature {
  /** Rings in scene units (x right, y forward), centred and scaled to fit `size`. */
  local: Ring[];
  /** Height in scene units. */
  height: number;
}

/** Equirectangular projection with a cos(lat) correction, fitted into a `size` square. */
export function projectFeatures(
  features: GeoFeature[],
  size = 8,
  maxHeight = 1.6,
): ProjectedFeature[] {
  const pts = features.flatMap((f) => f.rings.flat());
  if (pts.length === 0) return [];
  const lons = pts.map((p) => p[0]);
  const lats = pts.map((p) => p[1]);
  const [minLon, maxLon] = [Math.min(...lons), Math.max(...lons)];
  const [minLat, maxLat] = [Math.min(...lats), Math.max(...lats)];
  const midLat = (minLat + maxLat) / 2;
  const k = Math.cos((midLat * Math.PI) / 180);
  const w = (maxLon - minLon) * k || 1;
  const h = maxLat - minLat || 1;
  const scale = size / Math.max(w, h);
  const cx = ((minLon + maxLon) / 2) * k;
  const cy = (minLat + maxLat) / 2;
  const vmax = Math.max(...features.map((f) => f.value), 1e-9);
  return features.map((f) => ({
    ...f,
    local: f.rings.map((ring) =>
      ring.map(([lon, lat]) => [(lon * k - cx) * scale, (lat - cy) * scale] as [number, number]),
    ),
    height: Math.max(0.05, (f.value / vmax) * maxHeight),
  }));
}

/** Small invented region set (no network, no real borders): a loose 3x2 patchwork. */
export const SAMPLE_REGIONS: GeoFeature[] = [
  {
    id: 'nord',
    name: 'Nord',
    value: 42,
    rings: [
      [
        [-72, 48],
        [-70, 48.4],
        [-68.6, 47.4],
        [-70.4, 46.6],
        [-72, 47],
      ],
    ],
  },
  {
    id: 'est',
    name: 'Est',
    value: 78,
    rings: [
      [
        [-70.4, 46.6],
        [-68.6, 47.4],
        [-67, 46],
        [-68.4, 44.8],
        [-70, 45.2],
      ],
    ],
  },
  {
    id: 'centre',
    name: 'Centre',
    value: 100,
    rings: [
      [
        [-72, 47],
        [-70.4, 46.6],
        [-70, 45.2],
        [-71.6, 44.6],
        [-73, 45.8],
      ],
    ],
  },
  {
    id: 'ouest',
    name: 'Ouest',
    value: 25,
    rings: [
      [
        [-73, 45.8],
        [-71.6, 44.6],
        [-72.4, 43.2],
        [-74.4, 44],
        [-74.6, 45.4],
      ],
    ],
  },
  {
    id: 'sud',
    name: 'Sud',
    value: 61,
    rings: [
      [
        [-71.6, 44.6],
        [-70, 45.2],
        [-68.4, 44.8],
        [-69.4, 43],
        [-72.4, 43.2],
      ],
    ],
  },
];
