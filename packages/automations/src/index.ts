/**
 * index.ts: the public surface of @apds/automations. Framework-free pieces first, then the React editor.
 */
export { AUTOMATION_KEY_PREFIX, createRunner, type Runner, type RunnerPorts } from './runner';
export { isScheduleDue, type ScheduleState } from './schedule';
export {
  ActionSchema,
  LOG_LIMIT,
  type Action,
  type LogEntry,
  type Rule,
  RuleSchema,
  type Trigger,
  TriggerSchema,
  parseRule,
} from './model';
export { appendLogEntry, logKey, readLog, readRules, rulesKey, writeRules } from './store';
export { startAutomations, TICK_MS } from './start';
export { type AutoLang, automationKeys, t } from './i18n';
export { RulesPage } from './RulesPage';
