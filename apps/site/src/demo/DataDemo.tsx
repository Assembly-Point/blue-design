import { localAdapter, registerKey } from '@apds/core/storage';
import {
  type BoardItem,
  CardGrid,
  type Column,
  Documents,
  Gantt,
  JobQueue,
  Kanban,
  MindMap,
  Queue,
  type QueueItem,
} from '@apds/data';
import { useMemo, useState } from 'react';
import { useDemosT } from './catalog.demos';

// Timeline, work queue, mind map and rich-text document, each saved or laid out from plain data.

const DOC_KEY = 'apds:demo:document';
registerKey({ key: DOC_KEY, version: 1, label: 'Demo documents', fallback: null, format: 'json' });

const base = import.meta.env.BASE_URL;

interface PhotoRow {
  id: string;
  title: string;
  date: string;
  image: string;
  duration: string;
  done: boolean;
}

/** Sample data for the timeline, the mind map, the photo cards and one autosaved document. */
export function DataDemo() {
  const t = useDemosT();

  const tasks = useMemo(
    () => [
      {
        id: 'design',
        title: t('Demo.Data.Timeline.Task.Design.Title'),
        start: '2026-12-21',
        end: '2026-12-23',
        progress: 1,
        tone: 'ok' as const,
      },
      {
        id: 'build',
        title: t('Demo.Data.Timeline.Task.Build.Title'),
        start: '2026-12-23',
        end: '2027-01-06',
        progress: 0.4,
      },
      {
        id: 'ship',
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
  const kanbanColumns = useMemo(
    () => [
      { id: 'todo', title: t('Demo.Data.Kanban.Todo') },
      { id: 'doing', title: t('Demo.Data.Kanban.Doing') },
      { id: 'done', title: t('Demo.Data.Kanban.Done') },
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
      },
      {
        id: 'two',
        title: t('Demo.Data.Photos.Item.Two.Title'),
        date: '2026-12-15',
        image: `${base}og/home-poster.png`,
        duration: '0:18',
        done: true,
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
        <Gantt
          tasks={tasks}
          labels={{
            title: t('Demo.Data.Timeline.Title'),
            empty: t('Demo.Data.Timeline.Empty'),
          }}
        />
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
      <Documents
        store={localAdapter()}
        storeKey={DOC_KEY}
        defaultTitle={t('Demo.Data.Document.Title.Placeholder')}
        labels={documentLabels}
      />
    </div>
  );
}
