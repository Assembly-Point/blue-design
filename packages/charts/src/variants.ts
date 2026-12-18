/**
 * variants.ts: the catalogue of every chart variant, each with a name and a short note.
 *
 * Context: Blue Design documents each component in several variants (for example the line and area
 * forms of a chart, or a compact and a full perf panel). The wiki
 * lists them. This file is that list for @blue-design/charts.
 * What it implements: VariantMeta (id, component name, catalog keys for the variant name and note,
 * and a render function) and the variants array itself. Each render returns a demo from
 * componentDemos.tsx.
 * Gotcha: a new chart variant needs an entry here, or it will be missing from the wiki and the
 * review pages. Keep the ids unique, since other pages link to them.
 */
import { createElement as h, type ReactNode } from 'react';
import type { ChartsMsgKey } from './catalog';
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
  /** Catalog key of the variant name; translate with useT() or translate(). */
  nameKey: ChartsMsgKey;
  /** Catalog key of the one-line note. */
  noteKey: ChartsMsgKey;
  render: () => ReactNode;
}

export const variants: VariantMeta[] = [
  {
    id: 'xy-line',
    component: 'XYChart', // i18n-ignore
    nameKey: 'Charts.Variants.XyLine.Name',
    noteKey: 'Charts.Variants.XyLine.Note',
    render: () => h(XYDemo, { kind: 'line' }),
  },
  {
    id: 'bars-vertical',
    component: 'BarChart', // i18n-ignore
    nameKey: 'Charts.Variants.BarsVertical.Name',
    noteKey: 'Charts.Variants.BarsVertical.Note',
    render: () => h(BarsDemo),
  },
  {
    id: 'donut-ring',
    component: 'Donut', // i18n-ignore
    nameKey: 'Charts.Variants.DonutRing.Name',
    noteKey: 'Charts.Variants.DonutRing.Note',
    render: () => h(DonutDemo, {}),
  },
  {
    id: 'heatmap-cells',
    component: 'Heatmap', // i18n-ignore
    nameKey: 'Charts.Variants.HeatmapCells.Name',
    noteKey: 'Charts.Variants.HeatmapCells.Note',
    render: () => h(HeatDemo, { variant: 'cells' }),
  },
  {
    id: 'map-2d',
    component: 'Map2D', // i18n-ignore
    nameKey: 'Charts.Variants.Map2d.Name',
    noteKey: 'Charts.Variants.Map2d.Note',
    render: () => h(MapDemo),
  },
  {
    id: 'stat-tiles',
    component: 'StatTile', // i18n-ignore
    nameKey: 'Charts.Variants.StatTiles.Name',
    noteKey: 'Charts.Variants.StatTiles.Note',
    render: () => h(StatsDemo, {}),
  },
  {
    id: 'stat-meters',
    component: 'Meter', // i18n-ignore
    nameKey: 'Charts.Variants.StatMeters.Name',
    noteKey: 'Charts.Variants.StatMeters.Note',
    render: () => h(StatsDemo, { meters: true }),
  },
  {
    id: 'perf-full',
    component: 'PerfPanel', // i18n-ignore
    nameKey: 'Charts.Variants.PerfFull.Name',
    noteKey: 'Charts.Variants.PerfFull.Note',
    render: () => h(PerfDemo, { variant: 'full' }),
  },
  {
    id: 'quality-simple',
    component: 'GraphicsQuality', // i18n-ignore
    nameKey: 'Charts.Variants.QualitySimple.Name',
    noteKey: 'Charts.Variants.QualitySimple.Note',
    render: () => h(QualityDemo, { variant: 'simple' }),
  },
  {
    id: 'nodes-calm',
    component: 'NodeEditor', // i18n-ignore
    nameKey: 'Charts.Variants.NodesCalm.Name',
    noteKey: 'Charts.Variants.NodesCalm.Note',
    render: () => h(EditorDemo, { tone: 'calm' }),
  },
  {
    id: 'force-graph',
    component: 'ForceGraph', // i18n-ignore
    nameKey: 'Charts.Variants.ForceGraph.Name',
    noteKey: 'Charts.Variants.ForceGraph.Note',
    render: () => h(ForceDemo, { view: 'graph' }),
  },
];
