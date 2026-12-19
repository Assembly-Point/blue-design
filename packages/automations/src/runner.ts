/**
 * runner.ts: evaluates triggers, runs actions and writes the run log. Framework-free.
 *
 * createRunner({ rules, log, commands, notify, now }) takes its ports as parameters: the rules and
 * the log are read and written through `rules` and `log`, a palette command runs through `commands`
 * (commands.run(id) returns false when the id is unknown or unavailable), and notifications go out
 * through `notify`. The React app wires the real ones (store.ts, @blue-design/commands, @blue-design/feedback);
 * tests wire fakes and a fake clock.
 * Gotcha: a data-change rule never reacts to Blue Design's own automation keys, so a rule cannot loop on its
 * own log writes. Re-entrant fires are dropped while a rule is running.
 */

import { type Action, LOG_LIMIT, type LogEntry, type Rule } from './model';
import { isScheduleDue, type ScheduleState } from './schedule';

export interface RunnerPorts {
  rules(): Rule[];
  appendLog(entry: LogEntry, keepLast: number): void;
  /** Last scheduled run per rule id, kept across reloads. Without it a daily rule fires on every page load. */
  lastRuns?: { read(): Record<string, number>; write(runs: Record<string, number>): void };
  commands: { run(id: string): boolean };
  notify(input: {
    level: 'info' | 'success' | 'warning' | 'error';
    title: string;
    body?: string;
  }): void;
  now(): number;
}

export interface Runner {
  /** Evaluates every enabled schedule rule against the clock. Returns the entries written. */
  tick(): LogEntry[];
  /** Fires enabled data rules that match a changed storage key. */
  onDataChange(key: string): LogEntry[];
  /** Runs one rule now, whether enabled or not, and returns its log entry. */
  testRun(ruleId: string): LogEntry | undefined;
}

export const AUTOMATION_KEY_PREFIX = 'apds.automations';

let seq = 0;
const newId = (now: number) => `${now.toString(36)}-${(seq++).toString(36)}`;

function execute(action: Action, ports: RunnerPorts): { ok: boolean; message: string } {
  try {
    if (action.kind === 'command') {
      const ran = ports.commands.run(action.commandId);
      return ran
        ? { ok: true, message: `command:${action.commandId}` }
        : { ok: false, message: `unavailable:${action.commandId}` };
    }
    ports.notify({ level: action.level, title: action.title, body: action.body });
    return { ok: true, message: 'notified' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'error' };
  }
}

export function createRunner(ports: RunnerPorts): Runner {
  const schedule = new Map<string, ScheduleState>();
  const busy = new Set<string>();
  const saveRun = (id: string, at: number) =>
    ports.lastRuns?.write({ ...ports.lastRuns.read(), [id]: at });

  function fire(rule: Rule, trigger: LogEntry['trigger']): LogEntry | undefined {
    if (busy.has(rule.id)) return undefined;
    busy.add(rule.id);
    try {
      const now = ports.now();
      const res = execute(rule.action, ports);
      const entry: LogEntry = {
        id: newId(now),
        ruleId: rule.id,
        ruleName: rule.name,
        at: now,
        trigger,
        ok: res.ok,
        message: res.message,
      };
      ports.appendLog(entry, LOG_LIMIT);
      return entry;
    } finally {
      busy.delete(rule.id);
    }
  }

  return {
    tick() {
      const now = ports.now();
      const out: LogEntry[] = [];
      for (const rule of ports.rules()) {
        if (!rule.enabled || rule.trigger.kind !== 'schedule') continue;
        // Interval clocks restart with the page; a daily rule must know it already ran today, here or in another tab.
        const state =
          rule.trigger.mode === 'daily' && ports.lastRuns
            ? { lastRunAt: ports.lastRuns.read()[rule.id] }
            : (schedule.get(rule.id) ?? {});
        if (state.lastRunAt === undefined && rule.trigger.mode === 'interval') {
          schedule.set(rule.id, { lastRunAt: now });
          continue;
        }
        if (!isScheduleDue(rule, state, now)) continue;
        schedule.set(rule.id, { lastRunAt: now });
        if (rule.trigger.mode === 'daily') saveRun(rule.id, now);
        const e = fire(rule, 'schedule');
        if (e) out.push(e);
      }
      return out;
    },
    onDataChange(key) {
      if (key.startsWith(AUTOMATION_KEY_PREFIX)) return [];
      const out: LogEntry[] = [];
      for (const rule of ports.rules()) {
        const t = rule.trigger;
        if (!rule.enabled || t.kind !== 'data') continue;
        const hit = t.prefix ? key.startsWith(t.key) : key === t.key;
        if (!hit) continue;
        const e = fire(rule, 'data');
        if (e) out.push(e);
      }
      return out;
    },
    testRun(ruleId) {
      const rule = ports.rules().find((r) => r.id === ruleId);
      return rule ? fire(rule, 'test') : undefined;
    },
  };
}
