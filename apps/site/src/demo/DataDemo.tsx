import { localAdapter, registerKey } from '@blue-design/core/storage';
import {
  type BoardItem,
  Calendar,
  CardGrid,
  type Column,
  DataTable,
  Documents,
  Gantt,
  JobQueue,
  Kanban,
  MindMap,
  Queue,
  type QueueItem,
  TriageList,
  WatchedFolder,
} from '@blue-design/data';
import { useLocale } from '@blue-design/i18n';
import { Activity, CircleCheck, ListTodo, Loader, RotateCcw, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useDemosT } from './catalog.demos';

// Timeline, work queue, mind map and rich-text document, each saved or laid out from plain data.

const DOC_KEY = 'apds:demo:document';
registerKey({ key: DOC_KEY, version: 1, label: 'Demo documents', fallback: null, format: 'json' });

const base = import.meta.env.BASE_URL;

interface TriageJob {
  id: string;
  cause: 'timeout' | 'quota';
  title: string;
}

interface PhotoRow {
  id: string;
  title: string;
  date: string;
  image: string;
  duration: string;
  done: boolean;
  /** Photos with the same key look alike and group under one header. */
  similar?: string;
}

/** Sample data for the timeline, the mind map, the photo cards and one autosaved document. */
type TaskStatus = 'todo' | 'doing' | 'done';
interface TaskRow {
  id: string;
  title: string;
  status: TaskStatus;
  owner: string;
  estimate: number;
}
const TASK_STATUSES: TaskStatus[] = ['todo', 'doing', 'done'];
const TASK_STATUS_KEYS = {
  todo: 'Demo.Data.Table.Status.Todo',
  doing: 'Demo.Data.Table.Status.Doing',
  done: 'Demo.Data.Table.Status.Done',
} as const;
const TASK_OWNERS = ['Alex', 'Sam', 'Noor', 'Wren'];

