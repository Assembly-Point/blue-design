import { describe, expect, it } from 'vitest';
import { overallState, stageProgress, stageStates } from './stageList-model';

describe('stageStates', () => {
  it('keeps every stage waiting before the job starts', () => {
    expect(stageStates(3, 0, 'pending')).toEqual(['todo', 'todo', 'todo']);
  });
  it('marks earlier stages done, the current one active and later ones waiting', () => {
    expect(stageStates(4, 2, 'running')).toEqual(['done', 'done', 'active', 'todo']);
  });
  it('marks the failed stage and leaves later ones waiting', () => {
    expect(stageStates(4, 1, 'error')).toEqual(['done', 'error', 'todo', 'todo']);
  });
  it('marks every stage done when the job is done, whatever the current index says', () => {
    expect(stageStates(3, 0, 'done')).toEqual(['done', 'done', 'done']);
  });
  it('flags only the stage that went wrong when the job finished with a problem', () => {
    expect(stageStates(3, 1, 'partial')).toEqual(['done', 'warn', 'done']);
    expect(stageStates(2, undefined, 'partial')).toEqual(['done', 'done']);
  });
  it('clamps a current index that is out of range or invalid', () => {
    expect(stageStates(3, 9, 'running')).toEqual(['done', 'done', 'active']);
    expect(stageStates(3, -4, 'running')).toEqual(['active', 'todo', 'todo']);
    expect(stageStates(2, Number.NaN, 'running')).toEqual(['active', 'todo']);
  });
  it('returns an empty list for no stages', () => {
    expect(stageStates(0, 0, 'running')).toEqual([]);
  });
});

describe('overallState', () => {
  it('maps the job status to the state its headline icon shows', () => {
    expect(overallState('pending')).toBe('todo');
    expect(overallState('running')).toBe('active');
    expect(overallState('partial')).toBe('warn');
    expect(overallState('done')).toBe('done');
    expect(overallState('error')).toBe('error');
  });
});

describe('stageProgress', () => {
  it('counts an active stage as half done', () => {
    expect(stageProgress(['done', 'active', 'todo', 'todo'])).toBe(0.375);
  });
  it('is 0 with no stages and 1 when all are done or warned', () => {
    expect(stageProgress([])).toBe(0);
    expect(stageProgress(['done', 'warn'])).toBe(1);
  });
});
