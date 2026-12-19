/**
 * docs.planning.tsx: documentation and live demos of the day planner, the priority triangle, the verdict card and
 * the timeline with stops.
 *
 * Where it lives: apps/site/src/gallery. Collected by registry.ts.
 * Problem: these four came from Blue List and Folding and had no entry on the Components page.
 * What it does: one doc each, with a day of work at the farm and a pie box to fold.
 * Gotcha: the planner's clock is frozen at 10:20, so the page looks the same at any hour. StopTimeline lives in
 * @blue-design/three, so it loads only when its demo scrolls into view and Three.js stays out of the page bundle.
 */
import {
  DayPlanner,
  type PlanBlock,
  type PriorityInputs,
  PriorityTriangle,
  type VerdictIssue,
  VerdictPanel,
} from '@blue-design/data';
import { Box, Package, Square } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { doc } from './types';
import { useTx } from './useTx';

const StopTimeline = lazy(() =>
  import('@blue-design/three').then((m) => ({ default: m.StopTimeline })),
);

const at = (hour: number, minute = 0) => hour * 60 + minute;

function DayPlannerDemo() {
  const x = useTx();
  const [blocks, setBlocks] = useState<PlanBlock[]>(() => [
    {
      id: 'pick',
      title: x('Cueillir le Champ du Ruisseau', 'Pick Champ du Ruisseau'),
      start: at(7),
      end: at(9, 30),
      kind: 'fixed',
      done: true,
    },
    {
      id: 'nets',
      title: x('Réparer les filets', 'Mend the nets'),
      start: at(10),
      end: at(11),
      kind: 'fixed',
      accent: 'var(--ap-warn)',
      progress: 0.4,
    },
    {
      id: 'delivery',
      title: x('Livraison à la coopérative', 'Delivery to the co-op'),
      start: at(13),
      end: at(14),
      kind: 'fixed',
      accent: 'var(--ap-info)',
    },
    {
      id: 'ph',
      title: x('Mesurer le pH du sol', 'Measure the soil pH'),
      start: at(14),
      end: at(14, 45),
      kind: 'flow',
    },
  ]);
  return (
    <DayPlanner
      blocks={blocks}
      now={at(10, 20)}
      onChange={(id, start, end) =>
        setBlocks((list) => list.map((b) => (b.id === id ? { ...b, start, end } : b)))
      }
      onAdd={(start, end) =>
        setBlocks((list) => [
          ...list,
          {
            id: `new-${start}-${list.length}`,
            title: x('Nouvelle tâche', 'New task'),
            start,
            end,
            kind: 'fixed',
          },
        ])
      }
      onRemove={(id) => setBlocks((list) => list.filter((b) => b.id !== id))}
    />
  );
}

function PriorityTriangleDemo() {
  const [value, setValue] = useState<PriorityInputs>({ impact: 4, urgency: 3, ease: 6 });
  return <PriorityTriangle value={value} onChange={setValue} />;
}

function VerdictPanelDemo() {
  const x = useTx();
  const [fixed, setFixed] = useState<readonly string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const all: VerdictIssue[] = [
    {
      id: 'lid',
      severity: 'error',
      text: x(
        'Le couvercle ne touche pas le bord de la boîte.',
        'The lid does not reach the box edge.',
      ),
      fixable: true,
    },
    {
      id: 'flap',
      severity: 'warning',
      text: x('Un rabat est plus étroit que 10 mm.', 'One flap is narrower than 10 mm.'),
      fixable: true,
    },
    {
      id: 'paper',
      severity: 'info',
      text: x('La boîte tient sur une feuille lettre.', 'The box fits on one letter sheet.'),
    },
  ];
  const issues = all.filter((i) => !fixed.includes(i.id));
  return (
    <VerdictPanel
      issues={issues}
      selectedId={selected}
      onSelect={setSelected}
      onFix={(id) => setFixed((list) => [...list, id])}
      onFixAll={() => setFixed(all.filter((i) => i.fixable).map((i) => i.id))}
    />
  );
}

function StopTimelineDemo() {
  const x = useTx();
  const [angle, setAngle] = useState(90);
  return (
    <Suspense fallback={<div className="min-h-24" aria-busy="true" />}>
      <StopTimeline
        value={angle}
        onChange={setAngle}
        sliderLabel={x('Angle de pliage de la boîte à tarte', 'Pie box fold angle')}
        stops={[
          { id: 'flat', value: 0, label: x('À plat', 'Flat'), icon: <Square size={16} /> },
          { id: 'half', value: 90, label: x('À moitié', 'Half'), icon: <Box size={16} /> },
          { id: 'closed', value: 180, label: x('Fermée', 'Closed'), icon: <Package size={16} /> },
        ]}
      />
    </Suspense>
  );
}

