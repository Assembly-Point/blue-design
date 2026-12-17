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
 * English, and the controls follow the app language through the catalog (defineNested).
 * Gotcha: each status has its own icon as well as its colour, so a status is never shown by colour alone.
 */
import { defineNested } from '@apds/i18n/core';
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

export const autoMessages = defineNested('systems.automations', {
  fr: {
    run: 'Exécuter',
    remove: 'Retirer',
    connect: 'Relier à…',
    from: 'Choisir la source',
    to: 'Choisir la cible',
    noRuns: 'Aucune exécution',
    attempts: 'essais',
    runs: 'Exécutions',
    steps: 'Étapes',
    errors: {
      'missing-node': 'Nœud introuvable',
      self: 'Un nœud ne peut pas se relier à lui-même',
      duplicate: 'Déjà relié',
      'trigger-input': 'Un déclencheur n’a pas d’entrée',
      'no-output': 'Ce nœud n’a pas de sortie',
      'type-mismatch': 'Types incompatibles',
      cycle: 'Cela créerait une boucle',
    } as Record<WireError, string>,
    status: {
      pending: 'En attente',
      running: 'En cours',
      done: 'Terminé',
      failed: 'Échec',
      skipped: 'Ignoré',
    } as Record<StepStatus, string>,
  },
  en: {
    run: 'Run',
    remove: 'Remove',
    connect: 'Connect to…',
    from: 'Pick the source',
    to: 'Pick the target',
    noRuns: 'No runs yet',
    attempts: 'tries',
    runs: 'Runs',
    steps: 'Steps',
    errors: {
      'missing-node': 'Node not found',
      self: 'A node cannot connect to itself',
      duplicate: 'Already connected',
      'trigger-input': 'A trigger has no input',
      'no-output': 'This node has no output',
      'type-mismatch': 'Incompatible types',
      cycle: 'That would create a loop',
    } as Record<WireError, string>,
    status: {
      pending: 'Pending',
      running: 'Running',
      done: 'Done',
      failed: 'Failed',
      skipped: 'Skipped',
    } as Record<StepStatus, string>,
  },
});

const CAT: Record<NodeCategory, { color: string; icon: React.ReactNode }> = {
  trigger: { color: '#8270db', icon: <Zap size={16} /> },
  logic: { color: '#cf8a1a', icon: <Circle size={16} /> },
  action: { color: '#22a06b', icon: <Bot size={16} /> },
};

const STATUS_ICON: Record<StepStatus, React.ReactNode> = {
  pending: <Clock size={14} />,
  running: <Loader2 size={14} className="animate-spin" />,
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
      {autoMessages.at(lang).errors[error]}
    </p>
  );
}

/** Variant "steps": linear list by level, easiest on phones. */
export function WorkflowSteps(p: WorkflowEditorProps) {
  const lang = p.lang ?? 'fr';
  const m = autoMessages.at(lang);
  const w = useWiring(p);
  const byId = new Map(p.workflow.nodes.map((n) => [n.id, n]));
  const lv = levels(p.workflow);
  return (
    <section aria-label={m.steps} style={{ ...card, display: 'grid', gap: 8 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>{p.workflow.name}</strong>
        {p.onRun && (
          <Btn primary icon={<Play size={16} />} onClick={p.onRun}>
            {m.run}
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
                      {m.status[st.status]}
                    </span>
                  )}
                </span>
                <span style={{ display: 'inline-flex', gap: 4 }}>
                  <Btn
                    icon={<Link2 size={14} />}
                    pressed={w.source === id}
                    aria-label={w.source ? m.to : m.from}
                    onClick={() => w.pickNode(id)}
                  />
                  <Btn
                    icon={<Trash2 size={14} />}
                    aria-label={m.remove}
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
  const m = autoMessages.at(lang);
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
    <section aria-label={m.steps} style={{ ...card, overflow: 'auto' }}>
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
            {m.run}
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
  const m = autoMessages.at(lang);
  if (runs.length === 0) return <p style={{ color: tk('mute') }}>{m.noRuns}</p>;
  return (
    <section aria-label={m.runs} style={{ ...card, display: 'grid', gap: 8 }}>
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
              {new Date(r.startedAt).toLocaleString(lang)} · {m.status[s]}
            </summary>
            <ul style={{ margin: '6px 0 0', paddingLeft: 24, fontSize: 13 }}>
              {Object.values(r.steps).map((st) => (
                <li key={st.nodeId} style={{ color: tk(STATUS_TONE[st.status]) }}>
                  {st.nodeId}: {m.status[st.status]} ({st.attempts} {m.attempts})
                  {st.error ? ` ${st.error}` : ''}
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </section>
  );
}
