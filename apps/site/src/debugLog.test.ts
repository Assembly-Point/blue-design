import { describe, expect, it, vi } from 'vitest';
import {
  createLogBuffer,
  entriesToText,
  formatArg,
  formatArgs,
  installConsoleBuffer,
} from './debugLog';

const at = new Date('2026-12-17T10:00:00.000Z');

describe('formatArg', () => {
  it('keeps strings, stringifies objects and keeps error stacks', () => {
    expect(formatArg('hi')).toBe('hi');
    expect(formatArg(42)).toBe('42');
    expect(formatArg(undefined)).toBe('undefined');
    expect(formatArg({ a: 1 })).toBe('{"a":1}');
    expect(formatArg(new Error('boom'))).toContain('boom');
  });

  it('does not throw on circular objects', () => {
    const loop: Record<string, unknown> = {};
    loop.self = loop;
    expect(formatArg(loop)).toBe('[object Object]');
  });

  it('joins call arguments with spaces', () => {
    expect(formatArgs(['load', 3, { ok: true }])).toBe('load 3 {"ok":true}');
  });
});

describe('createLogBuffer', () => {
  it('keeps only the newest entries up to the limit', () => {
    const buf = createLogBuffer(2);
    buf.push('log', ['one'], at);
    buf.push('warn', ['two'], at);
    buf.push('error', ['three'], at);
    expect(buf.entries().map((e) => e.text)).toEqual(['two', 'three']);
  });

  it('notifies subscribers on push and clear, and stops after unsubscribe', () => {
    const buf = createLogBuffer();
    const listener = vi.fn();
    const off = buf.subscribe(listener);
    buf.push('info', ['a'], at);
    buf.clear();
    expect(listener).toHaveBeenCalledTimes(2);
    off();
    buf.push('info', ['b'], at);
    expect(listener).toHaveBeenCalledTimes(2);
    expect(buf.entries()).toHaveLength(1);
  });

  it('formats the copied text one line per entry, oldest first', () => {
    const buf = createLogBuffer();
    buf.push('error', ['failed', 'x'], at);
    buf.push('log', ['ok'], at);
    expect(entriesToText(buf.entries())).toBe(
      '2026-12-17T10:00:00.000Z [error] failed x\n2026-12-17T10:00:00.000Z [log] ok',
    );
  });
});

describe('installConsoleBuffer', () => {
  it('records each console call and still calls the original', () => {
    const calls: unknown[][] = [];
    const fake = {
      log: (...args: unknown[]) => calls.push(['log', ...args]),
      warn: (...args: unknown[]) => calls.push(['warn', ...args]),
    };
    const buf = createLogBuffer();
    const restore = installConsoleBuffer(fake, buf);

    fake.log('hello', 1);
    fake.warn('careful');

    expect(calls).toEqual([
      ['log', 'hello', 1],
      ['warn', 'careful'],
    ]);
    expect(buf.entries().map((e) => [e.level, e.text])).toEqual([
      ['log', 'hello 1'],
      ['warn', 'careful'],
    ]);

    restore();
    fake.log('after restore');
    expect(buf.entries()).toHaveLength(2);
  });
});
