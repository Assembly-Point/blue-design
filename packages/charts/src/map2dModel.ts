/**
 * map2dModel.ts: turns map outlines and values into SVG shapes for the 2D choropleth.
 *
 * Context: Map2D.tsx shades regions of a map by value. The app passes in the outlines as
 * longitude and latitude rings; this file squeezes them into the drawing box.
 * What it implements: the MapRegion and ProjectedRegion types, and projectRegions, which applies an
 * equirectangular projection with a cosine correction for latitude, fits everything into the box
 * and centres it, writes each region as one SVG path, and scales each value to 0..1 against the
 * largest one (for the colour).
 * Gotcha: no network and no DOM are used here, so the outlines must come from the app or from a
 * file in the repo.
 */
/** Pure helpers for the 2D choropleth map. No network, no DOM. */

export type Ring = [number, number][];

export interface MapRegion {
  id: string;
  name: string;
  value: number;
  /** Polygon rings in [lon, lat]. The first ring is the outline, the rest are holes. */
  rings: Ring[];
}

export interface ProjectedRegion extends MapRegion {
  /** SVG path data in viewBox units (y grows downward). */
  d: string;
  /** Value scaled to 0..1 against the largest value. */
  t: number;
}

const pathOf = (ring: Ring, toXY: (p: [number, number]) => [number, number]) => {
  const body = ring
    .map((p, i) => {
      const [x, y] = toXY(p);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join('');
  return `${body}Z`;
};

/**
 * Equirectangular projection with a cos(lat) correction, fitted inside a `width` x `height` box
 * and centred. Each region becomes one SVG path (holes use the even-odd fill rule).
 */
export function projectRegions(
  regions: MapRegion[],
  width = 600,
  height = 400,
  pad = 12,
): ProjectedRegion[] {
  const pts = regions.flatMap((r) => r.rings.flat());
  if (pts.length === 0) return [];
  const lons = pts.map((p) => p[0]);
  const lats = pts.map((p) => p[1]);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const k = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
  const w = (maxLon - minLon) * k || 1;
  const h = maxLat - minLat || 1;
  const scale = Math.min((width - 2 * pad) / w, (height - 2 * pad) / h);
  const offX = (width - w * scale) / 2;
  const offY = (height - h * scale) / 2;
  const toXY = ([lon, lat]: [number, number]): [number, number] => [
    offX + (lon - minLon) * k * scale,
    offY + (maxLat - lat) * scale,
  ];
  const vmax = Math.max(...regions.map((r) => r.value), 1e-9);
  return regions.map((r) => ({
    ...r,
    d: r.rings.map((ring) => pathOf(ring, toXY)).join(''),
    t: Math.max(0, Math.min(1, r.value / vmax)),
  }));
}
