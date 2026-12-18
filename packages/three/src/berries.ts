/**
 * berries.ts: the pure data and maths behind the blueberry scenes (ripening colours, the farm's fields,
 * orchard layouts, the pie assembly timeline).
 *
 * Where it lives: packages/three. Every blueberry component (Blueberry, BlueberryBush, OrchardRows, the
 * heroes, the field map) reads from here, so the colours and numbers agree across all 3D demos.
 * What it gives you: ripenColor(r) (green, red, purple, deep blue), berryRipeness(r, offset) (each berry
 * ripens a little earlier or later than the bush), FARM_FIELDS (a copy of the few numbers of the site's
 * fictional farm, see below), fieldFeatures() (the fields as map polygons), orchardLayout() (rows of bushes)
 * and the pie timeline helpers.
 * Worth knowing: a package must not import from an app, so FARM_FIELDS copies the numbers of
 * apps/site/src/farm/domain.ts (the sample farm, Saint-Félicien). Update both together. No WebGL here, so
 * the file is unit tested.
 */
import { type GeoFeature, hexPatch } from './geo';
import { mulberry32 } from './textures';
import { mixColors } from './tokens';

/* ------------------------------------------------------------------ */
/* Ripening                                                            */
/* ------------------------------------------------------------------ */

/** Colour stops of a berry from green to deep blue, as it ripens (0 = hard and green, 1 = ready to pick). */
export const RIPEN_STOPS: readonly (readonly [number, string])[] = [
  [0, '#8fbf5a'],
  [0.28, '#d4626f'],
  [0.5, '#8a4a86'],
  [0.75, '#5a68b0'],
  [1, '#4663a6'],
];

/** The berry colour at ripeness r in 0..1 (clamped). */
export function ripenColor(r: number): string {
  const v = Math.min(1, Math.max(0, r));
  for (let i = 1; i < RIPEN_STOPS.length; i++) {
    const [t1, c1] = RIPEN_STOPS[i] ?? RIPEN_STOPS[0] ?? [1, '#4663a6'];
    const [t0, c0] = RIPEN_STOPS[i - 1] ?? [0, c1];
    if (v <= t1) return mixColors(c0, c1, (v - t0) / (t1 - t0 || 1));
  }
  return RIPEN_STOPS[RIPEN_STOPS.length - 1]?.[1] ?? '#35509e';
}

export type RipeStage = 'green' | 'red' | 'blue';

/** Which of the three stages a ripeness value is in. */
export function ripeStage(r: number): RipeStage {
  return r < 0.28 ? 'green' : r < 0.6 ? 'red' : 'blue';
}

/**
 * Ripeness of one berry: the bush value shifted by the berry's own offset (0..1), so a bush ripens
 * over time instead of flipping at once. At r = 0 every berry is green, at r = 1 every berry is ripe.
 */
export function berryRipeness(r: number, offset: number): number {
  return Math.min(1, Math.max(0, r * 1.4 - offset * 0.4));
}

/** A looping season for the hero animations: 0 to 1 over `period` seconds, a pause at the ripe end. */
export function seasonLoop(t: number, period = 16): number {
  const phase = (t % period) / period;
  return Math.min(1, phase / 0.8);
}

/* ------------------------------------------------------------------ */
/* The farm                                                            */
/* ------------------------------------------------------------------ */

export type FieldStatus = 'dormant' | 'flowering' | 'fruiting' | 'harvesting' | 'resting';

export interface FarmField {
  id: string;
  name: string;
  variety: string;
  hectares: number;
  bushes: number;
  /** Position on the map, in metres from the barn. */
  x: number;
  z: number;
  status: FieldStatus;
  /** Season yield in tonnes. */
  yieldT: number;
}

/** kg per bush per season by variety, from the site's VARIETIES. */
const KG_PER_BUSH: Record<string, number> = {
  duke: 4.5,
  bluecrop: 6,
  liberty: 5,
  chandler: 5.5,
  northland: 3.5,
};

const field = (
  id: string,
  name: string,
  variety: string,
  hectares: number,
  bushes: number,
  x: number,
  z: number,
  status: FieldStatus,
  wildT = 0,
): FarmField => ({
  id,
  name,
  variety,
  hectares,
  bushes,
  x,
  z,
  status,
  yieldT: wildT || Math.round(bushes * (KG_PER_BUSH[variety] ?? 0)) / 1000,
});

/** Copy of FIELDS in apps/site/src/farm/domain.ts (names, size, position, status) with the season yield worked out. */
export const FARM_FIELDS: FarmField[] = [
  field('f1', 'Champ du Ruisseau', 'bluecrop', 3.2, 4800, -40, -20, 'harvesting'),
  field('f2', 'Butte à Gilles', 'duke', 2.1, 3100, 10, -35, 'harvesting'),
  field('f3', 'Rang des Outardes', 'liberty', 2.8, 4100, 45, -10, 'fruiting'),
  field('f4', 'Le Grand Ouest', 'chandler', 3.5, 5200, -35, 30, 'fruiting'),
  field('f5', 'Pointe Nord', 'northland', 1.4, 2300, 20, 35, 'flowering'),
  // The wild patch has no planted bushes: its yield is hand-raked, about 2 t per hectare.
  field('f6', 'La Sauvage', 'wild', 1.2, 0, 55, 30, 'resting', 2.4),
];

/** How far along the season each field is: the ripeness of its berries on the map and in the orchard. */
export const STATUS_RIPENESS: Record<FieldStatus, number> = {
  dormant: 0,
  flowering: 0.08,
  fruiting: 0.5,
  harvesting: 0.92,
  resting: 0.7,
};

