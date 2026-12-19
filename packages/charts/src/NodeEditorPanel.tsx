/**
 * NodeEditorPanel.tsx: the tabbed panel docked under the node graph. Three tabs: Problems (the
 * validator issues, with a count), Execution (each node in run order, with its state and a
 * duration bar) and Logs (the lines the app passes in).
 *
 * Where it lives: packages/charts, shown under NodeEditor by the app that owns the graph. The
 * app owns the data (issues, run state, durations, logs); this component only shows it.
 * Gotcha: the count is part of the tab label text, because LineTabs takes a plain string label.
 */
import { type LineTabItem, LineTabs, tabId, tabPanelId } from '@blue-design/ui';
import { Undo2, X } from 'lucide-react';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { type ChartsMsgKey, useT } from './catalog';
import { type GNode, type Graph, topoOrder, type ValidationIssue } from './graphModel';
import { issueLabelKey, type NodeRunStatus, statusColor, statusLabelKey } from './nodeStatus';
import { refusalText } from './nodeStyle';

export type PanelTab = 'problems' | 'execution' | 'logs' | 'history' | 'assistant';

export interface PanelLog {
  level: 'info' | 'warn' | 'error';
  /** Already translated by the app, so the log keeps the words it was written with. */
  text: string;
}

const LEVEL_KEY: Record<PanelLog['level'], ChartsMsgKey> = {
  info: 'Charts.NodeEditor.Panel.Level.Info',
  warn: 'Charts.NodeEditor.Panel.Level.Warn',
  error: 'Charts.NodeEditor.Panel.Level.Error',
};

export interface NodeEditorPanelProps {
  graph: Graph;
  issues: ValidationIssue[];
  /** Run state per node id. */
  status?: Record<string, NodeRunStatus>;
  /** Run time per node id, in milliseconds. A node without one shows "unknown". */
  durations?: Record<string, number>;
  logs?: PanelLog[];
  /** Tab shown first, when the app does not control the tab. */
  defaultTab?: PanelTab;
  /** Controlled tab, kept in the URL by the app. Wins over defaultTab. */
  tab?: PanelTab;
  onTabChange?: (tab: PanelTab) => void;
  /** Snapshots of the graph before each undo step, oldest first. */
  past?: Graph[];
  /** Jump back to the snapshot at this index of `past`. */
  onRestore?: (index: number) => void;
  /** Problems list: a click selects and centres the node the problem is about. */
  onFocusNode?: (id: string) => void;
  /** The assistant tab's body (the prompt box and chips). The tab shows only when given. */
  assistant?: ReactNode;
  /**
   * Phones: only the tab strip shows under the canvas. A tab opens its body as a sheet over the
   * canvas; tapping the open tab again or the close button collapses it.
   */
  sheet?: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Tallest the sheet may be, in px: the graph height above the tab strip, so it stays inside the frame. */
    maxPx?: number;
  };
}

/** Nodes in run order when the graph has one, else in the order they were added. */
function runOrder(graph: Graph): GNode[] {
  const ids = topoOrder(graph) ?? graph.nodes.map((n) => n.id);
  return ids.flatMap((id) => {
    const node = graph.nodes.find((n) => n.id === id);
    return node ? [node] : [];
  });
}

