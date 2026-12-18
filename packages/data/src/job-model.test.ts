import { describe, expect, it } from 'vitest';
import { jobCounts, jobPercent, jobRatePerMinute, jobStatus } from './job-model';
import type { QueueItem } from './queue-model';

const batch: QueueItem[] = [
  { id: 'a', title: 'Import', status: 'done' },
  { id: 'b', title: 'Resize', status: 'running', progress: 0.5 },
  { id: 'c', title: 'Tag', status: 'waiting' },
  { id: 'd', title: 'Export', status: 'failed' },
];

describe('jobCounts', () => {
  it('counts each status once', () => {
    expect(jobCounts(batch)).toEqual({ waiting: 1, running: 1, done: 1, failed: 1 });
  });
});

describe('jobPercent', () => {
  it('is 0 for an empty batch, never a division by zero', () => {
    expect(jobPercent([])).toBe(0);
  });

  it('counts failed jobs as ended', () => {
    expect(jobPercent(batch)).toBe(50);
  });

  it('reaches 100 only when every job has ended, even with failures', () => {
    const allEnded: QueueItem[] = batch.map((item) => ({ ...item, status: 'failed' }));
    expect(jobPercent(allEnded)).toBe(100);
    expect(jobPercent(batch.slice(0, 3))).toBe(33);
  });
});

describe('jobStatus', () => {
  const counts = jobCounts(batch);
  it('paused wins over running', () => {
    expect(jobStatus(true, counts)).toBe('paused');
  });

  it('running wins over waiting', () => {
    expect(jobStatus(false, counts)).toBe('running');
  });

  it('waiting when nothing runs, idle when nothing is left', () => {
    expect(jobStatus(false, { waiting: 2, running: 0, done: 0, failed: 0 })).toBe('waiting');
    expect(jobStatus(false, { waiting: 0, running: 0, done: 4, failed: 0 })).toBe('idle');
  });
});

describe('jobRatePerMinute', () => {
  it('gives jobs per minute and 0 when no time has passed', () => {
    expect(jobRatePerMinute(30, 60000)).toBe(30);
    expect(jobRatePerMinute(10, 0)).toBe(0);
    expect(jobRatePerMinute(0, 60000)).toBe(0);
  });
});
