import { describe, expect, it } from 'vitest';
import { canRun, pipelineStageCounts, runTransition } from './pipeline-model';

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
