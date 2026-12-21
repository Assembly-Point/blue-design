/**
 * docs.charts.tsx: documentation and live demos of the charts, maps and graphs of @blue-design/charts.
 *
 * Where it lives: apps/site/src/gallery. Collected by registry.ts.
 * Problem: a chart needs numbers that tell a story; random data would break the farm illusion.
 * What it does: BarChart, Donut, XYChart, Heatmap, Sparkline, StatTile, Meter, Map2D, ForceGraph, NodeEditor and
 * PerfPanel, all fed by FIELDS, VARIETIES and the deterministic series() of the farm domain.
 * Gotcha: every number comes from the domain file, so the dashboard and this page always agree.
 */
import {
  BarChart,
  Donut,
  ForceGraph,
  type FrameRecord,
  type Graph,
  Heatmap,
  Map2D,
  type MapRegion,
  Meter,
  NodeEditor,
  PerfPanel,
  Scatter,
  ScoreRing,
  Sparkline,
  StatTile,
  XYChart,
} from '@blue-design/charts';
import { useMemo } from 'react';
import { FIELDS, series, VARIETIES } from '../farm/domain';
import { useLang } from '../useLang';
import { doc } from './types';
import { useTx } from './useTx';

/** Expected kilograms per field: bushes times the variety's yield per bush. */
const fieldYield = (id: string) => {
  const f = FIELDS.find((field) => field.id === id);
  const v = VARIETIES.find((variety) => variety.id === f?.variety);
  return Math.round((f?.bushes ?? 0) * (v?.yieldKg ?? 0));
};

function BarDemo() {
  const x = useTx();
  // The last field with a yield is still being picked, so its total is not final.
  const picking = FIELDS.filter((f) => fieldYield(f.id) > 0).at(-1)?.id;
  return (
    <BarChart
      title={x('Rendement attendu par champ (kg)', 'Expected yield per field (kg)')}
      height={220}
      data={FIELDS.map((f) => ({
        id: f.id,
        label: f.name,
        value: fieldYield(f.id),
        partial: f.id === picking,
      }))}
    />
  );
}

function DonutDemo() {
  const x = useTx();
  const byVariety = VARIETIES.map((v) => ({
    id: v.id,
    label: v.name,
    value: FIELDS.filter((f) => f.variety === v.id).reduce((sum, f) => sum + f.bushes, 0),
  })).filter((d) => d.value > 0);
  return (
    <Donut title={x('Buissons par variété', 'Bushes per variety')} data={byVariety} size={200} />
  );
}

function XYDemo() {
  const x = useTx();
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  return (
    <XYChart
      kind="area"
      height={230}
      data={{
        title: x('Humidité du sol, juin', 'Soil moisture, June'),
        xs: days,
        xLabel: (d) => x(`${d} juin`, `June ${d}`),
        yLabel: (v) => `${Math.round(v)} %`,
        // Today is still being measured, so the last day is drawn as in progress.
        partialFrom: days.length - 1,
        series: [
          { id: 'ruisseau', name: FIELDS[0]?.name ?? '', values: series(11, 30, 34, 10) },
          { id: 'lac', name: FIELDS[1]?.name ?? '', values: series(23, 30, 28, 12) },
        ],
      }}
    />
  );
}

function ScatterDemo() {
  const x = useTx();
  const points = FIELDS.map((f) => ({
    x: f.soilPh,
    y: Math.round(fieldYield(f.id) / f.hectares),
    size: f.hectares,
    label: f.name,
  }));
  return (
    <Scatter
      title={x('Rendement selon l’acidité du sol', 'Yield by soil acidity')}
      points={points}
      xTitle={x('pH du sol', 'Soil pH')}
      yTitle={x('kg par hectare', 'kg per hectare')}
      ySplit={Math.round(points.reduce((a, p) => a + p.y, 0) / Math.max(1, points.length))}
      labelled={points.map((_, i) => i)}
    />
  );
}

