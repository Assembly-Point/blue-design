/**
 * componentDemos.tsx: sample data and small demo components that show every chart working.
 *
 * Context: the chart kit of @blue-design/charts is documented on the wiki and the demo app, and those
 * pages need real-looking, repeatable examples. This file supplies them, so a screenshot or a
 * test always shows the same numbers.
 * What it implements: a seeded random generator (rng) and fixed sample data about the Ferme Bleuet blueberry
 * farm (kilos picked per hour, pies baked per weekday, kilos per buyer, a picking heat grid, field yields, an
 * irrigation graph), plus one small component per chart (XYDemo, BarsDemo, DonutDemo, HeatDemo, StatsDemo,
 * PerfDemo, QualityDemo, EditorDemo, ForceDemo). variants.ts lists these demos as the named variants.
 * Gotcha: because the data is seeded, changing rng or the sample numbers changes every screenshot. The
 * package cannot import the site's farm data, so names here repeat the farm's field and buyer names on purpose.
 */
import { useEffect, useMemo, useState } from 'react';
import { BarChart } from '../BarChart';
import { useT } from '../catalog';
import { Donut } from '../Donut';
import { ForceGraph } from '../ForceGraph';
import { GraphicsQuality } from '../GraphicsQuality';
import type { Graph, LibraryItem } from '../graphModel';
import { Heatmap } from '../Heatmap';
import { Map2D } from '../Map2D';
import type { MapRegion } from '../map2dModel';
import { useChartMotion } from '../motion';
import { NodeEditor } from '../NodeEditor';
import { PerfPanel } from '../PerfPanel';
import type { FrameRecord } from '../perf';
import { DEFAULT_PREFS, type GfxPrefs, probeTier } from '../quality';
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

/** Kilos picked per hour in three fields: nothing at night, a morning peak, a lull at noon. */
export function demoSeries(): XYData {
  const r = rng(7);
  const xs = Array.from({ length: 24 }, (_, i) => i);
  const pick = (peak: number) =>
    xs.map((h) => {
      const x = (h - 5) / 14;
      if (x <= 0 || x >= 1) return 0;
      const lull = h === 12 || h === 13 ? 0.6 : 1;
      return Math.round(peak * Math.sin(x * Math.PI) * lull * (0.85 + r() * 0.3));
    });
  return {
    title: '', // the title is translated by XYDemo
    xs,
    xLabel: (x) => `${String(Math.round(x) % 24).padStart(2, '0')}:00`,
    series: [
      { id: 'ruisseau', name: 'Champ du Ruisseau', values: pick(180) }, // i18n-ignore
      { id: 'butte', name: 'Butte à Gilles', values: pick(120) }, // i18n-ignore
      { id: 'outardes', name: 'Rang des Outardes', values: pick(70) }, // i18n-ignore
    ],
  };
}

/** Pies baked per weekday, Monday first: the market on Saturday is the big day. */
const PIES_PER_DAY = [38, 52, 47, 64, 71, 118, 96];
const DAY_KEYS = [
  'Charts.Heatmap.Day.Mon',
  'Charts.Heatmap.Day.Tue',
  'Charts.Heatmap.Day.Wed',
  'Charts.Heatmap.Day.Thu',
  'Charts.Heatmap.Day.Fri',
  'Charts.Heatmap.Day.Sat',
  'Charts.Heatmap.Day.Sun',
] as const;

/** Kilos per week sold to each buyer. Names are the farm's own buyers, not translated. */
export const demoShare: Datum[] = [
  { id: 'coop', label: 'Coopérative du Lac', value: 900 }, // i18n-ignore
  { id: 'marguerite', label: 'Confitures Marguerite', value: 300 }, // i18n-ignore
  { id: 'marche', label: 'Marché de Saint-Félicien', value: 220 }, // i18n-ignore
  { id: 'auberge', label: 'Auberge du Fjord', value: 45 }, // i18n-ignore
];

/** Kilos picked by day of week and hour: pickers are out from 5 to 19, strongest in the morning. */
export function demoGrid(): number[][] {
  const r = rng(3);
  return Array.from({ length: 7 }, (_, d) =>
    Array.from({ length: 24 }, (_, h) => {
      const x = (h - 5) / 14;
      if (x <= 0 || x >= 1) return 0;
      const morning = 1.15 - x * 0.6;
      const crew = d >= 5 ? 0.6 : 1;
      return Math.round(60 * Math.sin(x * Math.PI) * morning * crew * (0.6 + r() * 0.8));
    }),
  );
}

