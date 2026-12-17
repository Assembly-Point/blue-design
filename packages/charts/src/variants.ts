/**
 * variants.ts: the catalogue of every chart variant, each with a name and a short note.
 *
 * Context: APDS documents each component in several variants (for example the line and area
 * forms of a chart, or a compact and a full perf panel). The wiki
 * lists them. This file is that list for @apds/charts.
 * What it implements: VariantMeta (id, component name, variant name, a one-line note and a render
 * function) and the variants array itself. Each render returns a demo from componentDemos.tsx.
 * Gotcha: a new chart variant needs an entry here, or it will be missing from the wiki and the
 * review pages. Keep the ids unique, since other pages link to them.
 */
import { createElement as h, type ReactNode } from 'react';
import {
  BarsDemo,
  DonutDemo,
  EditorDemo,
  ForceDemo,
  HeatDemo,
  MapDemo,
  PerfDemo,
  QualityDemo,
  StatsDemo,
  XYDemo,
} from './demos/componentDemos';

export interface VariantMeta {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
}

export const variants: VariantMeta[] = [
  {
    id: 'xy-line',
    component: 'XYChart',
    name: 'Line',
    note: 'Crosshair tooltip, legend toggles, Ctrl+wheel/pinch/drag zoom, arrow keys, table twin.',
    render: () => h(XYDemo, { kind: 'line' }),
  },
  {
    id: 'bars-vertical',
    component: 'BarChart',
    name: 'Vertical bars',
    note: '4px rounded data ends on the baseline, focusable bars with a tooltip.',
    render: () => h(BarsDemo),
  },
  {
    id: 'donut-ring',
    component: 'Donut',
    name: 'Ring',
    note: 'Full ring with the total in the centre; hover or focus a slice to read it.',
    render: () => h(DonutDemo, {}),
  },
  {
    id: 'heatmap-cells',
    component: 'Heatmap',
    name: 'Cells 7x24',
    note: 'Day by hour grid, arrow-key navigation between cells, table twin.',
    render: () => h(HeatDemo, { variant: 'cells' }),
  },
  {
    id: 'map-2d',
    component: 'Map2D',
    name: 'Choropleth',
    note: 'Flat regions shaded by value, keyboard focus per region, table twin.',
    render: () => h(MapDemo),
  },
  {
    id: 'stat-tiles',
    component: 'StatTile',
    name: 'Tiles and sparklines',
    note: 'Headline number, delta with arrow and text, sparkline with an end dot.',
    render: () => h(StatsDemo, {}),
  },
  {
    id: 'stat-meters',
    component: 'Meter',
    name: 'Meters',
    note: 'Threshold meters; status uses an icon and a label as well as colour.',
    render: () => h(StatsDemo, { meters: true }),
  },
  {
    id: 'perf-full',
    component: 'PerfPanel',
    name: 'Full',
    note: 'KPIs, frame timeline, flamegraph-lite, self-time table, auto quality advisor with Undo.',
    render: () => h(PerfDemo, { variant: 'full' }),
  },
  {
    id: 'quality-simple',
    component: 'GraphicsQuality',
    name: 'Preset only',
    note: 'Just the preset and the status line of what auto resolved to.',
    render: () => h(QualityDemo, { variant: 'simple' }),
  },
  {
    id: 'nodes-calm',
    component: 'NodeEditor',
    name: 'Calm',
    note: 'Neutral nodes and wires; pan, pins, minimap, loop check, semantic zoom, undo.',
    render: () => h(EditorDemo, { tone: 'calm' }),
  },
  {
    id: 'force-graph',
    component: 'ForceGraph',
    name: 'Graph',
    note: 'Force layout with drag-to-pin and neighbour highlight; switch to the list any time.',
    render: () => h(ForceDemo, { view: 'graph' }),
  },
];
