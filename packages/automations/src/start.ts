/**
 * start.ts: wires the runner to the real world: the palette registry for command actions, the
 * notification store and toasts for notify actions, the storage watch for data rules, and a 30-second
 * clock tick. Call startAutomations() once at app boot; the returned function stops everything.
 * Gotcha: rules are read fresh on every event, so edits in the editor (or in another tab) apply
 * without a restart.
 */
import { registry } from '@blue-design/commands';
import { watchKey } from '@blue-design/core/storage';
import { notifications, toasts } from '@blue-design/feedback';
import { createRunner, type Runner } from './runner';
import { appendLogEntry, lastRunsKey, readRules } from './store';

export const TICK_MS = 30_000;

/** The runner wired to the live palette, notification store and toasts. */
export function createLiveRunner(now: () => number = Date.now): Runner {
  return createRunner({
    rules: () => readRules(),
    appendLog: (entry, keepLast) => appendLogEntry(entry, keepLast),
    lastRuns: { read: () => lastRunsKey.get(), write: (runs) => void lastRunsKey.set(runs) },
    commands: { run: (id) => registry.run(id) },
    notify: (input) => {
      notifications.notify({
        level: input.level,
        title: input.title,
        body: input.body,
        source: 'automations',
      });
      toasts.show({ level: input.level, title: input.title, body: input.body });
    },
    now,
  });
}

export function startAutomations(tickMs = TICK_MS): () => void {
  const runner = createLiveRunner();
  const timer = setInterval(() => runner.tick(), tickMs);
  runner.tick();
  const unwatch = watchKey('', (c) => runner.onDataChange(c.key), true);
  return () => {
    clearInterval(timer);
    unwatch();
  };
}
