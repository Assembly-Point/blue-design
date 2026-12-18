import { describe, expect, it } from 'vitest';
import { issueLabelKey, statusColor, statusLabelKey } from './nodeStatus';

describe('node status labels', () => {
  it('maps each run state to its catalog key', () => {
    expect(statusLabelKey('idle')).toBe('Charts.NodeEditor.Run.Idle');
    expect(statusLabelKey('running')).toBe('Charts.NodeEditor.Run.Running');
    expect(statusLabelKey('done')).toBe('Charts.NodeEditor.Run.Done');
    expect(statusLabelKey('failed')).toBe('Charts.NodeEditor.Run.Failed');
  });

  it('reads an unknown or missing state as idle', () => {
    expect(statusLabelKey(undefined)).toBe('Charts.NodeEditor.Run.Idle');
    expect(statusLabelKey('exploded')).toBe('Charts.NodeEditor.Run.Idle');
  });

  it('colours failure with the danger token', () => {
    expect(statusColor('failed')).toBe('var(--ap-danger)');
    expect(statusColor('done')).toBe('var(--ap-ok)');
  });

  it('names a validator issue by its code', () => {
    expect(issueLabelKey('cycle')).toBe('Charts.NodeEditor.Issue.Cycle');
    expect(issueLabelKey('type-mismatch')).toBe('Charts.NodeEditor.Issue.TypeMismatch');
  });
});
