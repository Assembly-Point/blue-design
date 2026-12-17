/**
 * componentDemos.tsx: sample data and small demo components that show every chart working.
 *
 * Context: the chart kit of @apds/charts is documented on the wiki and the demo app, and those
 * pages need real-looking, repeatable examples. This file supplies them, so a screenshot or a
 * test always shows the same numbers.
 * What it implements: a seeded random generator (rng) and fixed sample data (series, bars, grids,
 * a graph, frames for the perf panel), plus one small component per chart (XYDemo, BarsDemo,
 * DonutDemo, HeatDemo, StatsDemo, PerfDemo, QualityDemo, EditorDemo, ForceDemo). variants.ts lists
 * these demos as the named variants of each component.
 * Gotcha: because the data is seeded, changing rng or the sample numbers changes every screenshot.
 */
import { useEffect, useState } from 'react';
import { BarChart } from '../BarChart';
import { chartsMsg } from '../catalog';
import { Donut } from '../Donut';
import { ForceGraph } from '../ForceGraph';
import { GraphicsQuality } from '../GraphicsQuality';
import type { Graph } from '../graphModel';
import { Heatmap } from '../Heatmap';
import { Map2D } from '../Map2D';
import type { MapRegion } from '../map2dModel';
import { useChartMotion } from '../motion';
import { NodeEditor } from '../NodeEditor';
import { PerfPanel } from '../PerfPanel';
import type { FrameRecord } from '../perf';
import { DEFAULT_PREFS, type GfxPrefs } from '../quality';
import { Meter, Sparkline, StatTile } from '../Stat';
import type { Datum, XYData } from '../types';
import { XYChart, type XYKind } from '../XYChart';

/** Deterministic pseudo random so demos and screenshots are stable. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function demoSeries(): XYData {
  const r = rng(7);
  const xs = Array.from({ length: 48 }, (_, i) => i);
  const mk = (base: number, amp: number) =>
    xs.map((i) => Math.round(base + amp * Math.sin(i / 5) + r() * amp * 0.6));
  return {
    title: 'Visits per hour',
    xs,
    xLabel: (x) => `${String(Math.round(x) % 24).padStart(2, '0')}:00`,
    series: [
      { id: 'web', name: 'Web', values: mk(120, 40) },
      { id: 'app', name: 'App', values: mk(80, 30) },
      { id: 'api', name: 'API', values: mk(40, 20) },
    ],
  };
}

export const demoBars: Datum[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((l, i) => ({
  id: l,
  label: l,
  value: [420, 510, 480, 620, 700, 380, 260][i] ?? 0,
}));
export const demoShare: Datum[] = [
  { id: 'a', label: 'Direct', value: 48 },
  { id: 'b', label: 'Search', value: 31 },
  { id: 'c', label: 'Social', value: 14 },
  { id: 'd', label: 'Other', value: 7 },
];
export function demoGrid(): number[][] {
  const r = rng(3);
  return Array.from({ length: 7 }, (_, d) =>
    Array.from({ length: 24 }, (_, h) => {
      const work = d < 5 && h >= 8 && h <= 18 ? 1 : 0.15;
      return Math.round(r() * 20 * work + (h === 12 ? 8 * work : 0));
    }),
  );
}

const xyData = demoSeries();
export function XYDemo({ kind }: { kind: XYKind }) {
  return <XYChart data={xyData} kind={kind} />;
}
export const BarsDemo = () => (
  <BarChart title={chartsMsg('Charts.Demo.Orders.Title')} data={demoBars} />
);
export const DonutDemo = ({ half }: { half?: boolean }) => (
  <Donut title={chartsMsg('Charts.Demo.Traffic.Title')} data={demoShare} half={half} />
);
const heatGrid = demoGrid();
export const HeatDemo = ({ variant }: { variant: 'cells' | 'dots' }) => (
  <Heatmap
    title={chartsMsg('Charts.Demo.Activity.Title')}
    grid={heatGrid}
    variant={variant}
    unit={chartsMsg('Charts.Demo.Events.Unit')}
  />
);

/** Sample outlines only (four plain boxes, not real borders). Real maps load outlines from a repo file. */
const demoRegions: MapRegion[] = [
  { id: 'north', name: 'North', value: 42, rings: [box(-80, 50, -70, 55)] },
  { id: 'east', name: 'East', value: 17, rings: [box(-70, 45, -60, 50)] },
  { id: 'west', name: 'West', value: 96, rings: [box(-80, 40, -70, 45)] },
  { id: 'south', name: 'South', value: 63, rings: [box(-70, 40, -60, 45)] },
];
function box(w: number, s: number, e: number, n: number): [number, number][] {
  return [
    [w, s],
    [e, s],
    [e, n],
    [w, n],
  ];
}
export const MapDemo = () => (
  <Map2D title={chartsMsg('Charts.Demo.Regions.Title')} regions={demoRegions} unit="%" />
);

export function StatsDemo({ meters }: { meters?: boolean }) {
  const r = rng(11);
  const trend = Array.from({ length: 20 }, (_, i) => 50 + i + r() * 12);
  if (meters)
    return (
      <div className="flex max-w-sm flex-col gap-3">
        <Meter
          label={chartsMsg('Charts.Demo.Cpu.Label')}
          value={42}
          warn={70}
          bad={90}
          format={(v) => `${v}%`}
        />
        <Meter
          label={chartsMsg('Charts.Demo.Memory.Label')}
          value={78}
          warn={70}
          bad={90}
          format={(v) => `${v}%`}
        />
        <Meter
          label={chartsMsg('Charts.Demo.Disk.Label')}
          value={94}
          warn={70}
          bad={90}
          format={(v) => `${v}%`}
        />
      </div>
    );
  return (
    <div className="flex flex-wrap items-center gap-3">
      <StatTile
        label={chartsMsg('Charts.Demo.ActiveUsers.Label')}
        value="1,284"
        delta={6.4}
        trend={trend}
      />
      <StatTile
        label={chartsMsg('Charts.Demo.ErrorRate.Label')}
        value="0.8"
        unit="%"
        delta={12.1}
        deltaGoodWhen="down"
      />
      <Sparkline values={trend} area label={chartsMsg('Charts.Demo.Trend.Label')} />
    </div>
  );
}

