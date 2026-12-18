/**
 * docs.boards.tsx: documentation and live demos of the boards, trees and editors of @blue-design/data.
 *
 * Where it lives: apps/site/src/gallery. Collected by registry.ts.
 * Problem: boards and trees need a story with several people and dates; the farm already has one.
 * What it does: Kanban, Calendar, Gantt, MindMap, Tree, Hierarchy, Inspector, Documents and WatchedFolder,
 * fed by TASKS, FIELDS and CREW from the farm domain.
 * Gotcha: Documents keeps its text in a throwaway in-memory store, so the page never writes to localStorage.
 */
import {
  type BoardItem,
  Calendar,
  Documents,
  Gantt,
  type GanttTask,
  Hierarchy,
  Inspector,
  Kanban,
  type KeyValueStore,
  MindMap,
  type MindNode,
  Tree,
  type TreeNode,
  WatchedFolder,
} from '@blue-design/data';
import { Sprout } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { FARM, FIELDS, TASKS, VARIETIES } from '../farm/domain';
import { useLang } from '../useLang';
import { doc } from './types';
import { useTx } from './useTx';

const addDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

function KanbanDemo() {
  const x = useTx();
  const lang = useLang();
  const columns = [
    { id: 'todo', title: x('À faire', 'To do') },
    { id: 'doing', title: x('En cours', 'Doing') },
    { id: 'done', title: x('Fait', 'Done') },
  ];
  const [items, setItems] = useState<BoardItem[]>(() =>
    TASKS.filter((t) => ['todo', 'doing', 'done'].includes(t.stage))
      .slice(0, 9)
      .map((t) => ({ id: t.id, title: t.title[lang], column: t.stage, date: t.start })),
  );
  return <Kanban items={items} columns={columns} onChange={setItems} />;
}

function CalendarDemo() {
  const lang = useLang();
  const items = useMemo<BoardItem[]>(
    () => TASKS.map((t) => ({ id: t.id, title: t.title[lang], date: t.start, tone: 'acc' })),
    [lang],
  );
  return <Calendar items={items} initial="2026-07-20" locale={lang} />;
}

function GanttDemo() {
  const lang = useLang();
  const tasks = useMemo<GanttTask[]>(
    () =>
      TASKS.slice(0, 7).map((t) => ({
        id: t.id,
        title: t.title[lang],
        start: t.start,
        end: addDays(t.start, Math.max(0, t.days - 1)),
        progress: t.stage === 'done' ? 1 : t.stage === 'doing' ? 0.5 : 0,
        tone: t.stage === 'done' ? 'ok' : 'acc',
      })),
    [lang],
  );
  return <Gantt tasks={tasks} />;
}

function MindMapDemo() {
  const x = useTx();
  const nodes: MindNode[] = [
    { id: 'farm', title: FARM.name },
    { id: 'fields', title: x('Champs', 'Fields'), parent: 'farm' },
    { id: 'crew', title: x('Équipe', 'Crew'), parent: 'farm' },
    { id: 'sales', title: x('Ventes', 'Sales'), parent: 'farm' },
    ...FIELDS.slice(0, 3).map((f) => ({ id: f.id, title: f.name, parent: 'fields' })),
    { id: 'pies', title: x('Tartes', 'Pies'), parent: 'sales' },
    { id: 'fresh', title: x('Bleuets frais', 'Fresh berries'), parent: 'sales' },
    { id: 'biscuit', title: 'Biscuit (QA)', parent: 'crew' },
  ];
  const [selected, setSelected] = useState('farm');
  return <MindMap nodes={nodes} selectedId={selected} onSelect={setSelected} />;
}

function TreeDemo() {
  const x = useTx();
  const [nodes, setNodes] = useState<TreeNode[]>(() => [
    { id: 'farm', parentId: null, label: FARM.name },
    ...FIELDS.slice(0, 3).map((f) => ({ id: f.id, parentId: 'farm', label: f.name })),
    { id: 'r1', parentId: FIELDS[0]?.id ?? 'f1', label: x('Rangée 1 à 12', 'Rows 1 to 12') },
    { id: 'r2', parentId: FIELDS[0]?.id ?? 'f1', label: x('Rangée 13 à 24', 'Rows 13 to 24') },
    { id: 'barn', parentId: 'farm', label: x('Grange et chambre froide', 'Barn and cold room') },
  ]);
  const [selected, setSelected] = useState<string | null>('f1');
  return <Tree nodes={nodes} onChange={setNodes} selectedId={selected} onSelect={setSelected} />;
}

