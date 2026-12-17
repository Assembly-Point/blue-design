/**
 * engine.ts: runs an automation step by step, with retries, timeouts and checkpoints so it can resume
 *
 * Context: an automation might call the network, wait, or ask the assistant, so a run can fail
 * halfway. The engine must keep going where it can, try again where a retry might help, and save
 * progress so a run survives a reload. The graph itself is checked by model.ts first (see levels).
 * What it implements: runWorkflow() walks the workflow in dependency order, so each node receives its
 * upstream outputs. Each step runs through a handler, with a timeout (30 seconds by default) and
 * retries after the delays in RETRY_DELAYS_MS. A PermanentError skips the retries, because bad
 * settings will not fix themselves. After every step settles, the checkpoint callback receives the
 * run, so the host can store it. runWorkflow() resumes an interrupted run: steps already done are
 * not executed again, so side effects never repeat. Independent branches run in parallel. Each step
 * ends as done, failed or skipped, and the run ends as done or failed.
 * Gotcha: a failed step marks its downstream steps skipped, so they never run with missing inputs.
 */
import { levels, type NodeRegistry, type WfNode, type Workflow } from './model';

/** Throw to skip retries (bad settings will not fix themselves). */
export class PermanentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PermanentError';
  }
}

export interface StepContext {
  node: WfNode;
  /** Outputs of upstream nodes, by node id. */
  inputs: Record<string, unknown>;
  event: unknown;
  signal: AbortSignal;
}
export type StepHandler = (ctx: StepContext) => Promise<unknown> | unknown;

export type StepStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped';
export interface StepRecord {
  nodeId: string;
  status: StepStatus;
  attempts: number;
  output?: unknown;
  error?: string;
  ms?: number;
}
export type RunStatus = 'running' | 'done' | 'failed';
export interface Run {
  id: string;
  workflowId: string;
  status: RunStatus;
  startedAt: number;
  endedAt?: number;
  event: unknown;
  steps: Record<string, StepRecord>;
}

export interface EngineOptions {
  handlers: Record<string, StepHandler>;
  registry: NodeRegistry;
  retryDelaysMs?: number[];
  stepTimeoutMs?: number;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
  /** Called after every step settles: persist the run so it can resume. */
  checkpoint?: (run: Run) => void | Promise<void>;
}

export const RETRY_DELAYS_MS = [500, 2000];
export const STEP_TIMEOUT_MS = 30000;

async function withTimeout<T>(fn: (s: AbortSignal) => Promise<T> | T, ms: number): Promise<T> {
  const ac = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, rej) => {
    timer = setTimeout(() => {
      ac.abort();
      rej(new Error(`Step timed out after ${ms} ms`));
    }, ms);
  });
  try {
    return await Promise.race([Promise.resolve(fn(ac.signal)), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export function newRun(w: Workflow, event: unknown, id: string, startedAt: number): Run {
  const steps: Record<string, StepRecord> = {};
  for (const n of w.nodes) steps[n.id] = { nodeId: n.id, status: 'pending', attempts: 0 };
  return { id, workflowId: w.id, status: 'running', startedAt, event, steps };
}

/**
 * Run (or resume) a workflow. Steps already `done` in `run` are not executed again, so a run
 * interrupted mid-way resumes without repeating side effects. Independent branches run in parallel;
 * a failed step marks its downstream steps `skipped`.
 */
export async function runWorkflow(w: Workflow, run: Run, opts: EngineOptions): Promise<Run> {
  const delays = opts.retryDelaysMs ?? RETRY_DELAYS_MS;
  const timeout = opts.stepTimeoutMs ?? STEP_TIMEOUT_MS;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const now = opts.now ?? Date.now;
  const byId = new Map(w.nodes.map((n) => [n.id, n]));
  const save = async () => {
    await opts.checkpoint?.(run);
  };

  const exec = async (id: string) => {
    const node = byId.get(id) as WfNode;
    const rec = run.steps[id] as StepRecord;
    if (rec.status === 'done') return;
    const ups = w.edges.filter((e) => e.to === id).map((e) => e.from);
    if (ups.some((u) => run.steps[u]?.status !== 'done')) {
      rec.status = 'skipped';
      return;
    }
    const handler = opts.handlers[node.type];
    const inputs: Record<string, unknown> = {};
    for (const u of ups) inputs[u] = run.steps[u]?.output;
    rec.status = 'running';
    const t0 = now();
    for (let attempt = 0; ; attempt++) {
      rec.attempts = attempt + 1;
      try {
        if (!handler) throw new PermanentError(`No handler for ${node.type}`);
        rec.output = await withTimeout(
          (signal) => handler({ node, inputs, event: run.event, signal }),
          timeout,
        );
        rec.status = 'done';
        rec.error = undefined;
        break;
      } catch (e) {
        rec.error = (e as Error).message;
        if (e instanceof PermanentError || attempt >= delays.length) {
          rec.status = 'failed';
          break;
        }
        await sleep(delays[attempt] as number);
      }
    }
    rec.ms = now() - t0;
    await save();
  };

  for (const level of levels(w)) await Promise.all(level.map(exec));
  const all = Object.values(run.steps);
  run.status = all.some((s) => s.status === 'failed') ? 'failed' : 'done';
  run.endedAt = now();
  await save();
  return run;
}

export interface RunHistory {
  add(run: Run): void;
  list(workflowId?: string): Run[];
}

/** Capped run history; the cap is visible via `dropped`. */
export function createRunHistory(max = 50): RunHistory & { readonly dropped: number } {
  let runs: Run[] = [];
  let dropped = 0;
  return {
    add(run) {
      runs = [run, ...runs.filter((r) => r.id !== run.id)];
      if (runs.length > max) {
        dropped += runs.length - max;
        runs = runs.slice(0, max);
      }
    },
    list: (id) => (id ? runs.filter((r) => r.workflowId === id) : runs),
    get dropped() {
      return dropped;
    },
  };
}