/** Synthetic frames whose cost sags when quality is high, to show the advisor working. */
export function makeFrame(t: number, load: number, r: () => number): FrameRecord {
  const draw = 4 + load * 10 + r() * 2;
  const update = 1.5 + r();
  const spike = r() > 0.97 ? 20 : 0;
  const ms = draw + update + 1 + spike;
  return {
    t,
    ms,
    spans: [
      { name: 'frame', start: 0, dur: ms, depth: 0 },
      { name: 'update', start: 0, dur: update, depth: 1 },
      { name: 'draw', start: update, dur: draw + spike, depth: 1 },
      { name: 'shadows', start: update, dur: draw * 0.45, depth: 2 },
      { name: 'meshes', start: update + draw * 0.45, dur: draw * 0.4, depth: 2 },
    ],
  };
}

export function PerfDemo({ variant }: { variant: 'full' | 'compact' }) {
  const LADDER = ['high', 'medium', 'low'];
  const [level, setLevel] = useState('high');
  const [frames, setFrames] = useState<FrameRecord[]>([]);
  const { pollMs } = useChartMotion();
  const every = pollMs(120);
  useEffect(() => {
    const r = rng(5);
    const load = { high: 1.6, medium: 0.9, low: 0.4 }[level] ?? 1;
    const id = setInterval(() => {
      setFrames((f) => [...f.slice(-79), makeFrame(Date.now() + r(), load, r)]);
    }, every);
    return () => clearInterval(id);
  }, [level, every]);
  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 text-xs text-[var(--ap-text-muted)]">Quality: {level}</p>
      <PerfPanel
        frames={frames}
        variant={variant}
        ladder={LADDER}
        quality={level}
        onQualityChange={(l) => setLevel(l)}
      />
    </div>
  );
}

export function QualityDemo({ variant }: { variant: 'full' | 'simple' }) {
  const [prefs, setPrefs] = useState<GfxPrefs>(DEFAULT_PREFS);
  return (
    <div className="max-w-md">
      <GraphicsQuality
        prefs={prefs}
        onChange={setPrefs}
        probed={{ tier: 'medium', reason: 'default for this device' }}
        variant={variant}
      />
    </div>
  );
}

export const demoGraph: Graph = {
  nodes: [
    {
      id: 'src',
      label: 'Load photos',
      kind: 'source',
      x: 0,
      y: 40,
      inputs: [],
      outputs: ['files'],
    },
    {
      id: 'meta',
      label: 'Read metadata',
      kind: 'process',
      x: 230,
      y: 0,
      inputs: ['files'],
      outputs: ['exif', 'files'],
    },
    {
      id: 'geo',
      label: 'Geocode',
      kind: 'process',
      x: 470,
      y: 0,
      inputs: ['exif'],
      outputs: ['places'],
    },
    {
      id: 'thumb',
      label: 'Thumbnails',
      kind: 'process',
      x: 230,
      y: 140,
      inputs: ['files'],
      outputs: ['images'],
    },
    {
      id: 'out',
      label: 'Write library',
      kind: 'output',
      x: 710,
      y: 70,
      inputs: ['places', 'images'],
      outputs: [],
    },
  ],
  edges: [
    { id: 'e1', from: { node: 'src', pin: 0 }, to: { node: 'meta', pin: 0 } },
    { id: 'e2', from: { node: 'meta', pin: 0 }, to: { node: 'geo', pin: 0 } },
    { id: 'e3', from: { node: 'src', pin: 0 }, to: { node: 'thumb', pin: 0 } },
    { id: 'e4', from: { node: 'geo', pin: 0 }, to: { node: 'out', pin: 0 } },
    { id: 'e5', from: { node: 'thumb', pin: 0 }, to: { node: 'out', pin: 1 } },
  ],
};

const names = [
  'Hexalt',
  'Calendar',
  'Assembly',
  'Chess',
  'Lexique',
  'Storage',
  'Blue List',
  'Press',
  'Maps',
  'Mixer',
];
const forceNodes = names.map((label, i) => ({ id: label, label, group: i % 4 }));
const forceLinks = [
  ['Hexalt', 'Assembly'],
  ['Calendar', 'Assembly'],
  ['Chess', 'Assembly'],
  ['Lexique', 'Assembly'],
  ['Storage', 'Blue List'],
  ['Storage', 'Press'],
  ['Maps', 'Calendar'],
  ['Mixer', 'Hexalt'],
  ['Blue List', 'Assembly'],
  ['Press', 'Lexique'],
].map(([source, target]) => ({ source: source ?? '', target: target ?? '' }));

export const ForceDemo = ({ view }: { view: 'graph' | 'list' }) => (
  <ForceGraph
    title={chartsMsg('Charts.Demo.AppRelations.Title')}
    nodes={forceNodes}
    links={forceLinks}
    defaultView={view}
  />
);
export const EditorDemo = ({ tone }: { tone: 'calm' | 'colored' }) => (
  <NodeEditor initial={demoGraph} tone={tone} />
);