function HeatDemo() {
  const x = useTx();
  // Seven days by 24 hours: pickers start at 6 am and slow down in the afternoon heat.
  const grid = useMemo(
    () =>
      Array.from({ length: 7 }, (_, d) =>
        Array.from({ length: 24 }, (_, h) => {
          const morning = Math.max(0, 1 - Math.abs(h - 9) / 5);
          return Math.round(morning * (d === 6 ? 20 : 80) + (series(d + 1, 24, 4, 6)[h] ?? 0));
        }),
      ),
    [],
  );
  return (
    <Heatmap
      title={x('Cueilleurs au travail, par heure', 'Pickers at work, by hour')}
      grid={grid}
      unit=" kg"
    />
  );
}

function SparkDemo() {
  const x = useTx();
  const values = series(5, 30, 62, 18);
  return (
    <div className="flex flex-wrap items-center gap-6 text-sm">
      <span>{x('Sucre (brix), 30 jours', 'Sugar (brix), 30 days')}</span>
      <Sparkline values={values} width={180} height={40} area label={x('Sucre', 'Sugar')} />
    </div>
  );
}

function StatDemo() {
  const x = useTx();
  return (
    <div className="grid grid-cols-2 gap-3">
      <StatTile
        label={x('Récolte de la semaine', 'This week’s harvest')}
        value="7 400"
        unit="kg"
        delta={12}
        trend={series(2, 14, 50, 20)}
      />
      <StatTile
        label={x('Perte aux oiseaux', 'Bird loss')}
        value="3,1"
        unit="%"
        delta={-18}
        deltaGoodWhen="down"
        trend={series(9, 14, 30, 10)}
      />
    </div>
  );
}

function MeterDemo() {
  const x = useTx();
  return (
    <div className="grid max-w-sm gap-3">
      <Meter
        label={x('Humidité du sol', 'Soil moisture')}
        value={31}
        max={60}
        warn={45}
        bad={55}
        format={(v) => `${v} %`}
      />
      <Meter
        label={x('Chambre froide', 'Cold room')}
        value={3.5}
        max={10}
        warn={5}
        bad={7}
        format={(v) => `${v} °C`}
      />
    </div>
  );
}

function ScoreRingDemo() {
  const x = useTx();
  return (
    <div className="flex flex-wrap items-start gap-6">
      <ScoreRing label={x('Qualité des baies', 'Berry quality')} value={91} />
      <ScoreRing label={x('Tri du jour', 'Today’s sorting')} value={64} size={120} />
      <ScoreRing label={x('Chambre froide', 'Cold room')} value={23} size={120} />
    </div>
  );
}

function MapDemo() {
  const x = useTx();
  const regions = useMemo<MapRegion[]>(
    () =>
      FIELDS.map((f) => {
        const lon = -72.45 + f.x / 80000;
        const lat = 48.65 + f.z / 110000;
        const side = Math.sqrt(f.hectares * 10000) / 2;
        const dx = side / 80000;
        const dy = side / 110000;
        return {
          id: f.id,
          name: f.name,
          value: fieldYield(f.id),
          rings: [
            [
              [lon - dx, lat - dy],
              [lon + dx, lat - dy],
              [lon + dx, lat + dy],
              [lon - dx, lat + dy],
            ],
          ],
        };
      }),
    [],
  );
  return (
    <Map2D
      title={x('Rendement par champ', 'Yield per field')}
      regions={regions}
      unit=" kg"
      height={260}
    />
  );
}

