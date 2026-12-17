import { describe, expect, it } from 'vitest';
import { newRun, PermanentError, runWorkflow } from './engine';
import {
  connect,
  createRegistry,
  demoNodes,
  emptyWorkflow,
  issues,
  levels,
  makeNode,
  normalize,
  wireError,
} from './model';

const reg = createRegistry(demoNodes);
function chain() {
  let w = emptyWorkflow('w', 'W');
  w = {
    ...w,
    nodes: [
      makeNode('schedule.in', 'a'),
      makeNode('template', 'b'),
      makeNode('assistant.ask', 'c'),
      makeNode('note.create', 'd'),
    ],
  };
  w = connect(w, reg, 'a', 'b').workflow;
  w = connect(w, reg, 'b', 'c').workflow;
  return w;
}

describe('model', () => {
  it('rejects bad wires', () => {
    const w = chain();
    expect(wireError(w, reg, 'a', 'a')).toBe('self');
    expect(wireError(w, reg, 'a', 'b')).toBe('duplicate');
    expect(wireError(w, reg, 'b', 'a')).toBe('trigger-input');
    expect(wireError(w, reg, 'd', 'c')).toBe('no-output');
    expect(wireError(w, reg, 'a', 'c')).toBe('type-mismatch');
  });
  it('rejects a wire that closes a cycle', () => {
    let w = emptyWorkflow('w', 'W');
    w = { ...w, nodes: [makeNode('wait', 'x'), makeNode('wait', 'y'), makeNode('wait', 'z')] };
    w = connect(w, reg, 'x', 'y').workflow;
    w = connect(w, reg, 'y', 'z').workflow;
    expect(wireError(w, reg, 'z', 'x')).toBe('cycle');
  });
  it('orders in parallel levels and reports issues', () => {
    const w = chain();
    expect(levels(w)).toEqual([['a', 'd'], ['b'], ['c']]);
    expect(issues(w, reg)).toEqual([{ kind: 'unwired', node: 'd' }]);
  });
  it('normalize drops cyclic and dangling wires from stored data', () => {
    const w = normalize(
      {
        id: 'w',
        nodes: [makeNode('wait', 'x'), makeNode('wait', 'y')],
        edges: [
          { from: 'x', to: 'y' },
          { from: 'y', to: 'x' },
          { from: 'x', to: 'nope' },
        ],
      },
      reg,
    );
    expect(w.edges).toHaveLength(1);
  });
});

const fast = { sleep: async () => undefined, retryDelaysMs: [1, 1] };

describe('engine', () => {
  const w = chain();
  const handlers = (_calls: string[]) => ({
    'schedule.in': () => 'msg',
    template: ({ inputs }: { inputs: Record<string, unknown> }) => `t:${inputs.a}`,
    'assistant.ask': () => 'reply',
    'note.create': () => 'ok',
  });
  it('runs and passes outputs downstream', async () => {
    const run = await runWorkflow(w, newRun(w, {}, 'r', 0), {
      registry: reg,
      handlers: handlers([]) as never,
      ...fast,
    });
    expect(run.status).toBe('done');
    expect(run.steps.b?.output).toBe('t:msg');
  });
  it('retries then succeeds', async () => {
    let n = 0;
    const h = {
      ...handlers([]),
      'assistant.ask': () => {
        n++;
        if (n < 3) throw new Error('flaky');
        return 'ok';
      },
    };
    const run = await runWorkflow(w, newRun(w, {}, 'r', 0), {
      registry: reg,
      handlers: h as never,
      ...fast,
    });
    expect(run.steps.c?.attempts).toBe(3);
    expect(run.status).toBe('done');
  });
  it('permanent errors skip retries and skip downstream', async () => {
    const h = {
      ...handlers([]),
      template: () => {
        throw new PermanentError('bad');
      },
    };
    const run = await runWorkflow(w, newRun(w, {}, 'r', 0), {
      registry: reg,
      handlers: h as never,
      ...fast,
    });
    expect(run.steps.b).toMatchObject({ status: 'failed', attempts: 1 });
    expect(run.steps.c?.status).toBe('skipped');
    expect(run.status).toBe('failed');
  });
  it('times out a hung step', async () => {
    const h = { ...handlers([]), template: () => new Promise(() => undefined) };
    const run = await runWorkflow(w, newRun(w, {}, 'r', 0), {
      registry: reg,
      handlers: h as never,
      retryDelaysMs: [],
      stepTimeoutMs: 10,
    });
    expect(run.steps.b?.error).toMatch(/timed out/);
  });
  it('resumes from a checkpoint without repeating done steps', async () => {
    const seen: string[] = [];
    const h = {
      ...handlers([]),
      'schedule.in': () => {
        seen.push('a');
        return 'msg';
      },
      template: () => {
        seen.push('b');
        throw new PermanentError('stop');
      },
    };
    const first = await runWorkflow(w, newRun(w, {}, 'r', 0), {
      registry: reg,
      handlers: h as never,
      ...fast,
    });
    const saved = JSON.parse(JSON.stringify(first));
    saved.steps.b.status = 'pending';
    saved.status = 'running';
    const h2 = {
      ...handlers([]),
      'schedule.in': () => {
        seen.push('a2');
        return 'x';
      },
    };
    const second = await runWorkflow(w, saved, { registry: reg, handlers: h2 as never, ...fast });
    expect(seen).not.toContain('a2');
    expect(second.status).toBe('done');
  });
});
