/**
 * AutomationsUI.tsx: the screens for building and watching automations (a graph, its steps, its run history)
 *
 * Context: an automation is a small workflow: a trigger (such as a schedule or a webhook) feeds
 * steps (filter, template, ask the assistant, create a note) that run in order. People need to see
 * that graph, build it by connecting nodes, and check whether each run worked. This file draws those
 * views; the rules behind them are in model.ts and engine.ts.
 * What it implements: WorkflowGraph draws nodes and wires in layers (levels), and lets you connect or
 * remove nodes, with WireError messages when a link is not allowed. WorkflowSteps lists each step of
 * a run with its status icon (pending, running, done, failed, skipped), its attempts and its timing.
 * RunHistoryList shows past runs, newest first. autoMessages holds every visible string in French and
 * English, and the controls follow the app language through the catalog (defineMessages).
 * Gotcha: each status has its own icon as well as its colour, so a status is never shown by colour alone.
 */
import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Circle,
  Clock,
  Link2,
  Loader2,
  MinusCircle,
  Play,
  Trash2,
  XCircle,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { Btn, card, type Lang, tk } from '../kit';
import type { Run, StepStatus } from './engine';
import {
  connect,
  levels,
  type NodeCategory,
  type NodeRegistry,
  removeNode,
  type WireError,
  type Workflow,
} from './model';

export const autoMessages = defineMessages(
  {
    'Automations.Steps.Label': 'Étapes',
    'Automations.Steps.Run.Action': 'Exécuter',
    'Automations.Steps.Remove.Label': 'Retirer',
    'Automations.Steps.Connect.Action': 'Relier à…',
    'Automations.Steps.Source.Label': 'Choisir la source',
    'Automations.Steps.Target.Label': 'Choisir la cible',
    'Automations.Runs.Label': 'Exécutions',
    'Automations.Runs.Empty': 'Aucune exécution',
    'Automations.Runs.Attempts': 'essais',
    'Automations.Wire.MissingNode.Error': 'Nœud introuvable',
    'Automations.Wire.Self.Error': 'Un nœud ne peut pas se relier à lui-même',
    'Automations.Wire.Duplicate.Error': 'Déjà relié',
    'Automations.Wire.TriggerInput.Error': 'Un déclencheur n’a pas d’entrée',
    'Automations.Wire.NoOutput.Error': 'Ce nœud n’a pas de sortie',
    'Automations.Wire.TypeMismatch.Error': 'Types incompatibles',
    'Automations.Wire.Cycle.Error': 'Cela créerait une boucle',
    'Automations.Status.Pending': 'En attente',
    'Automations.Status.Running': 'En cours',
    'Automations.Status.Done': 'Terminé',
    'Automations.Status.Failed': 'Échec',
    'Automations.Status.Skipped': 'Ignoré',
  },
  {
    'Automations.Steps.Label': 'Steps',
    'Automations.Steps.Run.Action': 'Run',
    'Automations.Steps.Remove.Label': 'Remove',
    'Automations.Steps.Connect.Action': 'Connect to…',
    'Automations.Steps.Source.Label': 'Pick the source',
    'Automations.Steps.Target.Label': 'Pick the target',
    'Automations.Runs.Label': 'Runs',
    'Automations.Runs.Empty': 'No runs yet',
    'Automations.Runs.Attempts': 'tries',
    'Automations.Wire.MissingNode.Error': 'Node not found',
    'Automations.Wire.Self.Error': 'A node cannot connect to itself',
    'Automations.Wire.Duplicate.Error': 'Already connected',
    'Automations.Wire.TriggerInput.Error': 'A trigger has no input',
    'Automations.Wire.NoOutput.Error': 'This node has no output',
    'Automations.Wire.TypeMismatch.Error': 'Incompatible types',
    'Automations.Wire.Cycle.Error': 'That would create a loop',
    'Automations.Status.Pending': 'Pending',
    'Automations.Status.Running': 'Running',
    'Automations.Status.Done': 'Done',
    'Automations.Status.Failed': 'Failed',
    'Automations.Status.Skipped': 'Skipped',
  },
);

export const { useT: useAutomationsT } = createI18n(autoMessages);
registerCatalog('systems.automations', autoMessages); // catalogs.test.ts reads this registry

export type AutomationsKey = keyof typeof autoMessages.fr;

const WIRE_ERROR_KEY: Record<WireError, AutomationsKey> = {
  'missing-node': 'Automations.Wire.MissingNode.Error',
  self: 'Automations.Wire.Self.Error',
  duplicate: 'Automations.Wire.Duplicate.Error',
  'trigger-input': 'Automations.Wire.TriggerInput.Error',
  'no-output': 'Automations.Wire.NoOutput.Error',
  'type-mismatch': 'Automations.Wire.TypeMismatch.Error',
  cycle: 'Automations.Wire.Cycle.Error',
};