function ForceDemo() {
  const lang = useLang();
  const names =
    lang === 'fr'
      ? ['Puits', 'Pompe', 'Vanne nord', 'Vanne sud']
      : ['Well', 'Pump', 'North valve', 'South valve'];
  const nodes = [
    { id: 'well', label: names[0] ?? '', group: 0 },
    { id: 'pump', label: names[1] ?? '', group: 0 },
    { id: 'north', label: names[2] ?? '', group: 1 },
    { id: 'south', label: names[3] ?? '', group: 1 },
    ...FIELDS.slice(0, 4).map((f) => ({ id: f.id, label: f.name, group: 2 })),
  ];
  const links = [
    { source: 'well', target: 'pump' },
    { source: 'pump', target: 'north' },
    { source: 'pump', target: 'south' },
    { source: 'north', target: FIELDS[0]?.id ?? 'f1' },
    { source: 'north', target: FIELDS[1]?.id ?? 'f2' },
    { source: 'south', target: FIELDS[2]?.id ?? 'f3' },
    { source: 'south', target: FIELDS[3]?.id ?? 'f4' },
  ];
  return (
    <ForceGraph
      title={lang === 'fr' ? 'Réseau d’irrigation' : 'Irrigation network'}
      nodes={nodes}
      links={links}
      height={300}
    />
  );
}

function NodeDemo() {
  const x = useTx();
  const graph: Graph = {
    nodes: [
      {
        id: 'well',
        label: x('Puits', 'Well'),
        kind: 'source',
        x: 40,
        y: 60,
        inputs: [],
        outputs: ['eau'],
        preview: '14 L/s',
      },
      {
        id: 'pump',
        label: x('Pompe', 'Pump'),
        kind: 'process',
        x: 260,
        y: 60,
        inputs: ['eau'],
        outputs: ['eau'],
        status: 'done',
      },
      {
        id: 'rows',
        label: x('Rangées 1 à 12', 'Rows 1 to 12'),
        kind: 'output',
        x: 480,
        y: 60,
        inputs: ['eau'],
        outputs: [],
      },
    ],
    edges: [
      { id: 'e1', from: { node: 'well', pin: 0 }, to: { node: 'pump', pin: 0 } },
      { id: 'e2', from: { node: 'pump', pin: 0 }, to: { node: 'rows', pin: 0 } },
    ],
  };
  return <NodeEditor initial={graph} height={240} readOnly />;
}

function PerfDemo() {
  const frames = useMemo<FrameRecord[]>(
    () => series(7, 120, 14, 8).map((ms, i) => ({ t: i * 16, ms: Math.max(4, ms), spans: [] })),
    [],
  );
  return <PerfPanel frames={frames} variant="compact" />;
}

