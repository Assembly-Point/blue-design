import {
  type AssistantAction,
  type AssistantChip,
  createWorkflowStore,
  type Graph,
  type GraphWorkflow,
  type ImportErrorCode,
  NodeAssistant,
  NodeEditor,
  NodeEditorPanel,
  type NodeRunStatus,
  type PanelLog,
  type PanelTab,
  useNarrow,
  validateGraph,
  WORKFLOW_STORAGE_KEY,
  WorkflowBar,
} from '@blue-design/charts';
import { registerKey } from '@blue-design/core/storage';
import { SplitPane } from '@blue-design/ui';
import { AlertTriangle, History, Play, Sparkles, Undo2 } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Ds } from '../farm/xray';
import {
  DOCK_CHROME_PX,
  MIN_DOCK_PX,
  STRIP_PX,
  useGraphSplit,
  useShortViewport,
} from './canvasHeight';
import { useFieldT } from './catalog.field';
import { type SampleKey, sampleGraph } from './graphSample';
import { PerfReadout } from './PerfReadout';
import { stressGraph } from './stressGraph';

/** Node counts of the stress samples the picker offers; 0 means the normal sample. */
const STRESS_COUNTS = [0, 100, 500] as const;

/** Raw JSON text of every saved workflow, registered so export-all and delete-all cover it. */
const workflowsKey = registerKey<string>({
  key: WORKFLOW_STORAGE_KEY,
  version: 1,
  label: 'Graph workflows',
  fallback: '[]',
});

/** Run state and timings of the sample run, shown on the nodes and in the panel. */
const RUN_STATUS: Record<string, NodeRunStatus> = {
  pump: 'done',
  filter: 'failed',
  probe: 'running',
};
const RUN_MS: Record<string, number> = { pump: 420, orders: 12, filter: 1310 };

const DOCK_TABS: PanelTab[] = ['problems', 'execution', 'logs', 'history', 'assistant'];

/** The dock tab named in the URL (`?dock=history`), so a link reopens the same tab. */
function dockFromUrl(): PanelTab {
  const v = new URLSearchParams(window.location.search).get('dock');
  return DOCK_TABS.find((tab) => tab === v) ?? 'problems';
}

/**
 * The node editor on a sample workflow, with the run panel under it: the problems the validator
 * finds, the run of each node, and the log of the sample run. Workflows are kept in localStorage:
 * pick, create, rename, duplicate, delete, export and import.
 * Gotcha: the panel shows the graph being edited, so the edit is kept with the workflow id it belongs to.
 */
