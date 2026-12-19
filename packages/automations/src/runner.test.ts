import { describe, expect, it } from 'vitest';
import { LOG_LIMIT, type LogEntry, type Rule } from './model';
import { createRunner, type RunnerPorts } from './runner';

function setup(
  rules: Rule[],
  opts: { commandOk?: boolean; lastRuns?: RunnerPorts['lastRuns'] } = {},
) {
  let now = Date.parse('2026-12-17T08:00:00');
  const log: LogEntry[] = [];
  const notified: string[] = [];
  const ran: string[] = [];
  const ports: RunnerPorts = {
    rules: () => rules,
    lastRuns: opts.lastRuns,
    appendLog: (e, keep) => {
      log.unshift(e);
      log.length = Math.min(log.length, keep);
    },
    commands: {
      run: (id) => {
        ran.push(id);
        return opts.commandOk ?? true;
      },
    },
    notify: (i) => notified.push(i.title),
    now: () => now,
  };
  return { runner: createRunner(ports), log, notified, ran, advance: (ms: number) => (now += ms) };
}

const interval: Rule = {
  id: 'a',
  name: 'Every 5',
  enabled: true,
  trigger: { kind: 'schedule', mode: 'interval', minutes: 5 },
  action: { kind: 'notify', level: 'info', title: 'Hello' },
};

describe('schedule triggers', () => {
  it('starts the interval clock on first tick, then fires after N minutes', () => {
    const t = setup([interval]);
    expect(t.runner.tick()).toHaveLength(0);
    t.advance(4 * 60_000);
    expect(t.runner.tick()).toHaveLength(0);
    t.advance(60_000);
    const fired = t.runner.tick();
    expect(fired).toHaveLength(1);
    expect(t.notified).toEqual(['Hello']);
  });

  it('a daily rule that already ran today stays quiet after a page reload, and runs the next day', () => {
    const daily: Rule = {
      ...interval,
      trigger: { kind: 'schedule', mode: 'daily', time: '07:00' },
    };
    let runs: Record<string, number> = {};
    const lastRuns = { read: () => runs, write: (next: Record<string, number>) => (runs = next) };
    const first = setup([daily], { lastRuns });
    expect(first.runner.tick()).toHaveLength(1);
    const reloaded = setup([daily], { lastRuns });
    expect(reloaded.runner.tick()).toHaveLength(0);
    reloaded.advance(24 * 60 * 60_000);
    expect(reloaded.runner.tick()).toHaveLength(1);
  });

  it('a daily rule fires once per day, at or after its time', () => {
    const daily: Rule = {
      ...interval,
      trigger: { kind: 'schedule', mode: 'daily', time: '09:00' },
    };
    const t = setup([daily]);
    expect(t.runner.tick()).toHaveLength(0);
    t.advance(60 * 60_000);
    expect(t.runner.tick()).toHaveLength(1);
    t.advance(60 * 60_000);
    expect(t.runner.tick()).toHaveLength(0);
  });

  it('skips disabled rules', () => {
    const t = setup([{ ...interval, enabled: false }]);
    t.runner.tick();
    t.advance(10 * 60_000);
    expect(t.runner.tick()).toHaveLength(0);
  });
});

describe('data triggers', () => {
  const data: Rule = {
    id: 'd',
    name: 'Watch folding',
    enabled: true,
    trigger: { kind: 'data', key: 'folding.', prefix: true },
    action: { kind: 'command', commandId: 'file.save' },
  };

  it('fires for a matching key prefix and runs the command by id', () => {
    const t = setup([data]);
    const e = t.runner.onDataChange('folding.projects');
    expect(e[0]).toMatchObject({ ok: true, trigger: 'data', message: 'command:file.save' });
    expect(t.ran).toEqual(['file.save']);
  });

  it('ignores other keys and Blue Design automation keys', () => {
    const t = setup([data]);
    expect(t.runner.onDataChange('other.key')).toHaveLength(0);
    expect(t.runner.onDataChange('apds.automations.log')).toHaveLength(0);
  });

  it('records an error when the command is unavailable', () => {
    const t = setup([data], { commandOk: false });
    const e = t.runner.onDataChange('folding.x');
    expect(e[0]).toMatchObject({ ok: false, message: 'unavailable:file.save' });
  });
});

describe('test run and log', () => {
  it('runs a disabled rule once and logs it as a test', () => {
    const t = setup([{ ...interval, enabled: false }]);
    const e = t.runner.testRun('a');
    expect(e).toMatchObject({ ok: true, trigger: 'test', ruleName: 'Every 5' });
    expect(t.notified).toEqual(['Hello']);
    expect(t.runner.testRun('missing')).toBeUndefined();
  });

  it('keeps the log bounded to the limit', () => {
    const t = setup([interval]);
    for (let i = 0; i < LOG_LIMIT + 5; i++) t.runner.testRun('a');
    expect(t.log).toHaveLength(LOG_LIMIT);
  });
});