function HierarchyDemo() {
  const x = useTx();
  const [selected, setSelected] = useState<string | null>(FIELDS[0]?.id ?? null);
  return (
    <Hierarchy
      title={x('Champs', 'Fields')}
      items={FIELDS.map((f) => ({ id: f.id, label: f.name, icon: Sprout, meta: f.status }))}
      selectedId={selected}
      onSelect={setSelected}
    />
  );
}

function InspectorDemo() {
  const x = useTx();
  const field = FIELDS[0];
  const [values, setValues] = useState<Record<string, Record<string, unknown>>>({
    field: {
      name: field?.name ?? '',
      variety: VARIETIES[0]?.name ?? '',
      soilPh: field?.soilPh ?? 4.8,
      nets: true,
    },
  });
  return (
    <Inspector
      title={x('Champ sélectionné', 'Selected field')}
      sections={[
        {
          id: 'field',
          title: x('Champ', 'Field'),
          fields: [
            { key: 'name', label: x('Nom', 'Name'), type: 'text' },
            {
              key: 'variety',
              label: x('Variété', 'Variety'),
              type: 'select',
              options: VARIETIES.map((v) => v.name),
            },
            {
              key: 'soilPh',
              label: x('pH du sol', 'Soil pH'),
              type: 'range',
              min: 3.5,
              max: 7,
              step: 0.1,
            },
            { key: 'nets', label: x('Filets posés', 'Nets up'), type: 'boolean' },
          ],
        },
      ]}
      values={values}
      onChange={(section, key, value) =>
        setValues((v) => ({ ...v, [section]: { ...v[section], [key]: value } }))
      }
    />
  );
}

/** A store that lives and dies with the page, so the demo never touches localStorage. */
const memoryStore = (): KeyValueStore => {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
};

function DocumentsDemo() {
  const x = useTx();
  const store = useRef(memoryStore());
  return (
    <Documents
      store={store.current}
      storeKey="gallery-field-journal"
      defaultTitle={x('Journal du Champ du Ruisseau', 'Champ du Ruisseau journal')}
      labels={{
        title: x('Titre', 'Title'),
        titlePlaceholder: x('Sans titre', 'Untitled'),
        body: x('Journal', 'Journal'),
        bodyPlaceholder: x(
          'Notez la floraison, la météo, les visiteurs…',
          'Note the flowering, the weather, the visitors…',
        ),
        bold: x('Gras', 'Bold'),
        italic: x('Italique', 'Italic'),
        heading1: x('Titre 1', 'Heading 1'),
        heading2: x('Titre 2', 'Heading 2'),
        heading3: x('Titre 3', 'Heading 3'),
        saving: x('Enregistrement…', 'Saving…'),
        saved: x('Enregistré', 'Saved'),
      }}
    />
  );
}

function WatchedFolderDemo() {
  const x = useTx();
  const [minutes, setMinutes] = useState(15);
  const [active, setActive] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [last, setLast] = useState<string | undefined>();
  return (
    <WatchedFolder
      path="/photos/champ-du-ruisseau"
      intervalMinutes={minutes}
      onIntervalChange={setMinutes}
      active={active}
      onToggleActive={setActive}
      scanning={scanning}
      progress={scanning ? x('120 sur 800 photos', '120 of 800 photos') : undefined}
      lastScan={last}
      lastResult={
        last ? x('3 feuilles suspectes trouvées', '3 suspicious leaves found') : undefined
      }
      onScanNow={() => {
        setScanning(true);
        window.setTimeout(() => {
          setScanning(false);
          setLast(new Date().toLocaleTimeString());
        }, 1500);
      }}
    />
  );
}