export function NodeEditorPanel({
  graph,
  issues,
  status = {},
  durations = {},
  logs = [],
  defaultTab = 'problems',
  tab: controlled,
  onTabChange,
  past = [],
  onRestore,
  onFocusNode,
  assistant,
  sheet,
}: NodeEditorPanelProps) {
  const t = useT();
  const [ownTab, setOwnTab] = useState<PanelTab>(defaultTab);
  const tab = controlled ?? ownTab;
  const setTab = (next: PanelTab) => {
    setOwnTab(next);
    onTabChange?.(next);
    if (sheet) sheet.onOpenChange(!(sheet.open && next === tab));
  };
  const sectionRef = useRef<HTMLElement>(null);
  // Phones: the sheet grows upward from the strip, so bring the strip to the middle of the screen.
  const sheetOpen = sheet?.open;
  useEffect(() => {
    if (sheetOpen) sectionRef.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
  }, [sheetOpen]);
  const order = useMemo(() => runOrder(graph), [graph]);
  const maxMs = Math.max(1, ...Object.values(durations));
  const nameOf = (id?: string) => graph.nodes.find((n) => n.id === id)?.label ?? '';

  const tabs: LineTabItem[] = [
    {
      id: 'problems',
      label: (
        <>
          {t('Charts.NodeEditor.Panel.Tab.Problems')}
          <span className="ms-1 inline-flex min-w-5 justify-center rounded-full bg-[var(--ap-danger)] px-1.5 text-xs font-semibold text-white">
            {issues.length}
          </span>
        </>
      ),
    },
    { id: 'execution', label: t('Charts.NodeEditor.Panel.Tab.Execution') },
    { id: 'logs', label: t('Charts.NodeEditor.Panel.Tab.Logs') },
    { id: 'history', label: t('Charts.NodeEditor.Panel.Tab.History') },
    ...(assistant ? [{ id: 'assistant', label: t('Charts.NodeEditor.Panel.Tab.Assistant') }] : []),
  ];

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-0 flex-col border-t border-line text-sm"
      aria-label={t('Charts.NodeEditor.Panel.Label')}
    >
      <div className="flex items-center">
        <LineTabs
          tabs={tabs}
          value={tab}
          onChange={(id) => setTab(id as PanelTab)}
          label={t('Charts.NodeEditor.Panel.Label')}
          className="min-w-0 flex-1 overflow-x-auto [&_[role=tab]]:min-h-11 [&_[role=tab]]:px-2"
        />
        {sheet?.open && (
          <button
            type="button"
            aria-label={t('Charts.NodeEditor.Inspector.Close')}
            title={t('Charts.NodeEditor.Inspector.Close')}
            onClick={() => sheet.onOpenChange(false)}
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent text-[var(--ap-text-muted)] hover:text-[var(--ap-text)] active:bg-[var(--ap-press)]"
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      {(!sheet || sheet.open) && (
        <div
          role="tabpanel"
          id={tabPanelId(tab)}
          aria-labelledby={tabId(tab)}
          className={
            sheet
              ? 'absolute inset-x-0 bottom-full z-10 h-[50vh] overflow-y-auto border-t border-line bg-[var(--ap-bg)] p-3 shadow-lg'
              : 'min-h-40 max-h-60 overflow-y-auto p-3'
          }
          style={sheet?.maxPx ? { maxHeight: sheet.maxPx } : undefined}
        >
          {tab === 'problems' &&
            (issues.length === 0 ? (
              <p className="m-0 text-[var(--ap-text-muted)]">
                {t('Charts.NodeEditor.Panel.Problems.Empty')}
              </p>
            ) : (
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {issues.map((i) => (
                  <li
                    key={`${i.code}-${i.node ?? ''}-${i.edge ?? ''}-${i.pin ?? ''}`}
                    className="break-words"
                    style={{ color: i.level === 'error' ? 'var(--ap-danger)' : 'var(--ap-warn)' }}
                  >
                    {i.level === 'error' ? '✕ ' : '! '}
                    {onFocusNode && i.node ? (
                      <button
                        type="button"
                        className="apc-focus m-0 cursor-pointer border-0 bg-transparent p-0 text-start font-inherit text-inherit underline"
                        onClick={() => onFocusNode(i.node as string)}
                      >
                        {nameOf(i.node) && <strong>{nameOf(i.node)}: </strong>}
                        {i.params ? refusalText(i.params, t) : t(issueLabelKey(i.code))}
                      </button>
                    ) : (
                      <>
                        {nameOf(i.node) && <strong>{nameOf(i.node)}: </strong>}
                        {i.params ? refusalText(i.params, t) : t(issueLabelKey(i.code))}
                      </>
                    )}
                  </li>
                ))}
              </ul>
            ))}

          {tab === 'execution' && (
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {order.map((n) => {
                const s = status[n.id];
                const ms = durations[n.id];
                return (
                  <li key={n.id} className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="inline-block size-2 rounded-full"
                        style={{ background: statusColor(s) }}
                      />
                      <span className="font-medium text-[var(--ap-text)]">{n.label}</span>
                      <span style={{ color: statusColor(s) }}>{t(statusLabelKey(s))}</span>
                      <span className="ms-auto font-mono text-xs text-[var(--ap-text-muted)]">
                        {ms === undefined
                          ? t('Charts.NodeEditor.Panel.Execution.NoDuration')
                          : t('Charts.NodeEditor.Panel.Execution.Duration', { ms: Math.round(ms) })}
                      </span>
                    </div>
                    {ms !== undefined && (
                      <div
                        aria-hidden="true"
                        className="h-1.5 w-full overflow-hidden rounded-full bg-line"
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(ms / maxMs) * 100}%`,
                            background: statusColor(s),
                          }}
                        />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {tab === 'history' &&
            (past.length === 0 ? (
              <p className="m-0 text-[var(--ap-text-muted)]">
                {t('Charts.NodeEditor.Panel.History.Empty')}
              </p>
            ) : (
              <ol className="m-0 flex list-none flex-col gap-1 p-0">
                {past.map((snap, idx) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: steps are numbered and only ever append
                  <li key={`step-${idx}`} className="flex flex-wrap items-center gap-2">
                    <span>
                      {t('Charts.NodeEditor.Panel.History.Step', {
                        n: idx + 1,
                        nodes: snap.nodes.length,
                        edges: snap.edges.length,
                      })}
                    </span>
                    {onRestore && (
                      <button
                        type="button"
                        className="apc-focus ms-auto inline-flex items-center gap-1 rounded-blue-design border border-line px-2 py-0.5 text-xs hover:bg-[var(--ap-border)] active:bg-[color-mix(in_srgb,var(--ap-border),var(--ap-text)_14%)]"
                        onClick={() => onRestore(idx)}
                      >
                        <Undo2 size={12} aria-hidden="true" />
                        {t('Charts.NodeEditor.Panel.History.Restore')}
                      </button>
                    )}
                  </li>
                ))}
                <li className="font-medium text-[var(--ap-text-muted)]">
                  {t('Charts.NodeEditor.Panel.History.Current')}
                </li>
              </ol>
            ))}

          {tab === 'assistant' && assistant}

          {tab === 'logs' &&
            (logs.length === 0 ? (
              <p className="m-0 text-[var(--ap-text-muted)]">
                {t('Charts.NodeEditor.Panel.Logs.Empty')}
              </p>
            ) : (
              <ol className="m-0 flex list-none flex-col gap-1 p-0 font-mono text-xs">
                {logs.map((l, idx) => (
                  <li
                    // biome-ignore lint/suspicious/noArrayIndexKey: a log is append-only and has no id
                    key={idx}
                    className="flex gap-2 break-words"
                    style={{
                      color:
                        l.level === 'error'
                          ? 'var(--ap-danger)'
                          : l.level === 'warn'
                            ? 'var(--ap-warn)'
                            : 'var(--ap-text)',
                    }}
                  >
                    <span className="shrink-0 font-semibold">{t(LEVEL_KEY[l.level])}</span>
                    <span>{l.text}</span>
                  </li>
                ))}
              </ol>
            ))}
        </div>
      )}
    </section>
  );
}