/** The watched-folder card with sample state; Scan now runs a simulated scan so the running state shows. */
function WatchedFolderSample() {
  const sample = 'C:\\Users\\demersa\\Pictures\\Imports\\2026-12-18';
  const [path, setPath] = useState(sample);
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

export function DataDemo() {
  const t = useDemosT();
  const { locale } = useLocale();

  const [resolved, setResolved] = useState<string[]>([]);
  const triageJobs = useMemo<TriageJob[]>(
    () => [
      { id: 'export', cause: 'timeout', title: t('Demo.Data.Triage.Job.Export') },
      { id: 'sync', cause: 'timeout', title: t('Demo.Data.Triage.Job.Sync') },
      { id: 'render', cause: 'quota', title: t('Demo.Data.Triage.Job.Render') },
      { id: 'backup', cause: 'quota', title: t('Demo.Data.Triage.Job.Backup') },
    ],
    [t],
  );
  const resolve = (rows: TriageJob[]) => setResolved((prev) => [...prev, ...rows.map((r) => r.id)]);

  const tasks = useMemo(
    () => [
      {
        id: 'design',
        title: t('Demo.Data.Timeline.Task.Design.Title'),
        section: t('Demo.Data.Timeline.Section.Plan'),
        start: '2026-12-21',
        end: '2026-12-23',
        progress: 1,
        tone: 'ok' as const,
      },
      {
        id: 'build',
        title: t('Demo.Data.Timeline.Task.Build.Title'),
        section: t('Demo.Data.Timeline.Section.Plan'),
        start: '2026-12-23',
        end: '2027-01-06',
        progress: 0.4,
      },
      {
        id: 'copy',
        title: t('Demo.Data.Timeline.Task.Copy.Title'),
        section: t('Demo.Data.Timeline.Section.Plan'),
        parent: 'build',
        start: '2026-12-28',
        end: '2026-12-31',
        progress: 0.2,
      },
      {
        id: 'ship',
        section: t('Demo.Data.Timeline.Section.Release'),
        title: t('Demo.Data.Timeline.Task.Ship.Title'),
        start: '2027-01-07',
        progress: 0,
        tone: 'warn' as const,
      },
    ],
    [t],
  );

  const [queue, setQueue] = useState<QueueItem[]>(() => [
    { id: 'import', title: t('Demo.Data.Queue.Item.Import'), status: 'done' },
    { id: 'resize', title: t('Demo.Data.Queue.Item.Resize'), status: 'running', progress: 0.4 },
    { id: 'tag', title: t('Demo.Data.Queue.Item.Tag'), status: 'waiting' },
    { id: 'export', title: t('Demo.Data.Queue.Item.Export'), status: 'failed' },
    { id: 'index', title: t('Demo.Data.Queue.Item.Index'), status: 'waiting' },
  ]);

  const [jobs, setJobs] = useState<QueueItem[]>(() => [
    { id: 'import', title: t('Demo.Data.Queue.Item.Import'), status: 'done' },
    { id: 'thumbs', title: t('Demo.Data.Jobs.Item.Thumbs'), status: 'done' },
    { id: 'resize', title: t('Demo.Data.Queue.Item.Resize'), status: 'running', progress: 0.4 },
    { id: 'tag', title: t('Demo.Data.Queue.Item.Tag'), status: 'waiting' },
    { id: 'export', title: t('Demo.Data.Queue.Item.Export'), status: 'failed' },
    { id: 'index', title: t('Demo.Data.Queue.Item.Index'), status: 'waiting' },
  ]);
  const [jobsPaused, setJobsPaused] = useState(false);
  const [groupSimilar, setGroupSimilar] = useState(false);
  const [showOccupancy, setShowOccupancy] = useState(false);
  const kanbanColumns = useMemo(
    () => [
      { id: 'todo', title: t('Demo.Data.Kanban.Todo'), icon: ListTodo },
      { id: 'doing', title: t('Demo.Data.Kanban.Doing'), icon: Loader },
      { id: 'done', title: t('Demo.Data.Kanban.Done'), icon: CircleCheck },
    ],
    [t],
  );
  const [board, setBoard] = useState<BoardItem[]>(() => [
    { id: 'import', title: t('Demo.Data.Queue.Item.Import'), column: 'done', tone: 'ok' },
    { id: 'resize', title: t('Demo.Data.Queue.Item.Resize'), column: 'doing' },
    { id: 'tag', title: t('Demo.Data.Queue.Item.Tag'), column: 'todo' },
    { id: 'export', title: t('Demo.Data.Queue.Item.Export'), column: 'done', tone: 'bad' },
    { id: 'index', title: t('Demo.Data.Queue.Item.Index'), column: 'todo' },
  ]);
  const tableRows = useMemo<TaskRow[]>(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: `task-${i + 1}`,
        title: t('Demo.Data.Table.Row.Title', { n: i + 1 }),
        status: TASK_STATUSES[i % 3] ?? 'todo',
        owner: TASK_OWNERS[i % TASK_OWNERS.length] ?? 'Alex',
        estimate: ((i * 7) % 13) + 1,
      })),
    [t],
  );
  const tableColumns = useMemo<Column<TaskRow>[]>(
    () => [
      { id: 'title', header: t('Demo.Data.Table.Col.Task'), accessor: (r) => r.title },
      {
        id: 'status',
        header: t('Demo.Data.Table.Col.Status'),
        accessor: (r) => t(TASK_STATUS_KEYS[r.status]),
      },
      { id: 'owner', header: t('Demo.Data.Table.Col.Owner'), accessor: (r) => r.owner },
      {
        id: 'estimate',
        header: t('Demo.Data.Table.Col.Estimate'),
        accessor: (r) => String(r.estimate),
      },
    ],
    [t],
  );
  const tableGroups = useMemo(
    () => [
      {
        id: 'status',
        label: t('Demo.Data.Table.Col.Status'),
        key: (r: TaskRow) => t(TASK_STATUS_KEYS[r.status]),
      },
      { id: 'owner', label: t('Demo.Data.Table.Col.Owner'), key: (r: TaskRow) => r.owner },
    ],
    [t],
  );

  const nodes = useMemo(
    () => [
      { id: 'project', title: t('Demo.Data.Map.Topic.Project.Title') },
      { id: 'plan', title: t('Demo.Data.Map.Topic.Plan.Title'), parent: 'project' },
      { id: 'build', title: t('Demo.Data.Map.Topic.Build.Title'), parent: 'project' },
      { id: 'spec', title: t('Demo.Data.Map.Topic.Spec.Title'), parent: 'plan' },
      { id: 'test', title: t('Demo.Data.Map.Topic.Test.Title'), parent: 'build' },
    ],
    [t],
  );

  const photos = useMemo<PhotoRow[]>(
    () => [
      {
        id: 'one',
        title: t('Demo.Data.Photos.Item.One.Title'),
        date: '2026-12-14',
        image: `${base}og/demo-poster.png`,
        duration: '0:14',
        done: true,
        similar: 'lumiere',
      },
      {
        id: 'two',
        title: t('Demo.Data.Photos.Item.Two.Title'),
        date: '2026-12-15',
        image: `${base}og/home-poster.png`,
        duration: '0:18',
        done: true,
        similar: 'lumiere',
      },
      {
        id: 'three',
        title: t('Demo.Data.Photos.Item.Three.Title'),
        date: '2026-12-16',
        image: `${base}og/wiki-poster.png`,
        duration: '3',
        done: false,
      },
      {
        id: 'four',
        title: t('Demo.Data.Photos.Item.Four.Title'),
        date: '2026-12-17',
        image: `${base}og/builder-poster.png`,
        duration: '1',
        done: false,
      },
    ],
    [t],
  );

  const calendarItems = useMemo<BoardItem[]>(
    () =>
      tasks.map((task) => ({
        id: task.id,
        title: task.title,
        date: task.start,
        tone: task.tone,
      })),
    [tasks],
  );

  const photoColumns = useMemo<Column<PhotoRow>[]>(
    () => [
      { id: 'title', header: t('Demo.Data.Photos.Col.Title'), accessor: (r) => r.title },
      { id: 'date', header: t('Demo.Data.Photos.Col.Date'), accessor: (r) => r.date },
    ],
    [t],
  );

  const documentLabels = {
    title: t('Demo.Data.Document.Title.Label'),
    titlePlaceholder: t('Demo.Data.Document.Title.Placeholder'),
    body: t('Demo.Data.Document.Body.Label'),
    bodyPlaceholder: t('Demo.Data.Document.Body.Placeholder'),
    bold: t('Demo.Data.Document.Bold.Label'),
    italic: t('Demo.Data.Document.Italic.Label'),
    heading1: t('Demo.Data.Document.Heading1.Label'),
    heading2: t('Demo.Data.Document.Heading2.Label'),
    heading3: t('Demo.Data.Document.Heading3.Label'),
    saving: t('Demo.Data.Document.Saving.Status'),
    saved: t('Demo.Data.Document.Saved.Status'),
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 p-4">
      <h1 className="text-2xl font-semibold text-fg">{t('Demo.Data.Title')}</h1>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium text-fg">{t('Demo.Data.Timeline.Title')}</h2>
        <button
          type="button"
          aria-pressed={showOccupancy}
          onClick={() => setShowOccupancy((on) => !on)}
          className={`flex items-center gap-1 self-start rounded-blue-design border border-line px-2 py-1 text-xs ${
            showOccupancy ? 'bg-acc/20 text-fg' : 'text-muted hover:text-fg'
          }`}
        >
          <Activity className="size-4" aria-hidden="true" />
          {t('Demo.Data.Timeline.Occupancy.Toggle')}
        </button>
        <Gantt
          tasks={tasks}
          showOccupancy={showOccupancy}
          labels={{
            title: t('Demo.Data.Timeline.Title'),
            empty: t('Demo.Data.Timeline.Empty'),
          }}
        />
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium text-fg">{t('Demo.Data.Calendar.Title')}</h2>
        <Calendar items={calendarItems} initial="2026-12-17" locale={locale} />
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium text-fg">{t('Demo.Data.Queue.Title')}</h2>
        <Queue items={queue} onChange={setQueue} />
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium text-fg">{t('Demo.Data.Kanban.Title')}</h2>
        <Kanban items={board} columns={kanbanColumns} onChange={setBoard} />
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-fg">{t('Demo.Data.Queue.Empty.Title')}</h2>
          <Queue items={[]} onChange={() => undefined} />
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-fg">{t('Demo.Data.Queue.Loading.Title')}</h2>
          <Queue items={[]} onChange={() => undefined} state="loading" />
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-fg">{t('Demo.Data.Queue.Error.Title')}</h2>
          <Queue items={[]} onChange={() => undefined} state="error" />
        </div>
      </section>
      <section className="flex flex-col gap-2">
        <WatchedFolderSample />
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium text-fg">{t('Demo.Data.Jobs.Title')}</h2>
        <JobQueue
          items={jobs}
          onChange={setJobs}
          paused={jobsPaused}
          onPause={() => setJobsPaused(true)}
          onResume={() => setJobsPaused(false)}
          onStop={() => {
            setJobsPaused(true);
            setJobs((list) =>
              list.map((job) => (job.status === 'running' ? { ...job, status: 'failed' } : job)),
            );
          }}
          onRetry={(id) =>
            setJobs((list) =>
              list.map((job) => (job.id === id ? { ...job, status: 'waiting' } : job)),
            )
          }
          rate={12.5}
        />
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium text-fg">{t('Demo.Data.Table.Title')}</h2>
        <DataTable
          id="demo-group-by"
          rows={tableRows}
          columns={tableColumns}
          rowId={(r) => r.id}
          groupModes={tableGroups}
          urlSync={false}
          height={320}
        />
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium text-fg">{t('Demo.Data.Map.Title')}</h2>
        <MindMap
          nodes={nodes}
          labels={{ title: t('Demo.Data.Map.Title'), empty: t('Demo.Data.Map.Empty') }}
        />
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium text-fg">{t('Demo.Data.Photos.Title')}</h2>
        <CardGrid
          id="demo-photos"
          rows={photos}
          columns={photoColumns}
          rowId={(r) => r.id}
          urlSync={false}
          selectable
          groupSimilar={{ active: groupSimilar, onToggle: () => setGroupSimilar((on) => !on) }}
          similarKey={(r) => r.similar}
          media={(r) => (
            <img src={r.image} alt="" loading="lazy" className="size-full object-cover" />
          )}
          badge={(r) => r.duration}
          status={(r) =>
            r.done
              ? { tone: 'ok', label: t('Demo.Data.Photos.Status.Done') }
              : { tone: 'warn', label: t('Demo.Data.Photos.Status.Busy') }
          }
        />
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium text-fg">{t('Demo.Data.Triage.Title')}</h2>
        <TriageList<TriageJob>
          id="demo-triage"
          rows={triageJobs.filter((j) => !resolved.includes(j.id))}
          rowId={(j) => j.id}
          groupOf={(j) => j.cause}
          groupLabel={(k) =>
            k === 'quota' ? t('Demo.Data.Triage.Group.Quota') : t('Demo.Data.Triage.Group.Timeout')
          }
          title={(j) => j.title}
          bulkActions={[
            {
              id: 'retry',
              label: t('Demo.Data.Triage.Retry.Action'),
              icon: <RotateCcw className="size-4" aria-hidden />,
              onRun: resolve,
            },
            {
              id: 'cancel',
              label: t('Demo.Data.Triage.Cancel.Action'),
              icon: <X className="size-4" aria-hidden />,
              onRun: resolve,
            },
          ]}
          groupAction={{
            id: 'retry-group',
            label: t('Demo.Data.Triage.RetryGroup.Action'),
            icon: <RotateCcw className="size-4" aria-hidden />,
            onRun: resolve,
          }}
        />
      </section>
      <Documents
        store={localAdapter()}
        storeKey={DOC_KEY}
        defaultTitle={t('Demo.Data.Document.Title.Placeholder')}
        labels={documentLabels}
      />
    </div>
  );
}
