/**
 * demos.tsx: sample tasks and small demo components that show every @blue-design/data view working.
 *
 * Context: the data views of @blue-design/data are documented on the wiki and in the demo app. Those pages
 * need believable records, and they need the same ones every time so screenshots and tests agree.
 * What it implements: the Task entity (a title, a plan with status, estimate, due date and owner,
 * and look settings), seedTasks (a repeatable list of tasks), and one demo per view: LedgerDemo
 * (10,000 rows), TreeDemo, InspectorDemo, KanbanDemo and CalendarDemo.
 * The point is the one-data-source idea: every demo reads the same entity model.
 * Gotcha: the demo data is seeded, so changing the seed or the sample names changes every screenshot.
 */
import { CircleCheck, ListTodo, Loader } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { z } from 'zod';
import { type BoardItem, rescheduleItem } from '../board-model';
import { Calendar } from '../Calendar';
import { CardGrid } from '../CardGrid';
import { useDataT } from '../catalog';
import { DataTable } from '../DataTable';
import { createWorld, defineEntity, flatten, useQuery } from '../entity';
import { fieldsFromSchema, type SectionSpec } from '../fields';
import { Inspector } from '../Inspector';
import { isDirty, stepItem } from '../inspector-model';
import { JobPipeline } from '../JobPipeline';
import { JobQueue } from '../JobQueue';
import { Kanban } from '../Kanban';
import {
  type PipelineJob,
  pipelineRatePerMinute,
  type RunState,
  runTransition,
  type StageState,
} from '../pipeline-model';
import type { QueueItem } from '../queue-model';
import { Tree } from '../Tree';
import type { Column } from '../table-model';
import type { TreeNode } from '../tree-model';
import { WatchedFolder } from '../WatchedFolder';

/** One entity type feeds every demo: the point of the entity-component model. */
export const Task = defineEntity('task', {
  Title: z.object({ text: z.string().min(1) }),
  Plan: z.object({
    status: z.enum(['todo', 'doing', 'done']),
    estimate: z.number(),
    due: z.string(),
    owner: z.string(),
  }),
  Look: z.object({ opacity: z.number().gt(0).lt(1), accentColor: z.string(), pinned: z.boolean() }),
});

const owners = ['Alex', 'Sam', 'Noor', 'Wren'];
const statuses = ['todo', 'doing', 'done'] as const;

export function seedTasks(n: number) {
  return Array.from({ length: n }, (_, i) => ({
    Title: { text: `Task ${i + 1}` },
    Plan: {
      status: statuses[i % 3] ?? 'todo',
      estimate: ((i * 7) % 13) + 1,
      due: `2026-12-${String(((i * 5) % 28) + 1).padStart(2, '0')}`,
      owner: owners[i % owners.length] ?? 'Alex',
    },
    Look: { opacity: 0.5, accentColor: '#2f81f7', pinned: i % 4 === 0 },
  }));
}

type Row = Record<string, unknown> & { id: string };

type DataT = ReturnType<typeof useDataT>;

function taskColumns(t: DataT): Column<Row>[] {
  return [
    {
      id: 'title',
      header: t('Data.Demo.Table.Title.Label'),
      accessor: (r) => r['Title.text'],
      editable: true,
      width: 200,
      href: (r) => `#/task/${r.id}`,
    },
    {
      id: 'status',
      header: t('Data.Demo.Table.Status.Label'),
      accessor: (r) => r['Plan.status'],
      width: 110,
    },
    {
      id: 'estimate',
      header: t('Data.Demo.Table.Estimate.Label'),
      accessor: (r) => r['Plan.estimate'],
      type: 'number',
      editable: true,
      width: 100,
    },
    {
      id: 'due',
      header: t('Data.Demo.Table.Due.Label'),
      accessor: (r) => r['Plan.due'],
      type: 'date',
      width: 120,
    },
    {
      id: 'owner',
      header: t('Data.Demo.Table.Owner.Label'),
      accessor: (r) => r['Plan.owner'],
      width: 110,
    },
  ];
}

