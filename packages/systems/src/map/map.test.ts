import { describe, expect, it } from 'vitest';
import {
  boundsOf,
  createBlankBasemap,
  createRasterBasemap,
  diffLayers,
  type LayerSpec,
  layersFromEvents,
  type MapEvent,
  neighbours,
  pickTopmost,
  readEventParam,
  withEventParam,
} from './model';

const L = (id: string, order: number, x = 0): LayerSpec => ({
  id,
  order,
  kind: 'circle',
  color: '#f00',
  features: [{ id: `${id}1`, lng: x, lat: 0 }],
});

describe('diffLayers', () => {
  it('reports only changed layers', () => {
    const d = diffLayers([L('a', 0), L('b', 1), L('c', 2)], [L('a', 0), L('b', 1, 5), L('d', 3)]);
    expect(d.add.map((l) => l.id)).toEqual(['d']);
    expect(d.update.map((l) => l.id)).toEqual(['b']);
    expect(d.remove).toEqual(['c']);
  });
});
describe('pickTopmost', () => {
  it('prefers higher order and ignores unknown layers', () => {
    const hits = [
      { layerId: 'a', featureId: '1' },
      { layerId: 'b', featureId: '2' },
      { layerId: 'zz', featureId: '9' },
    ];
    expect(pickTopmost(hits, [L('a', 0), L('b', 5)])).toEqual({ layerId: 'b', featureId: '2' });
    expect(pickTopmost([], [L('a', 0)])).toBeNull();
  });
});
describe('url state', () => {
  it('reads, sets and clears ?event= while keeping other params', () => {
    expect(readEventParam('?event=e1&x=1')).toBe('e1');
    expect(withEventParam('?x=1', 'e2')).toBe('?x=1&event=e2');
    expect(withEventParam('?event=e2', null)).toBe('');
  });
});
describe('neighbours', () => {
  it('wraps around the filtered list', () => {
    expect(neighbours(['a', 'b', 'c'], 'a')).toEqual({ prev: 'c', next: 'b', index: 0 });
    expect(neighbours(['a'], 'zz').index).toBe(-1);
  });
});
describe('events to layers', () => {
  const ev: MapEvent[] = [
    { id: '1', title: 'A', category: 'x', lng: -73, lat: 45 },
    { id: '2', title: 'B', category: 'y', lng: -71, lat: 46 },
  ];
  it('filters by enabled categories and computes bounds', () => {
    expect(layersFromEvents(ev, {}, new Set(['y'])).map((l) => l.id)).toEqual(['cat:y']);
    expect(boundsOf(ev)).toEqual([
      [-73, 45],
      [-71, 46],
    ]);
  });
});
describe('basemap providers', () => {
  it('blank has no sources; raster uses only the given tiles', () => {
    expect((createBlankBasemap().style('dark') as { sources: object }).sources).toEqual({});
    const s = createRasterBasemap({
      id: 'r',
      name: 'R',
      tiles: ['https://tiles.example/{z}/{x}/{y}.png'],
      attribution: 'x',
    }).style('light') as { sources: { base: { tiles: string[] } } };
    expect(s.sources.base.tiles[0]).toContain('tiles.example');
  });
});