export function GraphDemo() {
  const t = useFieldT();
  const graph = useMemo(() => sampleGraph((key: SampleKey) => t(key)), [t]);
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
    const first = store.create(t('Demo.Orchard.Workflow.Name'), graph);
    return first ? [first] : [];
  });
  const [currentId, setCurrentId] = useState<string | null>(list[0]?.id ?? null);
  const [importError, setImportError] = useState<ImportErrorCode | null>(null);
  const current = list.find((w) => w.id === currentId);
  const base = useMemo<Graph>(
    () => (currentId ? (store.load(currentId) ?? graph) : graph),
    [currentId, store, graph],
  );
  const [edited, setEdited] = useState<{ id: string | null; graph: Graph }>(() => ({
    id: currentId,
    graph: base,
  }));
  const shown = edited.id === currentId ? edited.graph : base;
  const [past, setPast] = useState<Graph[]>([]);
  const [restore, setRestore] = useState<{ index: number; nonce: number }>();
  const [focus, setFocus] = useState<{ id: string; nonce: number }>();
  const [dock, setDock] = useState<PanelTab>(dockFromUrl);
  // Phones: the dock is a tab strip, and a tab opens its body as a sheet over the canvas.
  const narrow = useNarrow();
  const [dockOpen, setDockOpen] = useState(false);
  const changeDock = (next: PanelTab) => {
    setDock(next);
    const url = new URL(window.location.href);
    url.searchParams.set('dock', next);
    window.history.replaceState(null, '', url);
  };
  const issues = useMemo(() => validateGraph(shown), [shown]);
  const logs = useMemo<PanelLog[]>(
    () => [
      { level: 'info', text: t('Demo.Orchard.Log.Pump') },
      { level: 'warn', text: t('Demo.Orchard.Log.Filter') },
      { level: 'error', text: t('Demo.Orchard.Log.FilterFailed') },
      { level: 'info', text: t('Demo.Orchard.Log.Probe') },
    ],
    [t],
  );
  const refresh = () => setList(store.list());
  const fallbackName = () => t('Demo.Orchard.Workflow.Name');
  const [ran, setRan] = useState(false);
  const [stress, setStress] = useState<number>(0);
  const stressGraphValue = useMemo(
    () => (stress ? stressGraph(stress, 1, t('Demo.Orchard.Row.Prefix')) : null),
    [stress, t],
  );
  const markRun = () => setRan(true);
  const [command, setCommand] = useState<{ kind: 'tidy' | 'undo'; nonce: number }>();
  /** Runs what the assistant was asked for, through the same paths the menus and tabs use. */
  const runAction = (action: AssistantAction) => {
    // Problems select the first node with a problem; the tab stays, so the reply stays in view.
    if (action === 'problems') {
      const first = issues.find((i) => i.node)?.node;
      if (first) setFocus((f) => ({ id: first, nonce: (f?.nonce ?? 0) + 1 }));
    } else if (action === 'history') changeDock('history');
    else if (action === 'run') markRun();
    else setCommand((c) => ({ kind: action, nonce: (c?.nonce ?? 0) + 1 }));
  };
  const assistantChips: AssistantChip[] = [
    {
      id: 'problems',
      icon: AlertTriangle,
      labelKey: 'Charts.NodeEditor.Assistant.Chip.Problems',
      action: 'problems',
    },
    {
      id: 'tidy',
      icon: Sparkles,
      labelKey: 'Charts.NodeEditor.Assistant.Chip.Tidy',
      action: 'tidy',
    },
    { id: 'run', icon: Play, labelKey: 'Charts.NodeEditor.Assistant.Chip.Run', action: 'run' },
    { id: 'undo', icon: Undo2, labelKey: 'Charts.NodeEditor.Assistant.Chip.Undo', action: 'undo' },
    {
      id: 'history',
      icon: History,
      labelKey: 'Charts.NodeEditor.Assistant.Chip.History',
      action: 'history',
    },
  ];
  // The graph fills the space above the footer: canvas 60 percent, dock at least MIN_DOCK_PX.
  const graphRef = useRef<HTMLDivElement>(null);
  const split = useGraphSplit(graphRef);
  // Divider limits in percent: the dock body keeps MIN_DOCK_PX; the canvas keeps half the space when it can.
  const maxDockSplit = Math.floor(
    ((split.total - MIN_DOCK_PX - DOCK_CHROME_PX) / split.total) * 100,
  );
  // Short viewports (under SHEET_BELOW_PX tall): the dock is the phone strip, and a tab opens a sheet.
  const shortViewport = useShortViewport();
  const shortDesk = !narrow && shortViewport;
  const sheetMode = narrow || shortDesk;
  const height = shortDesk ? split.total - STRIP_PX : split.canvas;
  const canvas = (
    <div className="h-full max-h-full overflow-auto">
      <Ds name="NodeEditor">
        <NodeEditor
          key={`${currentId ?? 'none'}-${stress}`}
          initial={stressGraphValue ?? base}
          tone="colored"
          plainWheel
          height={height}
          inspector
          status={RUN_STATUS}
          onChange={(g) => {
            if (stressGraphValue) return;
            setEdited({ id: currentId, graph: g });
            if (currentId) store.save(currentId, g);
          }}
          onHistoryChange={setPast}
          restore={restore}
          focus={focus}
          command={command}
          onRun={markRun}
          onRunNode={markRun}
          onStop={markRun}
          runStatus={ran ? t('Demo.Orchard.Run.Demo') : ''}
        />
      </Ds>
    </div>
  );
  const panel = (
    <Ds name="NodeEditorPanel">
      <NodeEditorPanel
        graph={shown}
        issues={issues}
        status={RUN_STATUS}
        durations={RUN_MS}
        logs={logs}
        tab={dock}
        onTabChange={changeDock}
        past={past}
        onRestore={(index) => setRestore((r) => ({ index, nonce: (r?.nonce ?? 0) + 1 }))}
        onFocusNode={(id) => setFocus((f) => ({ id, nonce: (f?.nonce ?? 0) + 1 }))}
        assistant={<NodeAssistant chips={assistantChips} onAction={runAction} />}
        sheet={
          sheetMode
            ? { open: dockOpen, onOpenChange: setDockOpen, maxPx: split.total - STRIP_PX }
            : undefined
        }
      />
    </Ds>
  );
  return (
    <div className="flex max-w-5xl flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold">{t('Demo.Orchard.Title')}</h1>
      <p className="m-0 text-sm text-mute">{t('Demo.Orchard.Intro')}</p>
      <Ds name="WorkflowBar">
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
      </Ds>
      <label className="flex items-center gap-2 text-sm">
        {t('Demo.Orchard.Size.Label')}
        <select
          value={stress}
          onChange={(e) => setStress(Number(e.target.value))}
          className="rounded-blue-design border border-line bg-surface px-2 py-1"
        >
          {STRESS_COUNTS.map((count) => (
            <option key={count} value={count}>
              {count === 0 ? t('Demo.Orchard.Size.Off') : t('Demo.Orchard.Size.N', { count })}
            </option>
          ))}
        </select>
      </label>
      <div
        ref={graphRef}
        className="flex flex-col overflow-hidden rounded-blue-design border border-line"
      >
        {sheetMode ? (
          <div
            className="relative flex flex-col"
            style={shortDesk ? { height: split.total } : undefined}
          >
            {canvas}
            {panel}
          </div>
        ) : (
          <div style={{ height: split.total }}>
            <SplitPane
              id="graph-dock"
              direction="vertical"
              className="h-full"
              defaultSize={Math.round((split.canvas / split.total) * 100)}
              min={Math.min(50, maxDockSplit)}
              max={maxDockSplit}
              start={canvas}
              end={panel}
            />
          </div>
        )}
        <PerfReadout
          nodes={(stressGraphValue ?? shown).nodes.length}
          wires={(stressGraphValue ?? shown).edges.length}
        />
      </div>
    </div>
  );
}
