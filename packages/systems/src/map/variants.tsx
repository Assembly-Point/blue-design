/**
 * variants.tsx: the map's design options for the gallery, shown with three sample events
 *
 * Context: the team compares the map screen in the gallery and votes on it in the Vetos page. The
 * gallery needs a map that works with no real data, so this file gives MapShell three sample events
 * in three categories (culture, nature, sport) around one city, plus a blank basemap.
 * What it implements: the sample categories and events, and the VariantMeta entries that render
 * MapShell with them. The blank basemap means the gallery draws without a network tile server.
 * Gotcha: the sample coordinates are invented demo places, not real data, and must never be shown as such.
 */
import type { VariantMeta } from '../kit';
import { type MapCategory, MapShell } from './MapShell';
import { createBlankBasemap, type MapEvent } from './model';

const categories: MapCategory[] = [
  { id: 'culture', label: 'Culture', color: '#a371f7' },
  { id: 'nature', label: 'Nature', color: '#3fb950' },
  { id: 'sport', label: 'Sport', color: '#f0883e' },
];
const events: MapEvent[] = [
  {
    id: 'e1',
    title: 'Night market',
    category: 'culture',
    lng: -73.57,
    lat: 45.5,
    date: '2026-12-20',
    summary: 'Stalls and music near the old port.',
  },
  {
    id: 'e2',
    title: 'Mountain walk',
    category: 'nature',
    lng: -73.59,
    lat: 45.505,
    date: '2026-12-21',
    summary: 'A guided walk at sunrise.',
  },
  {
    id: 'e3',
    title: 'Pickup game',
    category: 'sport',
    lng: -73.62,
    lat: 45.52,
    date: '2026-12-22',
  },
  {
    id: 'e4',
    title: 'Gallery opening',
    category: 'culture',
    lng: -73.55,
    lat: 45.53,
    date: '2026-12-23',
  },
];
const basemap = createBlankBasemap();

export const mapVariants: VariantMeta[] = [
  {
    id: 'map-side',
    component: 'MapShell',
    name: 'Side panel',
    note: 'Frosted chrome, right panel, ?event= state.',
    render: () => (
      <MapShell events={events} categories={categories} basemap={basemap} panel="side" />
    ),
  },
  {
    id: 'map-sheet',
    component: 'MapShell',
    name: 'Bottom sheet',
    note: 'Panel slides up over the map; phone-first.',
    render: () => (
      <MapShell
        events={events}
        categories={categories}
        basemap={basemap}
        panel="sheet"
        mode="light"
      />
    ),
  },
];
