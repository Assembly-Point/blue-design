/**
 * siteJobs.ts: the jobs the footer shows. The only real background job the site runs is the deploy
 * (the CI build of the running app), so it is the one that fills the footer's job pill.
 * What it does: maps the newest deploy run to a footer job while it is queued or running; a finished
 * or missing run gives no job, so the pill does not render at all.
 * Gotcha: the progress is an estimate from past deploy durations (ciProgress caps it at 0.95).
 */

import { type CiRun, ciProgress } from '@blue-design/shell';
import type { FooterJob } from '@blue-design/ui';

export function deployJobs(
  run: CiRun | null,
  pastDurationsMs: readonly number[],
  now: number,
  label: string,
): FooterJob[] {
  if (!run || (run.status !== 'queued' && run.status !== 'running')) return [];
  return [{ label, progress: ciProgress(run, pastDurationsMs, now) }];
}