const STATUS_KEY: Record<StepStatus, AutomationsKey> = {
  pending: 'Automations.Status.Pending',
  running: 'Automations.Status.Running',
  done: 'Automations.Status.Done',
  failed: 'Automations.Status.Failed',
  skipped: 'Automations.Status.Skipped',
};

const CAT: Record<NodeCategory, { color: string; icon: React.ReactNode }> = {
  trigger: { color: 'var(--ap-cat-trigger)', icon: <Zap size={16} /> },
  logic: { color: 'var(--ap-cat-logic)', icon: <Circle size={16} /> },
  action: { color: 'var(--ap-cat-action)', icon: <Bot size={16} /> },
};

const STATUS_ICON: Record<StepStatus, React.ReactNode> = {
  pending: <Clock size={14} />,
  running: <Loader2 size={14} className="motion-safe:animate-spin" />,
  done: <CheckCircle2 size={14} />,
  failed: <XCircle size={14} />,
  skipped: <MinusCircle size={14} />,
};
const STATUS_TONE: Record<StepStatus, string> = {
  pending: 'mute',
  running: 'acc',
  done: 'ok',
  failed: 'bad',
  skipped: 'mute',
};

export interface WorkflowEditorProps {
  workflow: Workflow;
  registry: NodeRegistry;
  onChange: (w: Workflow) => void;
  onRun?: () => void;
  run?: Run | null;
  lang?: Lang;
}

function useWiring(p: WorkflowEditorProps) {
  const [source, setSource] = useState<string | null>(null);
  const [error, setError] = useState<WireError | null>(null);
  const pickNode = (id: string) => {
    if (!source) {
      setSource(id);
      setError(null);
      return;
    }
    const r = connect(p.workflow, p.registry, source, id);
    setError(r.error);
    if (!r.error) p.onChange(r.workflow);
    setSource(null);
  };
  return { source, error, pickNode };
}

function ErrorLine({ error, lang }: { error: WireError | null; lang: Lang }) {
  const t = useAutomationsT(lang);
  if (!error) return null;
  return (
    <p
      role="alert"
      style={{
        color: tk('bad'),
        fontSize: 13,
        display: 'flex',
        gap: 6,
        alignItems: 'center',
        margin: '6px 0',
      }}
    >
      <AlertTriangle size={14} aria-hidden />
      {t(WIRE_ERROR_KEY[error])}
    </p>
  );
}