export const CHART_DOCS = [
  doc({
    name: 'BarChart',
    aliases: ['BarList'],
    group: 'charts',
    what: {
      fr: 'Des barres avec valeurs, survol au clavier et tableau de données équivalent pour les lecteurs d’écran.',
      en: 'Bars with values, keyboard hover and an equivalent data table for screen readers.',
    },
    use: {
      fr: 'Pour comparer des quantités entre catégories. Pour une évolution dans le temps, utilisez XYChart.',
      en: 'To compare quantities across categories. For change over time, use XYChart.',
    },
    props: [
      ['title', 'string'],
      ['data', 'Datum[]'],
      ['height', 'number', '200'],
      ['format', '(value: number) => string'],
    ],
    states: ['empty'],
    app: '/',
    where: { fr: 'Le rendement attendu de chaque champ.', en: 'The expected yield of each field.' },
    Demo: BarDemo,
  }),
  doc({
    name: 'Donut',
    group: 'charts',
    what: {
      fr: 'Un anneau de parts, avec légende et version demi-cercle.',
      en: 'A ring of shares, with a legend and a half-circle version.',
    },
    use: {
      fr: 'Pour des parts d’un tout, avec peu de catégories. Au-delà de six parts, préférez des barres.',
      en: 'For parts of a whole, with few categories. Beyond six parts, prefer bars.',
    },
    props: [
      ['title', 'string'],
      ['data', 'Datum[]'],
      ['half', 'boolean', 'false'],
      ['size', 'number', '180'],
    ],
    variants: ['full', 'half'],
    states: ['empty'],
    app: '/',
    where: {
      fr: 'La part de chaque variété dans les buissons.',
      en: 'Each variety’s share of the bushes.',
    },
    Demo: DonutDemo,
  }),
  doc({
    name: 'XYChart',
    wide: true,
    aliases: ['LineChart', 'AreaChart'],
    group: 'charts',
    what: {
      fr: 'Lignes ou aires sur une échelle partagée, zoom, légende et tableau accessible.',
      en: 'Lines or areas on a shared scale, with zoom, a legend and an accessible table.',
    },
    use: {
      fr: 'Pour des séries qui évoluent dans le temps. Pour comparer des catégories, utilisez BarChart.',
      en: 'For series that change over time. To compare categories, use BarChart.',
    },
    props: [
      ['data', 'XYData'],
      ['kind', "'line' | 'area'", "'line'"],
      ['height', 'number', '220'],
      ['zoomable', 'boolean', 'true'],
    ],
    variants: ['line', 'area'],
    states: ['empty'],
    app: '/',
    where: {
      fr: 'L’humidité du sol de deux champs en juin.',
      en: 'The soil moisture of two fields in June.',
    },
    Demo: XYDemo,
  }),
  doc({
    name: 'Heatmap',
    wide: true,
    group: 'charts',
    what: {
      fr: 'Une grille jour par heure colorée selon l’intensité, avec résumé du pic.',
      en: 'A day-by-hour grid coloured by intensity, with a summary of the peak.',
    },
    use: {
      fr: 'Pour repérer un motif sur deux axes (jour et heure, par exemple). Pour des valeurs exactes, ajoutez le tableau.',
      en: 'To spot a pattern on two axes (day and hour, for example). For exact values, add the table.',
    },
    props: [
      ['title', 'string'],
      ['grid', 'number[][]'],
      ['variant', "'cells' | 'dots'", "'cells'"],
      ['unit', 'string'],
      ['scale', "'linear' | 'log'", "'linear'"],
    ],
    variants: ['cells', 'dots'],
    states: ['empty'],
    app: '/',
    where: {
      fr: 'Quand les cueilleurs travaillent, du lundi au dimanche.',
      en: 'When the pickers work, Monday to Sunday.',
    },
    Demo: HeatDemo,
  }),
  doc({
    name: 'Scatter',
    wide: true,
    group: 'charts',
    what: {
      fr: 'Des points sur deux axes (linéaire, log ou temps), avec la taille et la couleur comme mesures en plus.',
      en: 'Points on two axes (linear, log or time), with size and colour as extra measures.',
    },
    use: {
      fr: 'Pour comparer des éléments selon deux mesures et repérer les cas à part. Étiquetez seulement les points qui comptent.',
      en: 'To compare items on two measures and spot the outliers. Label only the points that matter.',
    },
    props: [
      ['title', 'string'],
      ['points', '{ x, y, label, size?, heat? }[]'],
      ['xTitle, yTitle', 'string'],
      ['xScale, yScale', "'linear' | 'log' | 'time'", "'linear'"],
      ['xFormat, yFormat', '(value: number) => string'],
      ['xSplit, ySplit', 'number'],
      ['trend', '[x, y][]'],
      ['labelled', 'number[]'],
      ['height', 'number', '320'],
    ],
    states: ['empty'],
    app: '/',
    where: {
      fr: 'Le rendement de chaque champ selon le pH de son sol.',
      en: 'Each field’s yield by the pH of its soil.',
    },
    Demo: ScatterDemo,
  }),
  doc({
    name: 'Sparkline',
    group: 'charts',
    what: {
      fr: 'Une courbe minuscule sans axes, avec point de survol et flèches du clavier.',
      en: 'A tiny line with no axes, with a hover point and arrow keys.',
    },
    use: {
      fr: 'Pour montrer une tendance dans un espace minuscule, à côté d’un chiffre. Sans axes : jamais seule pour une décision.',
      en: 'To show a trend in a tiny space, next to a number. It has no axes, so never use it alone for a decision.',
    },
    props: [
      ['values', 'number[]'],
      ['width', 'number', '96'],
      ['height', 'number', '28'],
      ['area', 'boolean', 'false'],
      ['labels', 'string[]'],
      ['format', '(value: number) => string'],
    ],
    states: ['empty'],
    app: '/',
    where: {
      fr: 'Le taux de sucre des baies sur 30 jours.',
      en: 'The berries’ sugar level over 30 days.',
    },
    Demo: SparkDemo,
  }),
  doc({
    name: 'StatTile',
    aliases: ['Stat'],
    group: 'charts',
    what: {
      fr: 'Un chiffre clé avec variation (bonne ou mauvaise selon le sens) et petite tendance.',
      en: 'A key number with a change (good or bad depending on direction) and a small trend.',
    },
    use: {
      fr: 'Pour un chiffre clé en haut d’un tableau de bord. Pour plusieurs valeurs à comparer, utilisez un tableau.',
      en: 'For a key number at the top of a dashboard. For several values to compare, use a table.',
    },
    props: [
      ['label', 'string'],
      ['value', 'string | number'],
      ['unit', 'string'],
      ['delta', 'number'],
      ['deltaGoodWhen', "'up' | 'down'", "'up'"],
      ['trend', 'number[]'],
    ],
    app: '/',
    where: {
      fr: 'La récolte de la semaine et la perte aux oiseaux.',
      en: 'This week’s harvest and the bird loss.',
    },
    Demo: StatDemo,
  }),
  doc({
    name: 'Meter',
    group: 'charts',
    what: {
      fr: 'Une jauge avec seuils d’avertissement et de danger, annoncés par icône et par texte.',
      en: 'A gauge with warning and danger thresholds, announced by icon and by text.',
    },
    use: {
      fr: 'Pour une valeur dans une plage connue, avec des seuils. Pour l’avancement d’une tâche, utilisez Progress.',
      en: 'For a value within a known range, with thresholds. For task progress, use Progress.',
    },
    props: [
      ['label', 'string'],
      ['value', 'number'],
      ['max', 'number', '100'],
      ['warn', 'number'],
      ['bad', 'number'],
      ['format', '(value: number) => string'],
    ],
    app: '/',
    where: {
      fr: 'L’humidité du sol et la température de la chambre froide.',
      en: 'The soil moisture and the cold room temperature.',
    },
    Demo: MeterDemo,
  }),
  doc({
    name: 'ScoreRing',
    group: 'charts',
    what: {
      fr: 'Un score de 0 à 100 dessiné en anneau, avec le chiffre au centre. L’anneau devient vert, ambre ou rouge, et le niveau est aussi écrit.',
      en: 'A score from 0 to 100 drawn as a ring with the number in the middle. The ring turns green, amber or red, and the level is also written.',
    },
    use: {
      fr: 'Pour la note principale d’une carte ou d’un en-tête de page. Pour des parts d’un tout, utilisez Donut; pour une valeur avec seuils, Meter.',
      en: 'For the headline score of a card or a page header. For parts of a whole, use Donut; for a value with thresholds, Meter.',
    },
    props: [
      ['label', 'string'],
      ['value', 'number'],
      ['max', 'number', '100'],
      ['goodAt', 'number', '80% of max'],
      ['warnAt', 'number', '50% of max'],
      ['size', 'number', '150'],
      ['format', '(value: number) => string'],
    ],
    app: '/',
    where: {
      fr: 'La qualité des baies au tri, sur le tableau de bord.',
      en: 'The berry quality at sorting, on the dashboard.',
    },
    Demo: ScoreRingDemo,
  }),
  doc({
    name: 'Map2D',
    wide: true,
    group: 'charts',
    what: {
      fr: 'Une carte de régions colorées selon une valeur, avec tableau équivalent.',
      en: 'A map of regions coloured by a value, with an equivalent table.',
    },
    use: {
      fr: 'Pour comparer des régions selon une valeur. Pour des positions exactes, utilisez une vraie carte.',
      en: 'To compare regions by a value. For exact positions, use a real map.',
    },
    props: [
      ['title', 'string'],
      ['regions', 'MapRegion[]'],
      ['unit', 'string'],
      ['width', 'number', '600'],
      ['height', 'number', '400'],
      ['labels', 'Map2DLabels'],
    ],
    states: ['empty'],
    app: '/app/orchard',
    where: {
      fr: 'Les champs de Saint-Félicien, teintés selon leur rendement.',
      en: 'The Saint-Félicien fields, tinted by their yield.',
    },
    Demo: MapDemo,
  }),
  doc({
    name: 'ForceGraph',
    wide: true,
    group: 'charts',
    what: {
      fr: 'Un graphe de nœuds qui s’organise tout seul, avec une vue en liste équivalente.',
      en: 'A node graph that arranges itself, with an equivalent list view.',
    },
    use: {
      fr: 'Pour explorer un réseau de liens dont la forme compte. Pour éditer le graphe, utilisez NodeEditor.',
      en: 'To explore a network whose shape matters. To edit the graph, use NodeEditor.',
    },
    props: [
      ['title', 'string'],
      ['nodes', 'FNode[]'],
      ['links', 'FLink[]'],
      ['height', 'number', '320'],
      ['defaultView', "'graph' | 'list'", "'graph'"],
    ],
    states: ['empty'],
    app: '/app/irrigation',
    where: {
      fr: 'Le réseau d’irrigation : du puits aux champs.',
      en: 'The irrigation network: from the well to the fields.',
    },
    Demo: ForceDemo,
  }),
  doc({
    name: 'NodeEditor',
    wide: true,
    group: 'charts',
    what: {
      fr: 'Un éditeur de graphe de nœuds : fils, broches typées, mini-carte, zoom et annuler-rétablir.',
      en: 'A node-graph editor: wires, typed pins, minimap, zoom and undo-redo.',
    },
    use: {
      fr: 'Pour construire un flux ou un circuit en reliant des nœuds. Pour seulement le regarder, utilisez ForceGraph.',
      en: 'To build a flow or circuit by linking nodes. To only look at it, use ForceGraph.',
    },
    props: [
      ['initial', 'Graph'],
      ['readOnly', 'boolean', 'false'],
      ['height', 'number', '360'],
      ['library', 'LibraryItem[]'],
      ['onChange', '(graph: Graph) => void'],
      ['onRun', '() => void'],
    ],
    states: ['empty', 'error'],
    app: '/app/irrigation',
    where: {
      fr: 'Le circuit d’eau : puits, pompe, rangées 1 à 12.',
      en: 'The water circuit: well, pump, rows 1 to 12.',
    },
    Demo: NodeDemo,
  }),
  doc({
    name: 'PerfPanel',
    group: 'charts',
    what: {
      fr: 'La santé de l’affichage : images par seconde, pires images et baisse auto de la qualité.',
      en: 'Rendering health: frames per second, worst frames and automatic quality lowering.',
    },
    use: {
      fr: 'Pour surveiller la fluidité d’une vue lourde (3D, graphiques) et suivre la baisse automatique de qualité.',
      en: 'To watch the smoothness of a heavy view (3D, charts) and follow the automatic quality drop.',
    },
    props: [
      ['frames', 'FrameRecord[]'],
      ['variant', "'full' | 'compact'", "'full'"],
      ['ladder', 'string[]'],
      ['quality', 'string'],
      ['onQualityChange', '(level, auto) => void'],
    ],
    states: ['empty'],
    app: '/app/orchard',
    where: {
      fr: 'Le tableau de bord de la scène 3D des vergers.',
      en: 'The orchard 3D scene’s health panel.',
    },
    Demo: PerfDemo,
  }),
];
