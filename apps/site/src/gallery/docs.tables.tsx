/**
 * docs.tables.tsx: documentation and live demos of the table-like components of @blue-design/data, with pies.
 *
 * Where it lives: apps/site/src/gallery. Collected by registry.ts.
 * Problem: tables are the heart of the product and must show real rows: here, the pie shop's recipes and bakes.
 * What it does: DataTable, SheetTable, CardGrid, TriageList, Queue and JobQueue, fed by PIES from the farm domain.
 * Gotcha: URL sync is off so ten tables on one page do not fight over the address bar.
 */
import {
  CardGrid,
  type Column,
  DataTable,
  JobQueue,
  Queue,
  type QueueItem,
  SheetTable,
  TriageList,
} from '@blue-design/data';
import { CookingPot, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PIES, type PieRecipe } from '../farm/domain';
import { useLang } from '../useLang';
import { doc } from './types';
import { useTx } from './useTx';

const money = (n: number) => `${n.toFixed(2)} $`;

function usePieColumns(): Column<PieRecipe>[] {
  const x = useTx();
  const lang = useLang();
  return useMemo(
    () => [
      {
        id: 'name',
        header: x('Tarte', 'Pie'),
        accessor: (p) => p.name[lang],
        sortable: true,
        width: 220,
      },
      {
        id: 'berries',
        header: x('Bleuets (g)', 'Berries (g)'),
        accessor: (p) => p.berriesG,
        type: 'number',
        sortable: true,
      },
      {
        id: 'minutes',
        header: x('Cuisson (min)', 'Bake (min)'),
        accessor: (p) => p.minutes,
        type: 'number',
        sortable: true,
      },
      {
        id: 'cost',
        header: x('Coût', 'Cost'),
        accessor: (p) => p.costCad,
        type: 'number',
        sortable: true,
        render: (p) => money(p.costCad),
      },
      {
        id: 'price',
        header: x('Prix', 'Price'),
        accessor: (p) => p.priceCad,
        type: 'number',
        sortable: true,
        render: (p) => money(p.priceCad),
      },
      {
        id: 'margin',
        header: x('Marge', 'Margin'),
        accessor: (p) => Math.round(((p.priceCad - p.costCad) / p.priceCad) * 100),
        type: 'number',
        sortable: true,
        render: (p) => `${Math.round(((p.priceCad - p.costCad) / p.priceCad) * 100)} %`,
      },
      {
        id: 'baked',
        header: x('Cuites', 'Baked'),
        accessor: (p) => p.baked,
        type: 'number',
        sortable: true,
      },
    ],
    [lang, x],
  );
}

function DataTableDemo() {
  const columns = usePieColumns();
  return (
    <DataTable
      id="gallery-pies"
      rows={PIES}
      columns={columns}
      rowId={(p) => p.id}
      urlSync={false}
      height={280}
    />
  );
}

function SheetTableDemo() {
  const columns = usePieColumns();
  return (
    <SheetTable
      id="gallery-pie-sheet"
      rows={PIES}
      columns={columns}
      rowId={(p) => p.id}
      urlSync={false}
      height={240}
    />
  );
}

function CardGridDemo() {
  const x = useTx();
  const lang = useLang();
  const columns = useMemo<Column<PieRecipe>[]>(
    () => [
      { id: 'name', header: x('Tarte', 'Pie'), accessor: (p) => p.name[lang], sortable: true },
      {
        id: 'price',
        header: x('Prix', 'Price'),
        accessor: (p) => p.priceCad,
        type: 'number',
        sortable: true,
        render: (p) => money(p.priceCad),
      },
      {
        id: 'rating',
        header: x('Note', 'Rating'),
        accessor: (p) => p.rating,
        type: 'number',
        sortable: true,
      },
    ],
    [lang, x],
  );
  return (
    <CardGrid
      id="gallery-pie-cards"
      rows={PIES.slice(0, 6)}
      columns={columns}
      rowId={(p) => p.id}
      urlSync={false}
      selectable
      media={(p) => (
        <div className="grid h-20 place-items-center bg-acc/15 text-acc">
          <CookingPot className="size-8" aria-hidden />
          <span className="sr-only">{p.name[lang]}</span>
        </div>
      )}
      badge={(p) => `${p.minutes} min`}
      status={(p) => ({ tone: p.rating >= 4.6 ? 'ok' : 'warn', label: String(p.rating) })}
    />
  );
}

interface FailedBake {
  id: string;
  pie: string;
  reason: 'soggy' | 'burnt' | 'raw';
  oven: string;
}

const FAILED: FailedBake[] = [
  { id: 'b1', pie: 'classic', reason: 'soggy', oven: '1' },
  { id: 'b2', pie: 'lattice', reason: 'burnt', oven: '2' },
  { id: 'b3', pie: 'classic', reason: 'soggy', oven: '1' },
  { id: 'b4', pie: PIES[2]?.id ?? 'classic', reason: 'raw', oven: '2' },
];