const editMap: Record<string, [string, string]> = {
  title: ['Title', 'text'],
  estimate: ['Plan', 'estimate'],
};

function useTaskWorld(n: number) {
  const world = useMemo(() => createWorld(Task, seedTasks(n)), [n]);
  const entities = useQuery(world);
  const rows = useMemo(() => entities.map((e) => flatten(e) as Row), [entities]);
  const onEdit = (row: Row, col: string, value: string) => {
    const target = editMap[col];
    if (!target) return;
    const [comp, field] = target;
    const v = field === 'estimate' ? Number(value) : value;
    try {
      world.patch(row.id, comp as 'Title' | 'Plan', { [field]: v });
    } catch {
      /* invalid values are rejected by the schema and leave the row unchanged */
    }
  };
  return { world, entities, rows, onEdit };
}

export function LedgerDemo({ n = 10000 }: { n?: number }) {
  const label = useDataT();
  const columns = useMemo(() => taskColumns(label), [label]);
  const t = useTaskWorld(n);
  return (
    <DataTable
      id="demo-ledger"
      rows={t.rows}
      columns={columns}
      rowId={(r) => r.id}
      groupModes={[
        {
          id: 'status',
          label: label('Data.Demo.Table.Status.Label'),
          key: (r) => String(r['Plan.status']),
        },
        {
          id: 'due',
          label: label('Data.Demo.Table.Due.Label'),
          key: (r) => String(r['Plan.due'] ?? '').slice(0, 10),
          order: 'desc',
        },
      ]}
      onEdit={t.onEdit}
      urlSync={false}
    />
  );
}

const initialTree: TreeNode[] = [
  { id: 'scene', parentId: null, label: 'Scene' },
  { id: 'cam', parentId: 'scene', label: 'Camera' },
  { id: 'lights', parentId: 'scene', label: 'Lights' },
  { id: 'key', parentId: 'lights', label: 'Key light' },
  { id: 'fill', parentId: 'lights', label: 'Fill light', hidden: true },
  { id: 'props', parentId: null, label: 'Props' },
  { id: 'chair', parentId: 'props', label: 'Chair', locked: true },
];
export function TreeDemo({ variant }: { variant: 'outline' | 'layers' }) {
  const [nodes, setNodes] = useState(initialTree);
  const [sel, setSel] = useState<string | null>('key');
  return (
    <Tree nodes={nodes} onChange={setNodes} selectedId={sel} onSelect={setSel} variant={variant} />
  );
}

export function InspectorDemo({ variant }: { variant: 'docked' | 'floating' }) {
  const label = useDataT();
  const [values, setValues] = useState<Record<string, Record<string, unknown>>>({
    plan: { status: 'doing', estimate: 5, due: '2026-12-24', owner: 'Sam' },
    look: { opacity: 0.6, accentColor: '#2f81f7', pinned: true },
  });
  const sections: SectionSpec[] = [
    {
      id: 'plan',
      title: label('Data.Demo.Inspector.Plan.Title'),
      fields: fieldsFromSchema(Task.components.Plan),
    },
    {
      id: 'look',
      title: label('Data.Demo.Inspector.Look.Title'),
      fields: fieldsFromSchema(Task.components.Look),
    },
  ];
  const [saved, setSaved] = useState(values);
  const [rating, setRating] = useState(3);
  const [item, setItem] = useState(0);
  return (
    <div className="flex h-96 justify-end bg-bg/50">
      <Inspector
        title={label('Data.Demo.Inspector.Title')}
        variant={variant}
        sections={sections}
        values={values}
        onChange={(s, k, v) => setValues((o) => ({ ...o, [s]: { ...o[s], [k]: v } }))}
        onResetSection={(id) => setValues((o) => ({ ...o, [id]: saved[id] ?? {} }))}
        rating={{ value: rating, onChange: setRating }}
        actions={{
          dirty: isDirty(saved, values),
          onSave: () => setSaved(values),
          onRevert: () => setValues(saved),
          onPrev: () => setItem((i) => stepItem(i, 3, -1)),
          onNext: () => setItem((i) => stepItem(i, 3, 1)),
          position: { index: item, count: 3 },
        }}
      />
    </div>
  );
}

