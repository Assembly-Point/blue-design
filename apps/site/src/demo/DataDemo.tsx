import { localAdapter, registerKey } from '@apds/core/storage';
import { Documents, Gantt, MindMap } from '@apds/data';
import { createI18n, defineMessages } from '@apds/i18n';
import { useMemo } from 'react';

// Timeline, mind map and rich-text document, each saved or laid out from plain data.

const messages = defineMessages(
  {
    title: 'Données et documents',
    timelineTitle: 'Échéancier',
    timelineEmpty: 'Aucune tâche',
    mapTitle: 'Carte mentale',
    mapEmpty: 'Aucun sujet',
    docTitle: 'Titre du document',
    docTitlePlaceholder: 'Sans titre',
    docBody: 'Document',
    docBodyPlaceholder: 'Commencez à écrire…',
    bold: 'Gras',
    italic: 'Italique',
    heading1: 'Titre 1',
    heading2: 'Titre 2',
    heading3: 'Titre 3',
    saving: 'Enregistrement…',
    saved: 'Enregistré',
    taskDesign: 'Conception',
    taskBuild: 'Réalisation',
    taskShip: 'Mise en ligne',
    topicProject: 'Projet',
    topicPlan: 'Planification',
    topicBuild: 'Réalisation',
    topicSpec: 'Devis',
    topicTest: 'Tests',
  },
  {
    title: 'Data and documents',
    timelineTitle: 'Timeline',
    timelineEmpty: 'No tasks',
    mapTitle: 'Mind map',
    mapEmpty: 'No topics',
    docTitle: 'Document title',
    docTitlePlaceholder: 'Untitled',
    docBody: 'Document',
    docBodyPlaceholder: 'Start writing…',
    bold: 'Bold',
    italic: 'Italic',
    heading1: 'Heading 1',
    heading2: 'Heading 2',
    heading3: 'Heading 3',
    saving: 'Saving…',
    saved: 'Saved',
    taskDesign: 'Design',
    taskBuild: 'Build',
    taskShip: 'Ship',
    topicProject: 'Project',
    topicPlan: 'Planning',
    topicBuild: 'Build',
    topicSpec: 'Spec',
    topicTest: 'Tests',
  },
);

const { useT } = createI18n(messages);

const DOC_KEY = 'apds:demo:document';
registerKey({ key: DOC_KEY, version: 1, label: 'Demo documents', fallback: null, format: 'json' });

/** Sample data for the timeline, the mind map and one autosaved document. */
export function DataDemo() {
  const t = useT();

  const tasks = useMemo(
    () => [
      {
        id: 'design',
        title: t('taskDesign'),
        start: '2026-12-21',
        end: '2026-12-23',
        progress: 1,
        tone: 'ok' as const,
      },
      { id: 'build', title: t('taskBuild'), start: '2026-12-23', end: '2027-01-06', progress: 0.4 },
      { id: 'ship', title: t('taskShip'), start: '2027-01-07', progress: 0, tone: 'warn' as const },
    ],
    [t],
  );

  const nodes = useMemo(
    () => [
      { id: 'project', title: t('topicProject') },
      { id: 'plan', title: t('topicPlan'), parent: 'project' },
      { id: 'build', title: t('topicBuild'), parent: 'project' },
      { id: 'spec', title: t('topicSpec'), parent: 'plan' },
      { id: 'test', title: t('topicTest'), parent: 'build' },
    ],
    [t],
  );

  const documentLabels = {
    title: t('docTitle'),
    titlePlaceholder: t('docTitlePlaceholder'),
    body: t('docBody'),
    bodyPlaceholder: t('docBodyPlaceholder'),
    bold: t('bold'),
    italic: t('italic'),
    heading1: t('heading1'),
    heading2: t('heading2'),
    heading3: t('heading3'),
    saving: t('saving'),
    saved: t('saved'),
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 p-4">
      <h1 className="text-2xl font-semibold text-fg">{t('title')}</h1>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium text-fg">{t('timelineTitle')}</h2>
        <Gantt tasks={tasks} labels={{ title: t('timelineTitle'), empty: t('timelineEmpty') }} />
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium text-fg">{t('mapTitle')}</h2>
        <MindMap nodes={nodes} labels={{ title: t('mapTitle'), empty: t('mapEmpty') }} />
      </section>
      <Documents
        store={localAdapter()}
        storeKey={DOC_KEY}
        defaultTitle={t('docTitlePlaceholder')}
        labels={documentLabels}
      />
    </div>
  );
}
