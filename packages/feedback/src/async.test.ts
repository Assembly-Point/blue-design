import { describe, expect, it } from 'vitest';
import { createAsyncRunner } from './async';

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((res, rej) => {
    const t = setTimeout(res, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(t);
      rej(Object.assign(new Error('aborted'), { name: 'AbortError' }));
    });
  });

describe('async runner', () => {
  it('goes idle, pending, success', async () => {
    const r = createAsyncRunner(async (_s, n: number) => n * 2);
    expect(r.getState().status).toBe('idle');
    const p = r.run(4);
    expect(r.getState().status).toBe('pending');
    expect(await p).toBe(8);
    expect(r.getState()).toMatchObject({ status: 'success', data: 8, attempts: 1 });
  });

  it('records errors and retries with the same arguments', async () => {
    let calls = 0;
    const r = createAsyncRunner(async (_s, tag: string) => {
      if (++calls === 1) throw new Error('boom');
      return tag;
    });
    await r.run('x');
    expect(r.getState()).toMatchObject({ status: 'error', attempts: 1 });
    expect(r.getState().error?.message).toBe('boom');
    expect(await r.retry()).toBe('x');
    expect(r.getState()).toMatchObject({ status: 'success', attempts: 2 });
  });

  it('cancel aborts the signal and lands on cancelled, not error', async () => {
    let seen: AbortSignal | undefined;
    const r = createAsyncRunner(async (s) => {
      seen = s;
      await sleep(1000, s);
    });
    const p = r.run();
    r.cancel();
    await p;
    expect(seen?.aborted).toBe(true);
    expect(r.getState().status).toBe('cancelled');
  });

  it('a newer run supersedes an older one', async () => {
    const r = createAsyncRunner(async (s, ms: number) => {
      await sleep(ms, s);
      return ms;
    });
    const a = r.run(30);
    const b = r.run(1);
    expect(await b).toBe(1);
    expect(await a).toBeUndefined();
    expect(r.getState()).toMatchObject({ status: 'success', data: 1 });
  });
});