function TriageDemo() {
  const x = useTx();
  const lang = useLang();
  const [rows, setRows] = useState(FAILED);
  const reasons = {
    soggy: x('Fond détrempé', 'Soggy bottom'),
    burnt: x('Trop cuite', 'Burnt'),
    raw: x('Pas assez cuite', 'Underbaked'),
  };
  return (
    <TriageList
      id="gallery-failed-bakes"
      rows={rows}
      rowId={(r) => r.id}
      groupOf={(r) => r.reason}
      groupLabel={(k) => reasons[k as FailedBake['reason']]}
      title={(r) => PIES.find((p) => p.id === r.pie)?.name[lang] ?? r.pie}
      meta={(r) => `${x('Four', 'Oven')} ${r.oven}`}
      emptyText={x(
        'Aucune tarte ratée. Biscuit est déçu.',
        'No failed pies. Biscuit is disappointed.',
      )}
      bulkActions={[
        {
          id: 'bin',
          label: x('Donner à Biscuit', 'Give to Biscuit'),
          icon: <Trash2 className="size-4" />,
          onRun: (picked) =>
            setRows((all) => all.filter((r) => !picked.some((p) => p.id === r.id))),
        },
      ]}
    />
  );
}

const bakeQueue = (x: (fr: string, en: string) => string): QueueItem[] => [
  { id: 'q1', title: x('Tarte classique x6', 'Classic pie x6'), status: 'done' },
  { id: 'q2', title: x('Croisillons x4', 'Lattice-top x4'), status: 'running', progress: 0.55 },
  { id: 'q3', title: x('Crumble x8', 'Crumble x8'), status: 'waiting' },
  { id: 'q4', title: x('Tarte au sirop d’érable x2', 'Maple syrup pie x2'), status: 'failed' },
];

function QueueDemo() {
  const x = useTx();
  const [items, setItems] = useState(() => bakeQueue(x));
  return (
    <Queue
      items={items}
      onChange={setItems}
      onRetry={(id) =>
        setItems((all) => all.map((i) => (i.id === id ? { ...i, status: 'waiting' } : i)))
      }
    />
  );
}

function JobQueueDemo() {
  const x = useTx();
  const [items, setItems] = useState(() => bakeQueue(x));
  const [paused, setPaused] = useState(false);
  return (
    <JobQueue
      items={items}
      onChange={setItems}
      paused={paused}
      onPause={() => setPaused(true)}
      onResume={() => setPaused(false)}
      onStop={() => setItems((all) => all.filter((i) => i.status !== 'waiting'))}
      onRetry={(id) =>
        setItems((all) => all.map((i) => (i.id === id ? { ...i, status: 'waiting' } : i)))
      }
      rate={0.4}
    />
  );
}

