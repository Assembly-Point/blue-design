/**
 * index.ts: the public surface of @blue-design/automations. Framework-free pieces first, then the React editor.
 */

export { type AutoLang, automationKeys } from './i18n';
export {
  type Action,
  ActionSchema,
  LOG_LIMIT,
  type LogEntry,
  parseRule,
  type Rule,
  RuleSchema,
  type Trigger,
  TriggerSchema,
} from './model';
export { RulesPage } from './RulesPage';
export { AUTOMATION_KEY_PREFIX, createRunner, type Runner, type RunnerPorts } from './runner';
export { isScheduleDue, type ScheduleState } from './schedule';
export { startAutomations, TICK_MS } from './start';
export { appendLogEntry, logKey, readLog, readRules, rulesKey, writeRules } from './store';
