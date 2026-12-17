import { localAdapter, registerKey } from '@apds/core/storage';
import { Documents, Gantt, MindMap } from '@apds/data';
import { useMemo } from 'react';
import { useDemosT } from './catalog.demos';

// Timeline, mind map and rich-text document, each saved or laid out from plain data.

const DOC_KEY = 'apds:demo:document';
registerKey({ key: DOC_KEY, version: 1, label: 'Demo documents', fallback: null, format: 'json' });

/** Sample data for the timeline, the mind map and one autosaved document. */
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
        <h2 className="text-lg font-medium text-fg">{t('Demo.Data.Map.Title')}</h2>
        <MindMap
          nodes={nodes}
          labels={{ title: t('Demo.Data.Map.Title'), empty: t('Demo.Data.Map.Empty') }}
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