export const BOARD_DOCS = [
  doc({
    name: 'Kanban',
    wide: true,
    aliases: ['KanbanBoard'],
    group: 'data',
    what: {
      fr: 'Un tableau de colonnes où l’on glisse des cartes. Sur téléphone, une colonne à la fois.',
      en: 'A board of columns where you drag cards. On a phone, one column at a time.',
    },
    use: {
      fr: 'Pour suivre des éléments qui changent d’étape (à faire, en cours, fini). Pour un simple classement, préférez une liste triée.',
      en: 'To follow items that move through stages (to do, doing, done). For a plain ranking, prefer a sorted list.',
    },
    props: [
      ['items', 'BoardItem[]'],
      ['columns', 'KanbanColumn[]'],
      ['onChange', '(items: BoardItem[]) => void'],
      ['variant', "'lanes' | 'tabs'", "'lanes'"],
    ],
    variants: ['lanes', 'tabs'],
    states: ['empty'],
    app: '/app/kitchen',
    where: {
      fr: 'Les tâches de la ferme, en colonnes.',
      en: 'The farm’s tasks, in columns.',
    },
    Demo: KanbanDemo,
  }),
  doc({
    name: 'Calendar',
    wide: true,
    group: 'data',
    what: {
      fr: 'Un calendrier mensuel qui affiche des éléments datés, avec départ de semaine et langue.',
      en: 'A month calendar that shows dated items, with week start and language.',
    },
    use: {
      fr: 'Pour placer des éléments sur des dates précises. Pour des durées qui se chevauchent, utilisez Gantt.',
      en: 'To place items on exact dates. For overlapping durations, use Gantt.',
    },
    props: [
      ['items', 'BoardItem[]'],
      ['initial', 'string'],
      ['weekStart', '0 | 1', '1'],
      ['locale', 'string', "'en'"],
      ['onSelectItem', '(id: string) => void'],
    ],
    states: ['empty'],
    app: '/app/kitchen',
    where: {
      fr: 'La saison : floraison, filets, cueillette et cuisson.',
      en: 'The season: flowering, nets, picking and baking.',
    },
    Demo: CalendarDemo,
  }),
  doc({
    name: 'Gantt',
    wide: true,
    group: 'data',
    what: {
      fr: 'Des barres sur une ligne du temps, déplaçables à la souris et au clavier.',
      en: 'Bars on a timeline, movable with the mouse and the keyboard.',
    },
    use: {
      fr: 'Pour planifier des tâches qui ont une durée et des dépendances. Pour des événements ponctuels, utilisez Calendar.',
      en: 'To plan tasks that have a duration and dependencies. For one-off events, use Calendar.',
    },
    props: [
      ['tasks', 'GanttTask[]'],
      ['labels', 'GanttLabels'],
      ['onSelectTask', '(id: string) => void'],
      ['onChangeTask', '(task: GanttTask) => void'],
      ['showOccupancy', 'boolean', 'false'],
    ],
    states: ['empty'],
    app: '/app/kitchen',
    where: {
      fr: 'Le calendrier de la cueillette, champ par champ.',
      en: 'The picking schedule, field by field.',
    },
    Demo: GanttDemo,
  }),
  doc({
    name: 'MindMap',
    wide: true,
    group: 'data',
    what: {
      fr: 'Une carte d’idées mise en page toute seule, à partir d’une liste de nœuds et de parents.',
      en: 'A mind map laid out by itself from a list of nodes and parents.',
    },
    use: {
      fr: 'Pour explorer ou présenter des idées reliées. Pour des données qui doivent se trier ou se filtrer, utilisez DataTable.',
      en: 'To explore or present linked ideas. For data that must be sorted or filtered, use DataTable.',
    },
    props: [
      ['nodes', 'MindNode[]'],
      ['selectedId', 'string'],
      ['onSelect', '(id: string) => void'],
      ['labels', 'MindMapLabels'],
    ],
    states: ['empty'],
    app: '/app/kitchen',
    where: {
      fr: 'La ferme en une image : champs, équipe, ventes.',
      en: 'The farm in one picture: fields, crew, sales.',
    },
    Demo: MindMapDemo,
  }),
  doc({
    name: 'Tree',
    group: 'data',
    what: {
      fr: 'Un arbre pliable, avec glisser-déposer, renommage et sélection.',
      en: 'A collapsible tree with drag and drop, rename and selection.',
    },
    use: {
      fr: 'Pour une hiérarchie profonde qu’on parcourt et réorganise. Pour une liste à un seul niveau, utilisez Hierarchy.',
      en: 'For a deep hierarchy that people browse and reorganise. For a single level, use Hierarchy.',
    },
    props: [
      ['nodes', 'TreeNode[]'],
      ['onChange', '(nodes: TreeNode[]) => void'],
      ['selectedId', 'string | null'],
      ['onSelect', '(id, event) => void'],
      ['onRename', '(id, label) => void'],
      ['variant', "'outline' | 'layers'", "'outline'"],
    ],
    variants: ['outline', 'layers'],
    states: ['empty'],
    app: '/app/kitchen',
    where: {
      fr: 'La ferme, ses champs et leurs rangées.',
      en: 'The farm, its fields and their rows.',
    },
    Demo: TreeDemo,
  }),
  doc({
    name: 'Hierarchy',
    group: 'data',
    what: {
      fr: 'Une liste plate d’objets avec icône, couleur et étiquette, comme le panneau d’une scène.',
      en: 'A flat list of objects with icon, colour and tag, like a scene panel.',
    },
    use: {
      fr: 'Pour lister les objets d’une scène ou d’un document, un niveau à la fois, avec icône et couleur.',
      en: 'To list the objects of a scene or document, one level at a time, with an icon and a colour.',
    },
    props: [
      ['items', 'HierarchyRow[]'],
      ['selectedId', 'string | null'],
      ['onSelect', '(id: string) => void'],
      ['title', 'string'],
    ],
    states: ['empty'],
    app: '/app/orchard',
    where: {
      fr: 'Les champs de la scène 3D, du Ruisseau au Lac.',
      en: 'The fields of the 3D scene, from the Creek to the Lake.',
    },
    Demo: HierarchyDemo,
  }),
  doc({
    name: 'Inspector',
    group: 'data',
    what: {
      fr: 'Un panneau de propriétés construit à partir d’un schéma : texte, curseur, case, liste, couleur, date.',
      en: 'A properties panel built from a schema: text, slider, checkbox, list, colour, date.',
    },
    use: {
      fr: 'Pour modifier les propriétés de l’élément sélectionné sans quitter la vue. Pour un formulaire à remplir en entier, utilisez des champs.',
      en: 'To edit the properties of the selected item without leaving the view. For a form to fill in completely, use fields.',
    },
    props: [
      ['sections', 'SectionSpec[]'],
      ['values', 'Record<string, Record<string, unknown>>'],
      ['onChange', '(section, key, value) => void'],
      ['variant', "'docked' | 'floating'", "'docked'"],
      ['onClose', '() => void'],
    ],
    variants: ['docked', 'floating'],
    states: ['empty'],
    app: '/app/kitchen',
    where: {
      fr: 'La fiche d’un champ : variété, pH, filets.',
      en: 'A field’s card: variety, pH, nets.',
    },
    Demo: InspectorDemo,
  }),
  doc({
    name: 'Documents',
    wide: true,
    group: 'data',
    what: {
      fr: 'Un document riche avec titre, gras, italique, titres et enregistrement automatique.',
      en: 'A rich document with title, bold, italic, headings and autosave.',
    },
    use: {
      fr: 'Pour des textes longs qu’on écrit et garde (notes, journaux). Pour une note d’une ligne, utilisez Textarea.',
      en: 'For long texts that people write and keep (notes, journals). For a one-line note, use Textarea.',
    },
    props: [
      ['store', 'KeyValueStore'],
      ['storeKey', 'string'],
      ['defaultTitle', 'string'],
      ['autosaveMs', 'number', '500'],
      ['labels', 'DocumentLabels'],
    ],
    states: ['empty'],
    app: '/app/journal',
    where: {
      fr: 'Le journal de champ.',
      en: 'The field journal.',
    },
    Demo: DocumentsDemo,
  }),
  doc({
    name: 'WatchedFolder',
    group: 'data',
    what: {
      fr: 'Le réglage d’un dossier surveillé : intervalle, analyse immédiate, progression et résultat.',
      en: 'The settings of a watched folder: interval, scan now, progress and result.',
    },
    use: {
      fr: 'Pour lancer une analyse automatique sur un dossier, à intervalle fixe ou sur demande.',
      en: 'To run an automatic analysis on a folder, at a fixed interval or on demand.',
    },
    props: [
      ['path', 'string'],
      ['intervalMinutes', 'number'],
      ['active', 'boolean'],
      ['onScanNow', '() => void'],
      ['scanning', 'boolean', 'false'],
      ['lastScan', 'string'],
      ['error', 'string'],
    ],
    states: ['loading', 'error'],
    app: '/app/leaf-scanner',
    where: {
      fr: 'Le dossier de photos de feuilles analysé toutes les 15 minutes.',
      en: 'The leaf photo folder scanned every 15 minutes.',
    },
    Demo: WatchedFolderDemo,
  }),
];
