import { describe, expect, it } from 'vitest';
import type { Rule } from './model';
import { parseRule } from './model';
import { isScheduleDue } from './schedule';

const base = {
  id: 'x',
  name: 'Rule',
  enabled: true,
  trigger: { kind: 'schedule', mode: 'daily', time: '09:30' },
  action: { kind: 'notify', title: 'Hi' },
};

describe('parseRule', () => {
  it('accepts a valid rule and defaults the notify level', () => {
    const r = parseRule(base);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.rule.action).toMatchObject({ kind: 'notify', level: 'info' });
  });

  it('rejects a command id that is not a plain id (no shell, no code)', () => {
    const r = parseRule({ ...base, action: { kind: 'command', commandId: 'rm -rf /' } });
    expect(r.ok).toBe(false);
  });

  it('rejects a bad daily time and an out-of-range interval', () => {
    expect(
      parseRule({ ...base, trigger: { kind: 'schedule', mode: 'daily', time: '25:00' } }).ok,
    ).toBe(false);
    expect(
      parseRule({ ...base, trigger: { kind: 'schedule', mode: 'interval', minutes: 0 } }).ok,
    ).toBe(false);
  });
});

describe('isScheduleDue', () => {
  const rule = base as unknown as Rule;
  it('is false before the daily time and true after it, once per day', () => {
    const at = (h: number, m = 0) => new Date(2026, 11, 17, h, m).getTime();
    expect(isScheduleDue(rule, {}, at(9, 29))).toBe(false);
    expect(isScheduleDue(rule, {}, at(9, 30))).toBe(true);
    expect(isScheduleDue(rule, { lastRunAt: at(9, 30) }, at(18))).toBe(false);
  });
});
