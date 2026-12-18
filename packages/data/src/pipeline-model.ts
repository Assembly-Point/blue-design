/**
 * pipeline-model.ts: the stage states and run rules behind JobPipeline.tsx, with no React.
 *
 * Context: a batch job passes through named stages (import, resize, tag, export). The panel shows
 * each job as a row of stage segments, and the whole run can be paused, resumed or stopped. The
 * rules for which control is allowed in which state live here, so they can be tested without a
 * screen and the buttons never disagree with the state machine.
 * What it implements: StageState (queued, running, paused, done, failed), PipelineJob (id, title,
 * stages), runTransition (pause, resume and stop move the run between running, paused and
 * stopped; any other action in a state leaves it unchanged), canRun (which of the three buttons
 * is enabled) and pipelineStageCounts (how many stage segments are in each state).
 * Also: pipelineRatePerMinute (finished jobs per minute of run time, from each job's finish time)
 * and formatRate (the rate in the reader's language).
 * Gotcha: a stop does not rewrite the stages. The app decides what a stopped stage becomes; the
 * panel only shows what it is given.
 */

export type StageState = 'queued' | 'running' | 'paused' | 'done' | 'failed';

export type RunState = 'running' | 'paused' | 'stopped';

export type RunAction = 'pause' | 'resume' | 'stop';

export interface PipelineStage {
  id: string;
  label: string;
  state: StageState;
}

export interface PipelineJob {
  id: string;
  title: string;
  stages: PipelineStage[];
  /** Milliseconds of run time when every stage finished; unset until the job is done. */
  doneAt?: number;
}

/** Pause only from running, resume only from paused, stop from running or paused. */
export function runTransition(run: RunState, action: RunAction): RunState {
  if (action === 'pause') return run === 'running' ? 'paused' : run;
  if (action === 'resume') return run === 'paused' ? 'running' : run;
  return 'stopped';
}

/** Which controls are enabled in a run state. Stop is over once the run has stopped. */
export function canRun(run: RunState): { pause: boolean; resume: boolean; stop: boolean } {
  return {
    pause: run === 'running',
    resume: run === 'paused',
    stop: run !== 'stopped',
  };
}

export type StageCounts = Record<StageState, number>;

/** Stage segments in each state, across every job. */
export function pipelineStageCounts(jobs: readonly PipelineJob[]): StageCounts {
  const counts: StageCounts = { queued: 0, running: 0, paused: 0, done: 0, failed: 0 };
  for (const job of jobs) for (const stage of job.stages) counts[stage.state] += 1;
  return counts;
}

/** Finished jobs per minute of run time. A job counts once its doneAt is within the elapsed run time. */
export function pipelineRatePerMinute(jobs: readonly PipelineJob[], elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  const finished = jobs.filter((job) => job.doneAt !== undefined && job.doneAt <= elapsedMs).length;
  return finished / (elapsedMs / 60_000);
}

/** The rate with at most one decimal, written the way the reader's language writes numbers. */
export function formatRate(rate: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(rate);
}
