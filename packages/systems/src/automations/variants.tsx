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
