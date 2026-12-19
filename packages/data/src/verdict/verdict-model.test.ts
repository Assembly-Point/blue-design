import { describe, expect, it } from 'vitest';
import {
  fixableIds,
  sortIssues,
  summarizeVerdict,
  toggleFocus,
  type VerdictIssue,
} from './verdict-model';

const issues: VerdictIssue[] = [
  { id: 'a', severity: 'info', text: 'a' },
  { id: 'b', severity: 'warning', text: 'b', fixable: true },
  { id: 'c', severity: 'error', text: 'c' },
  { id: 'd', severity: 'warning', text: 'd' },
];

describe('verdict model', () => {
  it('counts and picks the level', () => {
    expect(summarizeVerdict(issues)).toEqual({ errors: 1, warnings: 2, infos: 1, level: 'bad' });
    expect(summarizeVerdict([issues[1] as VerdictIssue]).level).toBe('caution');
    expect(summarizeVerdict([issues[0] as VerdictIssue]).level).toBe('ok');
    expect(summarizeVerdict([]).level).toBe('ok');
  });
  it('sorts worst first and keeps the order inside a severity', () => {
    expect(sortIssues(issues).map((i) => i.id)).toEqual(['c', 'b', 'd', 'a']);
  });
  it('clears the focus when the focused issue is chosen again', () => {
    expect(toggleFocus(null, 'b')).toBe('b');
    expect(toggleFocus('b', 'b')).toBeNull();
    expect(toggleFocus('b', 'c')).toBe('c');
  });
  it('lists only fixable errors and warnings', () => {
    expect(fixableIds(issues)).toEqual(['b']);
  });
});