const xyData = demoSeries();
export function XYDemo({ kind }: { kind: XYKind }) {
  const t = useT();
  return <XYChart data={{ ...xyData, title: t('Charts.Demo.XY.Title') }} kind={kind} />;
}
export function BarsDemo() {
  const t = useT();
  const data = useMemo<Datum[]>(
    () => DAY_KEYS.map((k, i) => ({ id: k, label: t(k), value: PIES_PER_DAY[i] ?? 0 })),
    [t],
  );
  return <BarChart title={t('Charts.Demo.Bars.Title')} data={data} />;
}
export const DonutDemo = ({ half }: { half?: boolean }) => {
  const t = useT();
  return <Donut title={t('Charts.Demo.Donut.Title')} data={demoShare} half={half} />;
};
const heatGrid = demoGrid();
export function HeatDemo({ variant }: { variant: 'cells' | 'dots' }) {
  const t = useT();
  return (
    <Heatmap
      title={t('Charts.Demo.Heat.Title')}
      grid={heatGrid}
      variant={variant}
      unit={t('Charts.Demo.Heat.Unit')}
    />
  );
}

/** Sample outlines only (four plain boxes standing for four fields, not real borders). */
const demoRegions: MapRegion[] = [
  { id: 'ruisseau', name: 'Champ du Ruisseau', value: 96, rings: [box(-80, 50, -70, 55)] }, // i18n-ignore
  { id: 'gilles', name: 'Butte à Gilles', value: 63, rings: [box(-70, 45, -60, 50)] }, // i18n-ignore
  { id: 'ouest', name: 'Le Grand Ouest', value: 82, rings: [box(-80, 40, -70, 45)] }, // i18n-ignore
  { id: 'nord', name: 'Pointe Nord', value: 42, rings: [box(-70, 40, -60, 45)] }, // i18n-ignore
];
function box(w: number, s: number, e: number, n: number): [number, number][] {
  return [
    [w, s],
    [e, s],
    [e, n],
    [w, n],
  ];
}
export function MapDemo() {
  const t = useT();
  return <Map2D title={t('Charts.Demo.Map.Title')} regions={demoRegions} unit="%" />;
}

export function StatsDemo({ meters }: { meters?: boolean }) {
  const t = useT();
  const r = rng(11);
  const trend = Array.from({ length: 20 }, (_, i) => 50 + i + r() * 12);
  if (meters)
    return (
      <div className="flex max-w-sm flex-col gap-3">
        <Meter
          label={t('Charts.Demo.Meters.Water.Label')}
          value={42}
          warn={70}
          bad={90}
          format={(v) => `${v}%`}
        />
        <Meter
          label={t('Charts.Demo.Meters.ColdRoom.Label')}
          value={78}
          warn={70}
          bad={90}
          format={(v) => `${v}%`}
        />
        <Meter
          label={t('Charts.Demo.Meters.Breaker.Label')}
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
        label={t('Charts.Demo.Stats.Picked.Label')}
        value={t('Charts.Demo.Stats.Picked.Value')}
        unit="kg"
        delta={6.4}
        trend={trend}
      />
      <StatTile
        label={t('Charts.Demo.Stats.Waste.Label')}
        value={t('Charts.Demo.Stats.Waste.Value')}
        unit="%"
        delta={12.1}
        deltaGoodWhen="down"
      />
      <Sparkline values={trend} area label={t('Charts.Demo.Stats.Trend.Label')} />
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
  const t = useT();
  const LADDER = ['high', 'medium', 'low']; // i18n-ignore
  const [level, setLevel] = useState('high'); // i18n-ignore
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
      <p className="m-0 text-xs text-[var(--ap-text-muted)]">
        {t('Charts.Demo.Perf.Quality.Label', { level })}
      </p>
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
      <GraphicsQuality prefs={prefs} onChange={setPrefs} probed={probeTier({})} variant={variant} />
    </div>
  );
}

