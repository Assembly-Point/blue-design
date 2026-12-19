/**
 * store.ts: keeps the rules and the run log in storage, through the Blue Design storage registry.
 *
 * Rules live under apds.automations.rules and the run log under apds.automations.log (capped at
 * LOG_LIMIT entries). Both are registered, so export-all and delete-all cover them. Bad stored data
 * falls back to an empty list instead of breaking the page. Pass an adapter in tests (memoryAdapter).
 */
import { registerKey, type StorageAdapter } from '@blue-design/core/storage';
import {
  LastRunsSchema,
  LOG_LIMIT,
  type LogEntry,
  LogEntrySchema,
  type Rule,
  RulesSchema,
} from './model';

export const rulesKey = registerKey<Rule[]>({
  key: 'apds.automations.rules',
  version: 1,
  schema: RulesSchema,
  fallback: [],
  label: 'Automations rules',
});

export const logKey = registerKey<LogEntry[]>({
  key: 'apds.automations.log',
  version: 1,
  schema: LogEntrySchema.array().max(LOG_LIMIT),
  fallback: [],
  label: 'Automations run log',
});

/** When each scheduled rule last ran (rule id to epoch ms), so a reload does not run a daily rule again. */
export const lastRunsKey = registerKey<Record<string, number>>({
  key: 'apds.automations.lastRuns',
  version: 1,
  schema: LastRunsSchema,
  fallback: {},
  label: 'Automations last runs',
});

export function readRules(adapter?: StorageAdapter): Rule[] {
  return rulesKey.get(adapter);
}

export function writeRules(rules: Rule[], adapter?: StorageAdapter): boolean {
  return rulesKey.set(rules, adapter);
}

export function readLog(adapter?: StorageAdapter): LogEntry[] {
  return logKey.get(adapter);
}

/** Adds one entry to the front of the log and keeps the newest `keepLast`. */
export function appendLogEntry(entry: LogEntry, keepLast: number, adapter?: StorageAdapter): void {
  const next = [entry, ...logKey.get(adapter)].slice(0, keepLast);
  logKey.set(next, adapter);
}
