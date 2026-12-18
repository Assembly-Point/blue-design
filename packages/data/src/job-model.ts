/**
 * job-model.ts: the numbers and status rules behind JobQueue.tsx, with no React.
 *
 * Context: a job queue panel shows how far a batch has got: how many jobs wait, run, succeeded
 * and failed, and a percentage. Those figures are easy to get wrong (an empty batch divides by
 * zero, and a paused batch can still have a running item), so they live here and are tested.
 * What it implements: jobCounts (counts per status), jobPercent (whole percent of finished jobs,
 * 0 for an empty batch, never above 100), jobStatus (paused wins over running, running over
 * waiting, and an empty or finished batch is idle).
 * Gotcha: a failed job counts as finished for the percentage, so a batch with failures still
 * reaches 100 percent when every job has ended.
 */
import type { QueueItem } from './queue-model';

export type JobStatusKey = 'paused' | 'running' | 'waiting' | 'idle';

export interface JobCounts {
  waiting: number;
  running: number;
  done: number;
  failed: number;
}

export function jobCounts(items: QueueItem[]): JobCounts {
  const counts: JobCounts = { waiting: 0, running: 0, done: 0, failed: 0 };
  for (const item of items) counts[item.status] += 1;
  return counts;
}

/** Whole percent of jobs that have ended (done or failed). An empty batch is 0 percent. */
export function jobPercent(items: QueueItem[]): number {
  if (items.length === 0) return 0;
  const { done, failed } = jobCounts(items);
  const ended = Math.min(items.length, done + failed);
  return Math.round((ended / items.length) * 100);
}

/** Status line: paused beats running, running beats waiting, otherwise idle. */
export function jobStatus(paused: boolean, counts: JobCounts): JobStatusKey {
  if (paused) return 'paused';
  if (counts.running > 0) return 'running';
  if (counts.waiting > 0) return 'waiting';
  return 'idle';
}

/** Jobs per minute from a finished count and the elapsed time. No time elapsed gives 0. */
export function jobRatePerMinute(finished: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || finished <= 0) return 0;
  return Math.round((finished / (elapsedMs / 60000)) * 10) / 10;
}