/** Variant "steps": linear list by level, easiest on phones. */
export function WorkflowSteps(p: WorkflowEditorProps) {
  const lang = p.lang ?? 'fr';
  const t = useAutomationsT(lang);
  const w = useWiring(p);
  const byId = new Map(p.workflow.nodes.map((n) => [n.id, n]));
  const lv = levels(p.workflow);
  return (
    <section aria-label={t('Automations.Steps.Label')} style={{ ...card, display: 'grid', gap: 8 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>{p.workflow.name}</strong>
        {p.onRun && (
          <Btn primary icon={<Play size={16} />} onClick={p.onRun}>
            {t('Automations.Steps.Run.Action')}
          </Btn>
        )}
      </header>
      <ErrorLine error={w.error} lang={lang} />
      {lv.map((ids, i) => (
        <ol
          key={ids.join()}
          start={i + 1}
          style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}
        >
          {ids.map((id) => {
            const n = byId.get(id);
            const def = n && p.registry.get(n.type);
            const st = p.run?.steps[id];
            return (
              <li
                key={id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  borderLeft: `3px solid ${CAT[def?.category ?? 'logic'].color}`,
                  paddingLeft: 8,
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                  {CAT[def?.category ?? 'logic'].icon}
                  {def?.name ?? n?.type}
                  {st && (
                    <span
                      style={{
                        color: tk(STATUS_TONE[st.status]),
                        display: 'inline-flex',
                        gap: 4,
                        fontSize: 12,
                      }}
                      title={st.error}
                    >
                      {STATUS_ICON[st.status]}
                      {t(STATUS_KEY[st.status])}
                    </span>
                  )}
                </span>
                <span style={{ display: 'inline-flex', gap: 4 }}>
                  <Btn
                    icon={<Link2 size={14} />}
                    pressed={w.source === id}
                    aria-label={
                      w.source
                        ? t('Automations.Steps.Target.Label')
                        : t('Automations.Steps.Source.Label')
                    }
                    onClick={() => w.pickNode(id)}
                  />
                  <Btn
                    icon={<Trash2 size={14} />}
                    aria-label={t('Automations.Steps.Remove.Label')}
                    onClick={() => p.onChange(removeNode(p.workflow, id))}
                  />
                </span>
              </li>
            );
          })}
        </ol>
      ))}
    </section>
  );
}

const W = 150;
const H = 44;

/** Variant "graph": SVG canvas with wires; nodes are keyboard-focusable buttons. */
export function WorkflowGraph(p: WorkflowEditorProps) {
  const lang = p.lang ?? 'fr';
  const t = useAutomationsT(lang);
  const w = useWiring(p);
  const lv = levels(p.workflow);
  const pos = new Map<string, { x: number; y: number }>();
  for (const [i, ids] of lv.entries()) {
    for (const [j, id] of ids.entries())
      pos.set(id, { x: 16 + i * (W + 40), y: 16 + j * (H + 24) });
  }
  const width = 32 + lv.length * (W + 40);
  const height = 32 + Math.max(1, ...lv.map((l) => l.length)) * (H + 24);
  return (
    <section aria-label={t('Automations.Steps.Label')} style={{ ...card, overflow: 'auto' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
        }}
      >
        <strong>{p.workflow.name}</strong>
        {p.onRun && (
          <Btn primary icon={<Play size={16} />} onClick={p.onRun}>
            {t('Automations.Steps.Run.Action')}
          </Btn>
        )}
      </header>
      <ErrorLine error={w.error} lang={lang} />
      <svg width={width} height={height} aria-label={p.workflow.name}>
        {p.workflow.edges.map((e) => {
          const a = pos.get(e.from);
          const b = pos.get(e.to);
          if (!a || !b) return null;
          const x1 = a.x + W;
          const y1 = a.y + H / 2;
          const x2 = b.x;
          const y2 = b.y + H / 2;
          return (
            <path
              key={e.id}
              d={`M${x1},${y1} C${x1 + 30},${y1} ${x2 - 30},${y2} ${x2},${y2}`}
              fill="none"
              stroke={tk('mute')}
              strokeWidth={2}
            />
          );
        })}
        {p.workflow.nodes.map((n) => {
          const at = pos.get(n.id);
          const def = p.registry.get(n.type);
          if (!at) return null;
          const st = p.run?.steps[n.id];
          return (
            <foreignObject key={n.id} x={at.x} y={at.y} width={W} height={H}>
              <button
                type="button"
                aria-pressed={w.source === n.id}
                onClick={() => w.pickNode(n.id)}
                style={{
                  width: W,
                  height: H,
                  display: 'flex',
                  gap: 6,
                  alignItems: 'center',
                  padding: '0 10px',
                  background: tk('bg'),
                  color: tk('fg'),
                  border: `2px solid ${w.source === n.id ? tk('acc') : CAT[def?.category ?? 'logic'].color}`,
                  borderRadius: 8,
                  font: 'inherit',
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                {CAT[def?.category ?? 'logic'].icon}
                <span style={{ flex: 1, textAlign: 'left' }}>{def?.name ?? n.type}</span>
                {st && (
                  <span style={{ color: tk(STATUS_TONE[st.status]) }}>
                    {STATUS_ICON[st.status]}
                  </span>
                )}
              </button>
            </foreignObject>
          );
        })}
      </svg>
    </section>
  );
}

export interface RunHistoryProps {
  runs: Run[];
  lang?: Lang;
}

/** Run history: newest first, per-step status and attempts. */
export function RunHistoryList({ runs, lang = 'fr' }: RunHistoryProps) {
  const t = useAutomationsT(lang);
  if (runs.length === 0) return <p style={{ color: tk('mute') }}>{t('Automations.Runs.Empty')}</p>;
  return (
    <section aria-label={t('Automations.Runs.Label')} style={{ ...card, display: 'grid', gap: 8 }}>
      {runs.map((r) => {
        const s: StepStatus =
          r.status === 'done' ? 'done' : r.status === 'failed' ? 'failed' : 'running';
        return (
          <details key={r.id}>
            <summary
              style={{
                cursor: 'pointer',
                display: 'flex',
                gap: 8,
                alignItems: 'center',
                color: tk(STATUS_TONE[s]),
              }}
            >
              {STATUS_ICON[s]}
              {new Date(r.startedAt).toLocaleString(lang)} · {t(STATUS_KEY[s])}
            </summary>
            <ul style={{ margin: '6px 0 0', paddingLeft: 24, fontSize: 13 }}>
              {Object.values(r.steps).map((st) => (
                <li key={st.nodeId} style={{ color: tk(STATUS_TONE[st.status]) }}>
                  {st.nodeId}: {t(STATUS_KEY[st.status])} ({st.attempts}{' '}
                  {t('Automations.Runs.Attempts')}){st.error ? ` ${st.error}` : ''}
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </section>
  );
}
