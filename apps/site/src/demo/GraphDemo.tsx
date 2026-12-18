import {
  createWorkflowStore,
  type Graph,
  type GraphWorkflow,
  type ImportErrorCode,
  NodeEditor,
  type ValidationIssue,
  validateGraph,
  WORKFLOW_STORAGE_KEY,
  WorkflowBar,
} from '@apds/charts';
import { registerKey } from '@apds/core/storage';
import { useMemo, useState } from 'react';
import { useSiteT } from '../i18n';
import { useCanvasHeight } from './canvasHeight';
import { type SampleKey, sampleGraph } from './graphSample';

/** Raw JSON text of every saved workflow, registered so export-all and delete-all cover it. */
const workflowsKey = registerKey<string>({
  key: WORKFLOW_STORAGE_KEY,
  version: 1,
  label: 'Graph workflows',
  fallback: '[]',
});

/**
 * The node editor on a sample workflow, with the problems the validator finds listed under it.
 * Workflows are kept in localStorage: pick, create, rename, duplicate, delete, export and import.
 * Gotcha: the sample run states (done, failed, running) are fixed here, not computed by a run.
 */
export function GraphDemo() {
  const t = useSiteT();
  const graph = useMemo(() => sampleGraph((key: SampleKey) => t(key)), [t]);
  const issues = useMemo(() => validateGraph(graph), [graph]);
  const store = useMemo(
    () =>
      createWorkflowStore({
        get: () => workflowsKey.get(),
        set: (_key, v) => workflowsKey.set(v),
      }),
    [],
  );
  const [list, setList] = useState<GraphWorkflow[]>(() => {
    const existing = store.list();
    if (existing.length) return existing;
    const first = store.create(t('Site.Demo.Page.Graph.Title'), graph);
    return first ? [first] : [];
  });
  const [currentId, setCurrentId] = useState<string | null>(list[0]?.id ?? null);
  const [importError, setImportError] = useState<ImportErrorCode | null>(null);
  const current = list.find((w) => w.id === currentId);
  const base = useMemo<Graph>(
    () => (currentId ? (store.load(currentId) ?? graph) : graph),
    [currentId, store, graph],
  );
  const refresh = () => setList(store.list());
  const fallbackName = () => t('Site.Demo.Page.Graph.Title');
  const [ran, setRan] = useState(false);
  const markRun = () => setRan(true);
  const height = useCanvasHeight();
  const nameOf = (id?: string) => {
    const node = graph.nodes.find((n) => n.id === id);
    return node ? node.label : '';
  };
  return (
    <div className="flex max-w-5xl flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold">{t('Site.Demo.Page.Graph.Title')}</h1>
      <p className="m-0 text-sm text-mute">{t('Site.Demo.Graph.Intro')}</p>
      <WorkflowBar
        key={currentId ?? 'none'}
        workflows={list}
        currentId={currentId}
        importError={importError}
        onSelect={(id) => {
          setImportError(null);
          setCurrentId(id);
        }}
        onNew={(name) => {
          const w = store.create(name.trim() || fallbackName(), { nodes: [], edges: [] });
          if (!w) return;
          refresh();
          setCurrentId(w.id);
        }}
        onDuplicate={() => {
          if (!current) return;
          const w = store.duplicate(current.id, `${current.name} 2`);
          if (!w) return;
          refresh();
          setCurrentId(w.id);
        }}
        onRename={(name) => {
          if (currentId && store.rename(currentId, name)) refresh();
        }}
        onDelete={() => {
          if (!currentId) return;
          store.remove(currentId);
          const rest = store.list();
          if (rest.length === 0) {
            const w = store.create(fallbackName(), graph);
            if (w) rest.push(w);
          }
          setList(rest);
          setCurrentId(rest[0]?.id ?? null);
        }}
        onExport={() => {
          const text = currentId ? store.exportJson(currentId) : undefined;
          if (!text || !current) return;
          const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
          const a = document.createElement('a');
          a.href = url;
          a.download = `${current.name}.json`;
          a.click();
          URL.revokeObjectURL(url);
        }}
        onImport={(text, name) => {
          const r = store.importJson(text, name || fallbackName());
          if (!r.ok) {
            setImportError(r.errors[0] ?? 'graph');
            return;
          }
          setImportError(null);
          refresh();
          setCurrentId(r.workflow.id);
        }}
      />
      <NodeEditor
        key={currentId ?? 'none'}
        initial={base}
        tone="colored"
        height={height}
        inspector
        status={{ load: 'done', dedupe: 'failed', exif: 'running' }}
        onChange={(g) => {
          if (currentId) store.save(currentId, g);
        }}
        onRun={markRun}
        onRunNode={markRun}
        onStop={markRun}
        runStatus={ran ? t('Site.Demo.Graph.Run.Demo') : ''}
      />
      <section className="flex flex-col gap-2" aria-labelledby="graph-issues">
        <h2 id="graph-issues" className="m-0 text-lg font-semibold">
          {t('Site.Demo.Graph.Issues.Title')}
        </h2>
        {issues.length === 0 ? (
          <p className="m-0 text-sm text-mute">{t('Site.Demo.Graph.Issues.None')}</p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {issues.map((issue) => (
              <li
                key={issue.message}
                className="rounded-apds border border-line p-3 text-sm"
                data-level={issue.level}
              >
                <strong>{nameOf(issue.node)}</strong> {issueText(issue, t)}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function issueText(issue: ValidationIssue, t: (key: IssueKey) => string): string {
  return issue.code === 'type-mismatch'
    ? t('Site.Demo.Graph.Issue.TypeMismatch')
    : t('Site.Demo.Graph.Issue.Other');
}

type IssueKey = 'Site.Demo.Graph.Issue.TypeMismatch' | 'Site.Demo.Graph.Issue.Other';