const KANBAN_KEYS = {
  todo: 'Data.Demo.Kanban.Todo.Label',
  doing: 'Data.Demo.Kanban.Doing.Label',
  done: 'Data.Demo.Kanban.Done.Label',
} as const;
const KANBAN_ICONS = { todo: ListTodo, doing: Loader, done: CircleCheck } as const;
function useBoardItems() {
  const t = useTaskWorld(9);
  const [override, setOverride] = useState<BoardItem[] | null>(null);
  const items: BoardItem[] = useMemo(
    () =>
      t.entities.map((e) => ({
        id: e.id,
        title: e.data.Title?.text ?? '',
        column: e.data.Plan?.status,
        date: e.data.Plan?.due,
      })),
    [t.entities],
  );
  return { items: override ?? items, setItems: setOverride };
}
export function KanbanDemo({ variant }: { variant: 'lanes' | 'tabs' }) {
  const b = useBoardItems();
  const label = useDataT();
  const kanbanColumns = statuses.map((s) => ({
    id: s,
    title: label(KANBAN_KEYS[s]),
    icon: KANBAN_ICONS[s],
  }));
  const [opened, setOpened] = useState<string | null>(null);
  const openedTitle = b.items.find((i) => i.id === opened)?.title;
  return (
    <div className="grid gap-2">
      <Kanban
        items={b.items}
        columns={kanbanColumns}
        onChange={b.setItems}
        onOpen={setOpened}
        variant={variant}
      />
      {openedTitle && (
        <p className="text-sm text-mute" role="status">
          {label('Data.Demo.Kanban.Opened.Label', { title: openedTitle })}
        </p>
      )}
    </div>
  );
}
export function CalendarDemo() {
  const b = useBoardItems();
  return (
    <Calendar
      items={b.items}
      initial="2026-12-17"
      onMove={(id, date) => b.setItems(rescheduleItem(b.items, id, date))}
    />
  );
}

const seedJobs: QueueItem[] = [
  { id: 'j1', title: 'Importer 2025-12-04', status: 'done' },
  { id: 'j2', title: 'Vignettes IMG_2041', status: 'running', progress: 0.4 },
  { id: 'j3', title: 'Visages IMG_2042', status: 'waiting' },
  { id: 'j4', title: 'Export vidéo 0412', status: 'failed' },
  { id: 'j5', title: 'OCR facture 17', status: 'waiting' },
  { id: 'j6', title: 'Miniatures 2025-12-03', status: 'done' },
];
export function JobQueueDemo() {
  const [items, setItems] = useState<QueueItem[]>(seedJobs);
  const [paused, setPaused] = useState(false);
  const retry = (id: string) =>
    setItems((list) => list.map((job) => (job.id === id ? { ...job, status: 'waiting' } : job)));
  const stop = () => {
    setPaused(true);
    setItems((list) =>
      list.map((job) => (job.status === 'running' ? { ...job, status: 'failed' } : job)),
    );
  };
  return (
    <JobQueue
      items={items}
      onChange={setItems}
      paused={paused}
      onPause={() => setPaused(true)}
      onResume={() => setPaused(false)}
      onStop={stop}
      onRetry={retry}
      rate={12.5}
    />
  );
}

const pipelineStages = ['Import', 'Resize', 'Tag', 'Export'];
// doneAt is run time in ms: the jobs that finished are the ones the rate counts.
const pipelineRows: { doneAt?: number; row: string[] }[] = [
  { doneAt: 40_000, row: ['2026-12-18 IMG_4411', 'done', 'done', 'done', 'done'] },
  { row: ['2026-12-18 IMG_4412', 'done', 'running', 'queued', 'queued'] },
  { doneAt: 95_000, row: ['2026-12-18 IMG_4413', 'done', 'done', 'done', 'done'] },
  { row: ['2026-12-18 IMG_4414', 'done', 'done', 'done', 'failed'] },
  { row: ['2026-12-18 IMG_4415', 'queued', 'queued', 'queued', 'queued'] },
];
const pipelineSeed: PipelineJob[] = pipelineRows.map(({ doneAt, row: [title, ...states] }, i) => ({
  id: `job-${i + 1}`,
  title: title as string,
  doneAt,
  stages: pipelineStages.map((label, j) => ({
    id: `job-${i + 1}-${j}`,
    label,
    state: states[j] as StageState,
  })),
}));

