/**
 * stageList-model.ts: the pure rules behind StageList (no React, no DOM).
 *
 * Where it lives: packages/ui, used by StageList.tsx. A long job runs through named stages in a fixed
 * order (fetch, filter, analyse, save). Give it the stage the job is on and how the job is going, and it
 * says what each stage looks like. Kept apart so the rules are tested without drawing anything.
 */

export type StageRunState = 'todo' | 'active' | 'done' | 'warn' | 'error';

/** How the whole job is going. "partial" means it finished but something went wrong on the way. */
export type StageJobStatus = 'pending' | 'running' | 'done' | 'partial' | 'error';

/**
 * State of each of `count` stages, in order.
 * - pending: nothing has started, every stage waits.
 * - running: earlier stages are done, `current` is active, later ones wait.
 * - done: every stage is done.
 * - partial: every stage is done except the one at `current` (if given), which is marked as a warning.
 * - error: earlier stages are done, the one at `current` failed, later ones wait.
 * `current` is clamped into range; a missing or invalid value counts as the first stage.
 */
export function stageStates(
  count: number,
  current: number | undefined,
  status: StageJobStatus,
): StageRunState[] {
  const n = Math.max(0, Math.floor(count));
  const at = Number.isFinite(current)
    ? Math.min(Math.max(Math.floor(current as number), 0), n - 1)
    : 0;
  return Array.from({ length: n }, (_, i): StageRunState => {
    if (status === 'pending') return 'todo';
    if (status === 'done') return 'done';
    if (status === 'partial') return i === current && Number.isFinite(current) ? 'warn' : 'done';
    if (i < at) return 'done';
    if (i > at) return 'todo';
    return status === 'error' ? 'error' : 'active';
  });
}

/** The state that tells how the job as a whole is going, for a headline icon. */
export function overallState(status: StageJobStatus): StageRunState {
  if (status === 'pending') return 'todo';
  if (status === 'running') return 'active';
  if (status === 'partial') return 'warn';
  return status;
}

/** Share of finished stages, 0 to 1 (an active stage counts as half done so the bar moves early). */
export function stageProgress(states: readonly StageRunState[]): number {
  if (states.length === 0) return 0;
  const sum = states.reduce(
    (acc, s) => acc + (s === 'done' || s === 'warn' ? 1 : s === 'active' ? 0.5 : 0),
    0,
  );
  return sum / states.length;
}