/** The irrigation decision as a node graph: read the soil probes and the rain forecast, decide, open the pump. */
function useDemoGraph(): Graph {
  const t = useT();
  return useMemo(
    () => ({
      nodes: [
        {
          id: 'probes',
          label: t('Charts.Demo.Editor.Probes.Label'),
          kind: 'source',
          x: 0,
          y: 0,
          inputs: [],
          outputs: ['soil'], // i18n-ignore
          outTypes: ['list'], // i18n-ignore
        },
        {
          id: 'rain',
          label: t('Charts.Demo.Editor.Rain.Label'),
          kind: 'source',
          x: 0,
          y: 140,
          inputs: [],
          outputs: ['mm'], // i18n-ignore
          outTypes: ['number'], // i18n-ignore
        },
        {
          id: 'avg',
          label: t('Charts.Demo.Editor.Average.Label'),
          kind: 'process',
          x: 240,
          y: 0,
          inputs: ['soil'], // i18n-ignore
          outputs: ['moisture'], // i18n-ignore
          inTypes: ['list'], // i18n-ignore
          outTypes: ['number'], // i18n-ignore
        },
        {
          id: 'decide',
          label: t('Charts.Demo.Editor.Decide.Label'),
          kind: 'process',
          x: 480,
          y: 70,
          inputs: ['moisture', 'rain'], // i18n-ignore
          outputs: ['verdict'], // i18n-ignore
          inTypes: ['number', 'number'], // i18n-ignore
          outTypes: ['text'], // i18n-ignore
        },
        {
          id: 'pump',
          label: t('Charts.Demo.Editor.Pump.Label'),
          kind: 'output',
          x: 720,
          y: 70,
          inputs: ['verdict'], // i18n-ignore
          outputs: [],
          inTypes: ['text'], // i18n-ignore
        },
      ],
      edges: [
        { id: 'e1', from: { node: 'probes', pin: 0 }, to: { node: 'avg', pin: 0 } },
        { id: 'e2', from: { node: 'avg', pin: 0 }, to: { node: 'decide', pin: 0 } },
        { id: 'e3', from: { node: 'rain', pin: 0 }, to: { node: 'decide', pin: 1 } },
        { id: 'e4', from: { node: 'decide', pin: 0 }, to: { node: 'pump', pin: 0 } },
      ],
    }),
    [t],
  );
}

/** The farm's irrigation and harvest network: creek, pumps, fields and the packing shed. */
function useForceData() {
  const t = useT();
  return useMemo(() => {
    const names: Array<[string, string, number]> = [
      ['creek', t('Charts.Demo.Force.Creek.Label'), 0],
      ['p1', t('Charts.Demo.Force.PumpOne.Label'), 1],
      ['p2', t('Charts.Demo.Force.PumpTwo.Label'), 1],
      ['p3', t('Charts.Demo.Force.PumpThree.Label'), 1],
      ['ruisseau', 'Champ du Ruisseau', 2], // i18n-ignore
      ['butte', 'Butte à Gilles', 2], // i18n-ignore
      ['ouest', 'Le Grand Ouest', 2], // i18n-ignore
      ['nord', 'Pointe Nord', 2], // i18n-ignore
      ['shed', t('Charts.Demo.Force.Shed.Label'), 3],
      ['ovens', t('Charts.Demo.Force.Ovens.Label'), 3],
    ];
    const nodes = names.map(([id, label, group]) => ({ id: label, label, group, key: id }));
    const idOf = (key: string) => nodes.find((n) => n.key === key)?.id ?? key;
    const links = [
      ['creek', 'p1'],
      ['creek', 'p2'],
      ['creek', 'p3'],
      ['p1', 'ruisseau'],
      ['p1', 'butte'],
      ['p2', 'nord'],
      ['p3', 'ouest'],
      ['ruisseau', 'shed'],
      ['butte', 'shed'],
      ['ouest', 'shed'],
      ['nord', 'shed'],
      ['shed', 'ovens'],
    ].map(([source, target]) => ({ source: idOf(source ?? ''), target: idOf(target ?? '') }));
    return { nodes: nodes.map(({ id, label, group }) => ({ id, label, group })), links };
  }, [t]);
}

export function ForceDemo({ view }: { view: 'graph' | 'list' }) {
  const t = useT();
  const { nodes, links } = useForceData();
  return (
    <ForceGraph
      title={t('Charts.Demo.Force.Title')}
      nodes={nodes}
      links={links}
      defaultView={view}
    />
  );
}

export function EditorDemo({ tone }: { tone: 'calm' | 'colored' }) {
  const t = useT();
  const graph = useDemoGraph();
  const library = useMemo<LibraryItem[]>(
    () => [
      {
        kind: 'source',
        label: t('Charts.Demo.Editor.Library.Probe.Label'),
        category: t('Charts.Demo.Editor.Library.Input.Label'),
        inputs: [],
        outputs: ['out'], // i18n-ignore
      },
      {
        kind: 'process',
        label: t('Charts.Demo.Editor.Library.Threshold.Label'),
        category: t('Charts.Demo.Editor.Library.Transform.Label'),
        inputs: ['in'], // i18n-ignore
        outputs: ['out'], // i18n-ignore
      },
      {
        kind: 'process',
        label: t('Charts.Demo.Editor.Library.Merge.Label'),
        category: t('Charts.Demo.Editor.Library.Transform.Label'),
        inputs: ['a', 'b'], // i18n-ignore
        outputs: ['out'], // i18n-ignore
      },
      {
        kind: 'output',
        label: t('Charts.Demo.Editor.Library.Valve.Label'),
        category: t('Charts.Demo.Editor.Library.Output.Label'),
        inputs: ['in'], // i18n-ignore
        outputs: [],
      },
    ],
    [t],
  );
  return <NodeEditor initial={graph} tone={tone} library={library} />;
}
