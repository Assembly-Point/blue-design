/**
 * variants.tsx: the automations design options (graph, steps, run history) with a live demo workflow
 *
 * Context: the team compares the automation screens in the gallery and votes on them in the Vetos page.
 * Each look needs a working example, so this file seeds a small "Morning digest" workflow (a schedule
 * feeding a template, the assistant and a note) and runs it through the real engine with fake steps.
 * What it implements: one VariantMeta per look, each rendering the matching screen from AutomationsUI
 * with the seeded workflow. The demo uses the demo node catalog from model.ts and the engine's
 * PermanentError, so the gallery shows the same behaviour the apps get.
 * Gotcha: the example is seeded in this file, so every review starts from the same workflow.
 */
import { useState } from 'react';
import type { VariantMeta } from '../kit';
import { RunHistoryList, WorkflowGraph, WorkflowSteps } from './AutomationsUI';
import { newRun, PermanentError, type Run, runWorkflow } from './engine';
import {
  connect,
  createRegistry,
  demoNodes,
  emptyWorkflow,
  makeNode,
  type Workflow,
} from './model';

const registry = createRegistry(demoNodes);
function seed(): Workflow {
  let w: Workflow = {
    ...emptyWorkflow('demo', 'Morning digest'),
    nodes: [
      makeNode('schedule.in', 'a'),
      makeNode('template', 'b'),
      makeNode('assistant.ask', 'c'),
      makeNode('note.create', 'd'),
    ],
  };
  w = connect(w, registry, 'a', 'b').workflow;
  w = connect(w, registry, 'b', 'c').workflow;
  w = connect(w, registry, 'c', 'd').workflow;
  return w;
}
const handlers = {
  'schedule.in': () => 'tick',
  template: () => 'Hello',
  'assistant.ask': () => 'Reply',
  'note.create': () => {
    throw new PermanentError('Notes are read-only in the demo');
  },
};

function Demo({ graph }: { graph: boolean }) {
  const [w, setW] = useState(seed);
  const [run, setRun] = useState<Run | null>(null);
  const [runs, setRuns] = useState<Run[]>([]);
  const go = async () => {
    const r = newRun(w, {}, `r${Date.now()}`, Date.now());
    setRun(r);
    const done = await runWorkflow(w, r, {
      registry,
      handlers,
      retryDelaysMs: [50],
      checkpoint: (x) => setRun({ ...x, steps: { ...x.steps } }),
    });
    setRun({ ...done, steps: { ...done.steps } });
    setRuns((p) => [{ ...done }, ...p]);
  };
  const Ed = graph ? WorkflowGraph : WorkflowSteps;
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <Ed workflow={w} registry={registry} onChange={setW} onRun={go} run={run} />
      <RunHistoryList runs={runs} />
    </div>
  );
}

export const automationVariants: VariantMeta[] = [
  {
    id: 'automations-steps',
    component: 'WorkflowEditor',
    name: 'Steps list',
    note: 'Linear levels with link buttons; best on phones.',
    render: () => <Demo graph={false} />,
  },
  {
    id: 'automations-graph',
    component: 'WorkflowEditor',
    name: 'Graph',
    note: 'SVG canvas with wires and live step status.',
    render: () => <Demo graph />,
  },
  {
    id: 'automations-runs',
    component: 'RunHistory',
    name: 'Run history',
    note: 'Per-step status, tries and errors after a run.',
    render: () => <Demo graph={false} />,
  },
];
