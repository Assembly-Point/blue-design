/**
 * variants.ts: the catalogue of every chart variant, each with a name and a short note.
 *
 * Context: APDS documents each component in several variants (for example the line and area
 * forms of a chart, or a compact and a full perf panel). The wiki and the vetoes review pages
 * list them so the owner can approve or reject each one. This file is that list for @apds/charts.
 * What it implements: VariantMeta (id, component name, variant name, a one-line note and a render
 * function) and the variants array itself. Each render returns a demo from componentDemos.tsx.
 * Gotcha: a new chart variant needs an entry here, or it will be missing from the wiki and the
 * review pages. Keep the ids unique, since other pages link to them.
 */
import { createElement as h, type ReactNode } from 'react';
import {
  BarListDemo,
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
} from './componentDemos';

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
    id: 'xy-area',
    component: 'XYChart',
    name: 'Area',
    note: 'Translucent fills with a 2px line; same interaction as Line.',
    render: () => h(XYDemo, { kind: 'area' }),
  },
  {
    id: 'xy-stack',
    component: 'XYChart',
    name: 'Stacked area',
    note: 'Solid segments separated by a 2px surface gap; tooltip lists every series.',
    render: () => h(XYDemo, { kind: 'stack' }),
  },
  {
    id: 'bars-vertical',
    component: 'BarChart',
    name: 'Vertical bars',
    note: '4px rounded data ends on the baseline, focusable bars with a tooltip.',
    render: () => h(BarsDemo),
  },
  {
    id: 'bars-list',
    component: 'BarChart',
    name: 'Ranked list',
    note: 'Horizontal HTML bars for long labels on phones; labels wrap, never crop.',
    render: () => h(BarListDemo),
  },
  {
    id: 'donut-ring',
    component: 'Donut',
    name: 'Ring',
    note: 'Full ring with the total in the centre; hover or focus a slice to read it.',
    render: () => h(DonutDemo, {}),
  },
  {
    id: 'donut-half',
    component: 'Donut',
    name: 'Half ring',
    note: 'Semicircle gauge-style variant for compact cards.',
    render: () => h(DonutDemo, { half: true }),
  },
  {
    id: 'heatmap-cells',
    component: 'Heatmap',
    name: 'Cells 7x24',
    note: 'Day by hour grid, arrow-key navigation between cells, table twin.',
    render: () => h(HeatDemo, { variant: 'cells' }),
  },
  {
    id: 'heatmap-dots',
    component: 'Heatmap',
    name: 'Dots 7x24',
    note: 'Area-scaled dots: reads without colour, good for print and forced colours.',
    render: () => h(HeatDemo, { variant: 'dots' }),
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
    id: 'perf-compact',
    component: 'PerfPanel',
    name: 'Compact',
    note: 'Three meters for phones; the same advisor (4 s sustain, 45 s rate limit, Undo).',
    render: () => h(PerfDemo, { variant: 'compact' }),
  },
  {
    id: 'quality-full',
    component: 'GraphicsQuality',
    name: 'Full',
    note: 'Auto plus per-key overrides (resolution, frame cap, edges, shadows, effects).',
    render: () => h(QualityDemo, { variant: 'full' }),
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
    id: 'nodes-colored',
    component: 'NodeEditor',
    name: 'Coloured',
    note: 'Node headers and wires coloured by kind (source, process, output).',
    render: () => h(EditorDemo, { tone: 'colored' }),
  },
  {
    id: 'force-graph',
    component: 'ForceGraph',
    name: 'Graph',
    note: 'Force layout with drag-to-pin and neighbour highlight; switch to the list any time.',
    render: () => h(ForceDemo, { view: 'graph' }),
  },
  {
    id: 'force-list',
    component: 'ForceGraph',
    name: 'List fallback',
    note: 'Sortable table of nodes and links, the accessible twin of the graph.',
    render: () => h(ForceDemo, { view: 'list' }),
  },
];