const LAT0 = 48.65;
const LON0 = -72.45;
const M_PER_DEG = 111_320;

/** Metres from the barn to the [lon, lat] the map projection expects. */
function toLonLat(x: number, z: number): [number, number] {
  const lat = LAT0 - z / M_PER_DEG;
  const lon = LON0 + x / (M_PER_DEG * Math.cos((LAT0 * Math.PI) / 180));
  return [lon, lat];
}

/**
 * The fields as map polygons: an irregular four-corner plot around each field's position, sized by
 * hectares so a bigger field looks bigger. The value that drives the height is the season yield in tonnes.
 */
export function fieldFeatures(fields: FarmField[] = FARM_FIELDS): GeoFeature[] {
  return fields.map((f, i) => {
    const rnd = mulberry32(31 + i * 7);
    const half = 7.5 * Math.sqrt(f.hectares);
    const corners: [number, number][] = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    const ring = corners.map(([cx, cz]) =>
      toLonLat(f.x + cx * half * (0.85 + rnd() * 0.3), f.z + cz * half * (0.85 + rnd() * 0.3)),
    );
    return { id: f.id, name: f.name, value: f.yieldT, rings: [ring] };
  });
}

/* ------------------------------------------------------------------ */
/* Orchard layout                                                      */
/* ------------------------------------------------------------------ */

export interface BushSpot {
  x: number;
  z: number;
  scale: number;
  /** Rotation around the vertical axis, radians. */
  rot: number;
  /** Ripening offset 0..1: how late this bush ripens. */
  offset: number;
  /** Height of the ground under the bush (default 0). */
  y?: number;
  /** This bush's own ripeness, when it differs from the orchard's (default: the orchard's). */
  ripe?: number;
}

/**
 * Bushes in straight rows with a grass alley every `block` rows, centred on the origin. Each bush gets
 * a small deterministic jitter in size and rotation so the rows look planted, not stamped.
 */
export function orchardLayout(
  rows: number,
  perRow: number,
  spacing = 1.3,
  seed = 5,
  block = 5,
): BushSpot[] {
  const rnd = mulberry32(seed);
  const alleys = Math.floor((rows - 1) / block);
  const width = (rows - 1) * spacing + alleys * spacing * 1.2;
  const depth = (perRow - 1) * spacing * 0.8;
  const out: BushSpot[] = [];
  for (let r = 0; r < rows; r++) {
    const x = r * spacing + Math.floor(r / block) * spacing * 1.2 - width / 2;
    for (let i = 0; i < perRow; i++) {
      out.push({
        x,
        z: i * spacing * 0.8 - depth / 2,
        scale: 0.85 + rnd() * 0.35,
        rot: rnd() * Math.PI * 2,
        offset: rnd(),
      });
    }
  }
  return out;
}

/** Fraction of an orchard to draw at a quality `detail` level (low tiers thin the rows, never below a third). */
export function orchardDensity(detail: number): number {
  return Math.min(1, Math.max(0.35, detail));
}

/** Keeps about `density` of the spots, evenly spread (every row loses the same share of its bushes). */
export function thinSpots(spots: BushSpot[], density: number): BushSpot[] {
  if (density >= 1) return spots;
  return spots.filter((_, i) => Math.floor((i + 1) * density) !== Math.floor(i * density));
}

/** Per-cell yield 0..1 for the hex orchard: fields near the middle are richer, with a deterministic ripple. */
export function hexYield(q: number, r: number, radius: number): number {
  const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(-q - r)) / Math.max(1, radius);
  const ripple = 0.5 + 0.5 * Math.sin(q * 1.7 + r * 0.9) * Math.cos(r * 1.3 - q * 0.4);
  return Math.min(1, Math.max(0.05, (1 - d * 0.7) * (0.45 + ripple * 0.55)));
}

/** The hex cells of the orchard hero with their yield, so the layout stays testable. */
export function hexOrchard(radius: number): { x: number; z: number; yield: number }[] {
  return hexPatch(radius, 0.52).map((c) => ({ x: c.x, z: c.z, yield: hexYield(c.q, c.r, radius) }));
}

/* ------------------------------------------------------------------ */
/* The pie assembly                                                    */
/* ------------------------------------------------------------------ */

/** Seconds of one pie loop: berries fall, lattice slides on, the pie rests, then it starts again. */
export const PIE_PERIOD = 12;

/**
 * Progress 0..1 of berry i of n falling into the dish at time t. The berries fall one after another
 * during the first 4.5 seconds of the loop and stay in until the loop restarts.
 */
export function pieBerryFall(t: number, i: number, n: number): number {
  const time = t % PIE_PERIOD;
  const start = (i / n) * 3.2;
  return Math.min(1, Math.max(0, (time - start) / 1.3));
}

/** Progress 0..1 of lattice strip j of m sliding on, between 4.8 s and 7.8 s of the loop. */
export function pieLattice(t: number, j: number, m: number): number {
  const time = t % PIE_PERIOD;
  const start = 4.8 + (j / m) * 2.2;
  return Math.min(1, Math.max(0, (time - start) / 0.8));
}

/** How baked the crust is, 0 (pale dough) to 1 (golden), over the second half of the loop. */
export function pieBake(t: number): number {
  const time = t % PIE_PERIOD;
  return Math.min(1, Math.max(0, (time - 7.8) / 2.8));
}

/** Smooth ease in and out. */
export const smooth = (v: number): number => v * v * (3 - 2 * v);
