import { describe, expect, it } from 'vitest';
import { deployJobs } from './siteJobs';

const NOW = 1_000_000;
const past = [60_000];

describe('deployJobs', () => {
  it('shows no job when there is no run, so the footer pill stays hidden', () => {
    expect(deployJobs(null, past, NOW, 'Deploy')).toEqual([]);
  });
  it('shows no job once the run is done or failed', () => {
    expect(deployJobs({ id: 1, status: 'done' }, past, NOW, 'Deploy')).toEqual([]);
    expect(deployJobs({ id: 1, status: 'failed' }, past, NOW, 'Deploy')).toEqual([]);
  });
  it('lists a running deploy with its estimated progress', () => {
    const jobs = deployJobs(
      { id: 1, status: 'running', startedAt: NOW - 30_000 },
      past,
      NOW,
      'Deploy',
    );
    expect(jobs).toHaveLength(1);
    expect(jobs[0]?.label).toBe('Deploy');
    expect(jobs[0]?.progress).toBeCloseTo(0.5);
  });
  it('lists a queued deploy at zero progress', () => {
    const jobs = deployJobs({ id: 2, status: 'queued' }, past, NOW, 'Deploy');
    expect(jobs).toEqual([{ label: 'Deploy', progress: 0 }]);
  });
});