/** Pause, resume and stop move the run through runTransition; a stop fails the stages still going. */
export function JobPipelineDemo() {
  const [jobs, setJobs] = useState<PipelineJob[]>(pipelineSeed);
  const [run, setRun] = useState<RunState>('running');
  // Run time starts two minutes in and only advances while the run is going, so a pause freezes the rate.
  const [elapsedMs, setElapsedMs] = useState(120_000);
  useEffect(() => {
    if (run !== 'running') return;
    const id = window.setInterval(() => setElapsedMs((ms) => ms + 1000), 1000);
    return () => window.clearInterval(id);
  }, [run]);
  const move = (action: 'pause' | 'resume' | 'stop') => {
    const next = runTransition(run, action);
    setRun(next);
    // A pause holds the running stage, a resume starts it again, and a stop fails the stages still going.
    const from: StageState = next === 'paused' ? 'running' : 'paused';
    const to: StageState = next === 'paused' ? 'paused' : 'running';
    setJobs((list) =>
      list.map((job) => ({
        ...job,
        stages: job.stages.map((stage) => {
          if (action === 'stop') {
            return stage.state === 'running' || stage.state === 'paused'
              ? { ...stage, state: 'failed' as StageState }
              : stage;
          }
          return stage.state === from ? { ...stage, state: to } : stage;
        }),
      })),
    );
  };
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]">
      <JobPipeline
        jobs={jobs}
        run={run}
        onPause={() => move('pause')}
        onResume={() => move('resume')}
        onStop={() => move('stop')}
        ratePerMinute={pipelineRatePerMinute(jobs, elapsedMs)}
      />
      <WatchedFolderDemo />
    </div>
  );
}

/** The watched-folder card with sample state; the scan is simulated so Scan now shows its running state. */
export function WatchedFolderDemo({ emptyPath = false }: { emptyPath?: boolean }) {
  const sample = 'C:\\Users\\demersa\\Pictures\\Imports\\2026-12-18';
  const [path, setPath] = useState(emptyPath ? '' : sample);
  const [intervalMinutes, setIntervalMinutes] = useState(60);
  const [active, setActive] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [lastScan, setLastScan] = useState<string | undefined>('2026-12-18 09:14');
  const [lastResult, setLastResult] = useState<string | undefined>('12 nouvelles photos');
  const scan = () => {
    setScanning(true);
    window.setTimeout(() => {
      setScanning(false);
      setLastScan('2026-12-18 09:30');
      setLastResult('3 nouvelles photos');
    }, 4000);
  };
  return (
    <WatchedFolder
      path={path}
      onBrowse={() => setPath(sample)}
      intervalMinutes={intervalMinutes}
      onIntervalChange={setIntervalMinutes}
      active={active}
      onToggleActive={setActive}
      onScanNow={scan}
      lastScan={lastScan}
      lastResult={lastResult}
      scanning={scanning}
      progress={scanning ? '120 sur 800 fichiers' : undefined}
    />
  );
}

export function CardGridDemo({ n = 12 }: { n?: number }) {
  const label = useDataT();
  const columns = useMemo(() => taskColumns(label), [label]);
  const t = useTaskWorld(n);
  const [, setPicked] = useState<string[]>([]);
  return (
    <CardGrid
      id="demo-cards"
      rows={t.rows}
      columns={columns}
      rowId={(r) => r.id}
      urlSync={false}
      selectable
      onSelectionChange={setPicked}
      onOpen={(r) => setPicked([r.id])}
    />
  );
}
