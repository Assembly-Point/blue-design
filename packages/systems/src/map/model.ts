/**
 * model.ts: the pure logic of the map (events, layers, layer diff, picking, URL state, prev and next)
 *
 * Context: the map screen (MapShell) draws events on a map, but deciding what to draw, what changed
 * since the last render, and which event comes next is plain data work. Keeping it here, with no
 * MapLibre import, means it can be tested without a browser or a GPU.
 * What it implements: MapEvent is one place (id, title, category, longitude and latitude, optional
 * summary and date). LayerSpec is one drawn layer, with a draw order and a list of features.
 * fingerprint() gives a layer a stable signature, and diffLayers() compares two layer lists so only
 * the added, removed or changed layers are touched. Also here: countByCategory() for the category
 * counts, pickTopmost() for a click, neighbours() for previous and next, and readEventParam() and
 * withEventParam() for the event value in the URL.
 * Gotcha: the layer order decides what a click hits, so a higher order always sits on top.
 */
export interface MapEvent {
  id: string;
  title: string;
  category: string;
  lng: number;
  lat: number;
  summary?: string;
  date?: string;
}

export interface LayerSpec {
  id: string;
  /** Higher draws on top and wins hit picking. */
  order: number;
  kind: 'circle' | 'line' | 'fill';
  color: string;
  features: { id: string; lng: number; lat: number }[];
}

export function fingerprint(spec: LayerSpec): string {
  return JSON.stringify([
    spec.kind,
    spec.color,
    spec.order,
    spec.features.map((f) => [f.id, f.lng, f.lat]),
  ]);
}

export interface LayerDiff {
  add: LayerSpec[];
  remove: string[];
  /** Same id, different content: rebuild only these. */
  update: LayerSpec[];
}

/** Only changed layers are touched; unchanged ones keep their GPU state. */
export function diffLayers(prev: LayerSpec[], next: LayerSpec[]): LayerDiff {
  const before = new Map(prev.map((l) => [l.id, fingerprint(l)]));
  const ids = new Set(next.map((l) => l.id));
  const add: LayerSpec[] = [];
  const update: LayerSpec[] = [];
  for (const l of next) {
    const f = before.get(l.id);
    if (f === undefined) add.push(l);
    else if (f !== fingerprint(l)) update.push(l);
  }
  return { add, update, remove: prev.filter((l) => !ids.has(l.id)).map((l) => l.id) };
}

export function layersFromEvents(
  events: MapEvent[],
  colors: Record<string, string>,
  enabled: ReadonlySet<string>,
): LayerSpec[] {
  const cats = [...new Set(events.map((e) => e.category))].sort();
  return cats
    .filter((c) => enabled.has(c))
    .map((c, i) => ({
      id: `cat:${c}`,
      order: i,
      kind: 'circle' as const,
      color: colors[c] ?? '#2f81f7',
      features: events
        .filter((e) => e.category === c)
        .map((e) => ({ id: e.id, lng: e.lng, lat: e.lat })),
    }));
}

export interface Hit {
  layerId: string;
  featureId: string;
}

/** Topmost wins: highest layer order, then the later hit within it (drawn last). */
export function pickTopmost(hits: Hit[], layers: LayerSpec[]): Hit | null {
  const order = new Map(layers.map((l) => [l.id, l.order]));
  let best: Hit | null = null;
  let bestOrder = Number.NEGATIVE_INFINITY;
  for (const h of hits) {
    const o = order.get(h.layerId);
    if (o === undefined) continue;
    if (o >= bestOrder) {
      best = h;
      bestOrder = o;
    }
  }
  return best;
}

/** `?event=<id>` read and write; closing removes the param and keeps the rest. */
export function readEventParam(search: string): string | null {
  return new URLSearchParams(search).get('event');
}
export function withEventParam(search: string, id: string | null): string {
  const p = new URLSearchParams(search);
  if (id) p.set('event', id);
  else p.delete('event');
  const s = p.toString();
  return s ? `?${s}` : '';
}

/** Prev/next follows the filtered list and wraps; derived, never stored. */
export function neighbours(
  ids: string[],
  current: string | null,
): { prev: string | null; next: string | null; index: number } {
  const index = current ? ids.indexOf(current) : -1;
  if (index < 0 || ids.length === 0) return { prev: null, next: null, index: -1 };
  return {
    prev: ids[(index - 1 + ids.length) % ids.length] ?? null,
    next: ids[(index + 1) % ids.length] ?? null,
    index,
  };
}

export function countByCategory(events: MapEvent[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of events) out[e.category] = (out[e.category] ?? 0) + 1;
  return out;
}

export function boundsOf(events: MapEvent[]): [[number, number], [number, number]] | null {
  if (events.length === 0) return null;
  let w = 180,
    s = 90,
    e = -180,
    n = -90;
  for (const ev of events) {
    w = Math.min(w, ev.lng);
    e = Math.max(e, ev.lng);
    s = Math.min(s, ev.lat);
    n = Math.max(n, ev.lat);
  }
  return [
    [w, s],
    [e, n],
  ];
}

/** Basemap is a plugin: apps supply a style, we never hardcode a tile server. */
export interface BasemapProvider {
  id: string;
  name: string;
  /** A MapLibre style object or a style URL the app owns. */
  style(mode: 'light' | 'dark'): unknown;
  attribution?: string;
}

/** Offline background-only basemap: the demo default, zero network. */
export function createBlankBasemap(): BasemapProvider {
  return {
    id: 'blank',
    name: 'Blank',
    style: (mode) => ({
      version: 8,
      sources: {},
      layers: [
        {
          id: 'bg',
          type: 'background',
          paint: { 'background-color': mode === 'dark' ? '#10151c' : '#e9eef3' },
        },
      ],
    }),
  };
}

/** Raster tiles from a URL template the app supplies (own server, PMTiles proxy, paid provider). */
export function createRasterBasemap(opts: {
  id: string;
  name: string;
  tiles: string[];
  attribution: string;
  tileSize?: number;
}): BasemapProvider {
  return {
    id: opts.id,
    name: opts.name,
    attribution: opts.attribution,
    style: () => ({
      version: 8,
      sources: {
        base: {
          type: 'raster',
          tiles: opts.tiles,
          tileSize: opts.tileSize ?? 256,
          attribution: opts.attribution,
        },
      },
      layers: [{ id: 'base', type: 'raster', source: 'base' }],
    }),
  };
}
