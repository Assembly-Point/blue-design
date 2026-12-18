import { describe, expect, it } from 'vitest';
import { jobSummary } from './FooterJobs';

describe('jobSummary', () => {
  it('is empty when no job runs', () => {
    expect(jobSummary([])).toEqual({ count: 0, progress: 0 });
  });
  it('counts the jobs and averages their progress', () => {
    const s = jobSummary([
      { label: 'Importation', progress: 0.5 },
      { label: 'Export', progress: 0.25 },
    ]);
    expect(s.count).toBe(2);
    expect(s.progress).toBeCloseTo(0.375);
  });
  it('clamps progress to 0..1 and treats NaN as 0', () => {
    expect(jobSummary([{ label: 'a', progress: 3 }]).progress).toBe(1);
    expect(jobSummary([{ label: 'a', progress: -1 }]).progress).toBe(0);
    expect(jobSummary([{ label: 'a', progress: Number.NaN }]).progress).toBe(0);
  });
});
