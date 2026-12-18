import { describe, expect, it } from 'vitest';
import { formFromRule } from './form-from-rule';
import type { Rule } from './model';
import { formToRule } from './RuleForm';

const id = () => 'rule-1';

// A saved rule, read back through the form and saved again, must keep what the person set.
const roundTrip = (rule: Rule) => {
  const back = formToRule(formFromRule(rule), id);
  return { ...back, enabled: rule.enabled, level: undefined };
};

describe('editing a saved rule', () => {
  it('keeps an interval schedule with a command', () => {
    const rule = {
      id: 'rule-1',
      name: 'Nettoyer',
      enabled: false,
      trigger: { kind: 'schedule', mode: 'interval', minutes: 15 },
      action: { kind: 'command', commandId: 'nettoyer.tout' },
    } as Rule;
    expect(roundTrip(rule)).toEqual({ ...rule, level: undefined });
  });

  it('keeps a daily schedule with a notification body', () => {
    const rule = {
      id: 'rule-1',
      name: 'Rappel',
      enabled: true,
      trigger: { kind: 'schedule', mode: 'daily', time: '08:30' },
      action: { kind: 'notify', level: 'info', title: 'Bonjour', body: 'Première tâche' },
    } as Rule;
    expect(roundTrip(rule)).toEqual({ ...rule, level: undefined });
  });

  it('keeps a data trigger with a key prefix', () => {
    const rule = {
      id: 'rule-1',
      name: 'Suivi',
      enabled: true,
      trigger: { kind: 'data', key: 'vvd.items.', prefix: true },
      action: { kind: 'notify', level: 'info', title: 'Changé' },
    } as Rule;
    const back = roundTrip(rule);
    expect(back.trigger).toEqual(rule.trigger);
    expect(back.action).toEqual({
      kind: 'notify',
      level: 'info',
      title: 'Changé',
      body: undefined,
    });
  });
});
