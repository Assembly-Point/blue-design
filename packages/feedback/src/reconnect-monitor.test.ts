import { describe, expect, it } from 'vitest';
import {
  CHECK_INTERVAL_MS,
  createReconnectMonitor,
  GRACE_MS,
  OPEN_AFTER_FAILURES,
} from './reconnect-monitor';

/** A fake clock: setTimer queues callbacks, advance() runs the ones that are due. */
function fakeClock() {
  let now = 0;
  let seq = 0;
  const timers = new Map<number, { at: number; fn: () => void }>();
  return {
    now: () => now,
    setTimer(fn: () => void, ms: number) {
      const id = ++seq;
      timers.set(id, { at: now + ms, fn });
      return id;
    },
    clearTimer(id: unknown) {
      timers.delete(id as number);
    },
    async advance(ms: number) {
      await flush();
      const end = now + ms;
      for (;;) {
        const due = [...timers.entries()]
          .filter(([, t]) => t.at <= end)
          .sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        now = due[1].at;
        timers.delete(due[0]);
        due[1].fn();
        await flush();
      }
      now = end;
      await flush();
    },
  };
}

const flush = () => new Promise((r) => setTimeout(r, 0));

/** A server that answers with the scripted results, in order; the last one repeats. */
function scriptedProbe(results: boolean[]) {
  let calls = 0;
  const probe = async () => {
    const ok = results[Math.min(calls, results.length - 1)] ?? false;
    calls++;
    return ok;
  };
  return { probe, calls: () => calls };
}

describe('reconnect monitor gating', () => {
  it('stays silent before the API has answered once, even after many failures', async () => {
    const clock = fakeClock();
    const probe = scriptedProbe([false]);
    const m = createReconnectMonitor({ ...clock, probe: probe.probe });
    m.start();
    await clock.advance(GRACE_MS + 4 * CHECK_INTERVAL_MS);
    expect(probe.calls()).toBeGreaterThan(OPEN_AFTER_FAILURES);
    expect(m.getState().open).toBe(false);
  });

  it('opens after the configured number of failed tries once the API has answered', async () => {
    const clock = fakeClock();
    const probe = scriptedProbe([true, false]);
    const m = createReconnectMonitor({ ...clock, probe: probe.probe });
    m.start();
    await clock.advance(GRACE_MS);
    expect(m.getState().answered).toBe(true);
    expect(m.getState().open).toBe(false);
    await clock.advance(CHECK_INTERVAL_MS + 10_000);
    expect(m.getState().failures).toBeGreaterThanOrEqual(OPEN_AFTER_FAILURES);
    expect(m.getState().open).toBe(true);
  });

  it('never opens during the first grace period', async () => {
    const clock = fakeClock();
    const probe = scriptedProbe([true, false, false, false]);
    const m = createReconnectMonitor({ ...clock, probe: probe.probe });
    m.start();
    await clock.advance(GRACE_MS - 1);
    expect(m.getState().open).toBe(false);
  });

  it('closes on the first successful answer and calls onRecovered once', async () => {
    const clock = fakeClock();
    let recovered = 0;
    const probe = scriptedProbe([true, false, false, false, true]);
    const m = createReconnectMonitor({
      ...clock,
      probe: probe.probe,
      onRecovered: () => recovered++,
    });
    m.start();
    await clock.advance(GRACE_MS + 60_000);
    expect(m.getState().open).toBe(true);
    m.retryNow();
    await flush();
    expect(m.getState().open).toBe(false);
    expect(recovered).toBe(1);
    expect(m.getState().nextRetryMs).toBe(0);
  });

  it('retry now probes immediately, without waiting for the backoff', async () => {
    const clock = fakeClock();
    const probe = scriptedProbe([true, false]);
    const m = createReconnectMonitor({ ...clock, probe: probe.probe });
    m.start();
    await clock.advance(GRACE_MS);
    const before = probe.calls();
    m.retryNow();
    await flush();
    expect(probe.calls()).toBe(before + 1);
  });

  it('opens at once when the browser goes offline after the API has answered', async () => {
    const clock = fakeClock();
    const probe = scriptedProbe([true]);
    const m = createReconnectMonitor({ ...clock, probe: probe.probe });
    m.start();
    await clock.advance(GRACE_MS);
    expect(m.getState().open).toBe(false);
    m.markOffline();
    expect(m.getState().open).toBe(true);
  });

  it('stays open while a retry after the browser came back online still fails', async () => {
    const clock = fakeClock();
    const probe = scriptedProbe([true, false]);
    const m = createReconnectMonitor({ ...clock, probe: probe.probe });
    m.start();
    await clock.advance(GRACE_MS);
    m.markOffline();
    expect(m.getState().open).toBe(true);
    m.markOnline();
    await flush();
    expect(m.getState().open).toBe(true);
  });

  it('stays closed after dismiss until the server answers again', async () => {
    const clock = fakeClock();
    const probe = scriptedProbe([true, false]);
    const m = createReconnectMonitor({ ...clock, probe: probe.probe });
    m.start();
    await clock.advance(GRACE_MS + 60_000);
    expect(m.getState().open).toBe(true);
    m.dismiss();
    expect(m.getState().open).toBe(false);
    await clock.advance(CHECK_INTERVAL_MS);
    expect(m.getState().open).toBe(false);
  });
});