export const TABLE_DOCS = [
  doc({
    name: 'DataTable',
    wide: true,
    group: 'data',
    what: {
      fr: 'Un tableau de vraies données : tri, recherche, filtres, regroupement, colonnes déplaçables, 10 000 lignes sans effort.',
      en: 'A table for real data: sort, search, filters, grouping, movable columns, 10,000 rows without effort.',
    },
    use: {
      fr: 'Pour comparer, trier et filtrer de nombreuses lignes de même forme. Pour quelques éléments visuels, utilisez CardGrid.',
      en: 'To compare, sort and filter many rows of the same shape. For a few visual items, use CardGrid.',
    },
    props: [
      ['id', 'string'],
      ['rows', 'readonly T[]'],
      ['columns', 'readonly Column<T>[]'],
      ['rowId', '(row: T) => string'],
      ['groupModes', 'readonly GroupMode<T>[]'],
      ['onEdit', '(row, columnId, value) => void'],
      ['urlSync', 'boolean', 'true'],
      ['height', 'number'],
      ['emptyText', 'string'],
    ],
    states: ['empty', 'loading'],
    app: '/app/kitchen',
    where: {
      fr: 'Le tableau des recettes : coût, prix et marge de chaque tarte.',
      en: 'The recipe table: cost, price and margin of every pie.',
    },
    Demo: DataTableDemo,
  }),
  doc({
    name: 'SheetTable',
    wide: true,
    group: 'data',
    what: {
      fr: 'Le même tableau, en chiffrier : cellules sélectionnables, édition au clavier, copier-coller.',
      en: 'The same table as a spreadsheet: selectable cells, keyboard editing, copy and paste.',
    },
    use: {
      fr: 'Pour des cellules qu’on édite et calcule comme dans un tableur. Pour la lecture seule, utilisez DataTable.',
      en: 'For cells that are edited and calculated like a spreadsheet. For read-only data, use DataTable.',
    },
    props: [
      ['id', 'string'],
      ['rows', 'readonly T[]'],
      ['columns', 'readonly Column<T>[]'],
      ['rowId', '(row: T) => string'],
      ['onEdit', '(row, columnId, value) => void'],
    ],
    states: ['empty'],
    app: '/app/yields',
    where: {
      fr: 'Le chiffrier des coûts d’ingrédients.',
      en: 'The ingredient cost sheet.',
    },
    Demo: SheetTableDemo,
  }),
  doc({
    name: 'CardGrid',
    wide: true,
    group: 'data',
    what: {
      fr: 'Les mêmes données en cartes : image, pastille d’état, sélection, regroupement des semblables.',
      en: 'The same data as cards: thumbnail, status dot, selection, grouping of similar ones.',
    },
    use: {
      fr: 'Pour des éléments qui se reconnaissent à l’image. Pour comparer des valeurs, utilisez DataTable.',
      en: 'For items recognised by their picture. To compare values, use DataTable.',
    },
    props: [
      ['selectable', 'boolean', 'false'],
      ['media', '(row: T) => ReactNode'],
      ['badge', '(row: T) => ReactNode'],
      ['status', '(row: T) => CardStatus'],
      ['groupSimilar', '{ active, onToggle }'],
      ['onOpen', '(row: T) => void'],
    ],
    states: ['empty'],
    app: '/app/kitchen',
    where: {
      fr: 'La vitrine des tartes, avec la note de chaque recette.',
      en: 'The pie shelf, with each recipe’s rating.',
    },
    Demo: CardGridDemo,
  }),
  doc({
    name: 'TriageList',
    aliases: ['Triage'],
    group: 'data',
    what: {
      fr: 'Des lignes groupées à trier vite : sélection multiple et actions sur le groupe ou la sélection.',
      en: 'Grouped rows to sort through fast: multi-select and actions on a group or the selection.',
    },
    use: {
      fr: 'Pour trier vite un grand nombre d’éléments, par groupe ou par sélection.',
      en: 'To sort through many items quickly, by group or by selection.',
    },
    props: [
      ['id', 'string'],
      ['rows', 'readonly T[]'],
      ['groupOf', '(row: T) => string'],
      ['groupLabel', '(key: string) => string'],
      ['title', '(row: T) => ReactNode'],
      ['bulkActions', 'TriageAction<T>[]'],
      ['groupAction', 'TriageAction<T>'],
    ],
    states: ['empty'],
    app: '/app/kitchen',
    where: {
      fr: 'Les tartes ratées, classées par cause.',
      en: 'Failed bakes sorted by cause.',
    },
    Demo: TriageDemo,
  }),
  doc({
    name: 'Queue',
    group: 'data',
    what: {
      fr: 'Une file de tâches en attente, en cours, finies ou échouées, avec reprise.',
      en: 'A queue of waiting, running, finished and failed tasks, with retry.',
    },
    use: {
      fr: 'Pour montrer des tâches en attente, en cours, finies ou échouées, avec reprise.',
      en: 'To show tasks that are waiting, running, done or failed, with retry.',
    },
    props: [
      ['items', 'QueueItem[]'],
      ['onChange', '(items: QueueItem[]) => void'],
      ['onRetry', '(id: string) => void'],
      ['state', "'ready' | 'loading' | 'error'", "'ready'"],
    ],
    states: ['empty', 'loading', 'error'],
    app: '/app/kitchen',
    where: {
      fr: 'La file du four : six classiques, quatre croisillons, un échec.',
      en: 'The oven queue: six classics, four lattices, one failure.',
    },
    Demo: QueueDemo,
  }),
  doc({
    name: 'JobQueue',
    group: 'data',
    what: {
      fr: 'La file avec pause, reprise, arrêt et débit : pour les travaux longs.',
      en: 'The queue with pause, resume, stop and throughput: for long jobs.',
    },
    use: {
      fr: 'Pour des travaux longs qu’on veut pouvoir mettre en pause, reprendre ou arrêter.',
      en: 'For long jobs that people need to pause, resume or stop.',
    },
    props: [
      ['items', 'QueueItem[]'],
      ['paused', 'boolean'],
      ['onPause', '() => void'],
      ['onResume', '() => void'],
      ['onStop', '() => void'],
      ['onRetry', '(id: string) => void'],
      ['rate', 'number'],
      ['state', "'ready' | 'loading' | 'error'", "'ready'"],
    ],
    states: ['empty', 'loading', 'error'],
    app: '/app/kitchen',
    where: {
      fr: 'La cuisson du matin, avec pause et reprise.',
      en: 'The morning bake, with pause and resume.',
    },
    Demo: JobQueueDemo,
  }),
];