export const PLANNING_DOCS = [
  doc({
    name: 'DayPlanner',
    wide: true,
    group: 'data',
    what: {
      fr: 'Une journée sur une ligne du temps : des blocs que l’on glisse, étire, ajoute ou supprime, à la souris ou au clavier.',
      en: 'One day on a timeline: blocks you drag, resize, add or remove, with the mouse or the keyboard.',
    },
    use: {
      fr: 'Pour planifier les heures d’une seule journée. Pour un mois, utilisez Calendar; pour un projet, Gantt.',
      en: 'To plan the hours of a single day. For a month, use Calendar; for a project, Gantt.',
    },
    props: [
      ['blocks', 'PlanBlock[]'],
      ['now', 'number'],
      ['onChange', '(id: string, start: number, end: number) => void'],
      ['onAdd', '(start: number, end: number) => void'],
      ['onRemove', '(id: string) => void'],
      ['onOpen', '(id: string) => void'],
      ['from', 'number', '360'],
      ['to', 'number', '1140'],
      ['zoom', 'number', '56'],
    ],
    states: ['empty'],
    app: '/app/kitchen',
    where: {
      fr: 'Une journée de récolte, vue à 10 h 20.',
      en: 'A harvest day, seen at 10:20.',
    },
    Demo: DayPlannerDemo,
  }),
  doc({
    name: 'PriorityTriangle',
    group: 'data',
    what: {
      fr: 'Un triangle à trois poignées (impact, urgence, facilité) qui calcule la priorité d’une tâche.',
      en: 'A triangle with three handles (impact, urgency, ease) that works out the priority of a task.',
    },
    use: {
      fr: 'Pour juger une tâche sur trois critères d’un seul geste. Pour un seul critère, utilisez Slider.',
      en: 'To judge a task on three measures in one gesture. For a single measure, use Slider.',
    },
    props: [
      ['value', '{ impact, urgency, ease }'],
      ['onChange', '(next: PriorityInputs) => void'],
    ],
    app: '/app/kitchen',
    where: {
      fr: 'La priorité de la réparation des filets.',
      en: 'The priority of mending the nets.',
    },
    Demo: PriorityTriangleDemo,
  }),
  doc({
    name: 'VerdictPanel',
    group: 'data',
    what: {
      fr: 'Un verdict en tête (correct, à surveiller, à corriger), puis la liste des problèmes, avec un bouton pour les corriger.',
      en: 'A verdict at the top (fine, caution, needs fixing), then the list of issues, with a button to fix them.',
    },
    use: {
      fr: 'Pour le résultat d’une vérification à plusieurs points. Pour un seul message, utilisez Alert.',
      en: 'For the result of a check with several points. For a single message, use Alert.',
    },
    props: [
      ['issues', 'VerdictIssue[]'],
      ['selectedId', 'string | null'],
      ['onSelect', '(id: string | null) => void'],
      ['onFix', '(id: string) => void'],
      ['onFixAll', '() => void'],
    ],
    states: ['empty'],
    app: '/app/kitchen',
    where: {
      fr: 'La vérification d’une boîte à tarte avant l’impression.',
      en: 'Checking a pie box before printing it.',
    },
    Demo: VerdictPanelDemo,
  }),
  doc({
    name: 'StopTimeline',
    group: 'three',
    what: {
      fr: 'Un curseur avec des arrêts nommés, une lecture animée dans les deux sens et un choix de vitesse.',
      en: 'A slider with named stops, animated playback both ways and a choice of speed.',
    },
    use: {
      fr: 'Pour faire avancer une animation ou une scène 3D entre des étapes connues. Pour une simple valeur, utilisez Slider.',
      en: 'To move an animation or a 3D scene between known steps. For a plain value, use Slider.',
    },
    props: [
      ['value', 'number'],
      ['onChange', '(value: number) => void'],
      ['stops', 'TimelineStopButton[]'],
      ['sliderLabel', 'string'],
      ['min', 'number', '0'],
      ['max', 'number', '180'],
      ['step', 'number', '0.5'],
      ['unit', 'string', "'°'"],
      ['stateLabel', 'string'],
    ],
    app: '/app/orchard',
    where: {
      fr: 'Le pliage d’une boîte à tarte, de la feuille à plat à la boîte fermée.',
      en: 'Folding a pie box, from the flat sheet to the closed box.',
    },
    Demo: StopTimelineDemo,
  }),
];
