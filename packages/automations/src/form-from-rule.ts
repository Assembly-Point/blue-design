/**
 * form-from-rule.ts: turns a saved rule back into the form the editor shows, so a rule can be edited
 * and saved through the same path as a new one (formToRule is the inverse).
 */
import type { Rule } from './model';
import { emptyForm, type FormState } from './RuleForm';

export function formFromRule(rule: Rule): FormState {
  const f = emptyForm();
  f.name = rule.name;
  if (rule.trigger.kind === 'data') {
    f.triggerKind = 'data';
    f.key = rule.trigger.key;
    f.prefix = rule.trigger.prefix;
  } else if (rule.trigger.mode === 'interval') {
    f.triggerKind = 'schedule';
    f.mode = 'interval';
    f.minutes = String(rule.trigger.minutes);
  } else {
    f.triggerKind = 'schedule';
    f.mode = 'daily';
    f.time = rule.trigger.time;
  }
  if (rule.action.kind === 'command') {
    f.actionKind = 'command';
    f.commandId = rule.action.commandId;
  } else {
    f.actionKind = 'notify';
    f.title = rule.action.title;
    f.body = rule.action.body ?? '';
  }
  return f;
}
