import { describe, expect, it } from 'vitest';
import {
  canRun,
  formatRate,
  type PipelineJob,
  pipelineRatePerMinute,
  pipelineStageCounts,
  runTransition,
} from './pipeline-model';

const job = (id: string, doneAt?: number): PipelineJob => ({ id, title: id, stages: [], doneAt });

describe('runTransition', () => {
  it('pauses a running run and resumes a paused one', () => {
    expect(runTransition('running', 'pause')).toBe('paused');
    expect(runTransition('paused', 'resume')).toBe('running');
  });

  it('ignores pause while paused and resume while running', () => {
    expect(runTransition('paused', 'pause')).toBe('paused');
    expect(runTransition('running', 'resume')).toBe('running');
  });

  it('stops from running or paused, and a stopped run cannot resume', () => {
    expect(runTransition('running', 'stop')).toBe('stopped');
    expect(runTransition('paused', 'stop')).toBe('stopped');
    expect(runTransition('stopped', 'resume')).toBe('stopped');
    expect(runTransition('stopped', 'pause')).toBe('stopped');
  });
});

describe('canRun', () => {
  it('enables only the controls the run state allows', () => {
    expect(canRun('running')).toEqual({ pause: true, resume: false, stop: true });
    expect(canRun('paused')).toEqual({ pause: false, resume: true, stop: true });
    expect(canRun('stopped')).toEqual({ pause: false, resume: false, stop: false });
  });
});

describe('pipelineStageCounts', () => {
  it('counts every stage segment in each state across jobs', () => {
    const counts = pipelineStageCounts([
      {
        id: 'a',
        title: 'A',
        stages: [
          { id: 'a1', label: 'Import', state: 'done' },
          { id: 'a2', label: 'Resize', state: 'running' },
        ],
      },
      {
        id: 'b',
        title: 'B',
        stages: [{ id: 'b1', label: 'Import', state: 'failed' }],
      },
    ]);
    expect(counts).toEqual({ queued: 0, running: 1, paused: 0, done: 1, failed: 1 });
  });
});

describe('pipelineRatePerMinute', () => {
  it('counts only jobs finished by the elapsed run time', () => {
    const jobs = [job('a', 60_000), job('b', 150_000), job('c')];
    expect(pipelineRatePerMinute(jobs, 120_000)).toBeCloseTo(0.5);
    expect(pipelineRatePerMinute(jobs, 300_000)).toBeCloseTo(0.4);
  });

  it('is zero before the run has started', () => {
    expect(pipelineRatePerMinute([job('a', 0)], 0)).toBe(0);
  });
});

describe('formatRate', () => {
  it('writes one decimal with the decimal mark of the language', () => {
    expect(formatRate(1.5, 'fr')).toBe('1,5');
    expect(formatRate(1.5, 'en')).toBe('1.5');
    expect(formatRate(2, 'en')).toBe('2');
  });
});
