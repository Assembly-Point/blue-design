import { describe, expect, it } from 'vitest';
import { relativeTime, toStatus } from './footerStatus';

describe('toStatus', () => {
  it('is offline whenever the browser is offline', () => {
    expect(toStatus({ ok: true }, false, 1).level).toBe('offline');
  });
  it('is checking before the first answer and down after a failed one', () => {
    expect(toStatus(null, true, null).level).toBe('checking');
    expect(toStatus(null, true, 5).level).toBe('down');
  });
  it('is degraded when a part fails, with the parts listed', () => {
    const s = toStatus({ ok: false, db: true, kv: false, time: 3 }, true, 5);
    expect(s.level).toBe('degraded');
    expect(s.parts).toEqual({ db: true, kv: false });
  });
  it('is ok when every part is up', () => {
    expect(toStatus({ ok: true, db: true }, true, 5).level).toBe('ok');
  });
});

describe('relativeTime', () => {
  const now = Date.parse('2026-12-17T12:00:00Z');
  it('formats in English and Québec French', () => {
    expect(relativeTime('2026-12-17T09:00:00Z', now, 'en')).toBe('3 hours ago');
    expect(relativeTime('2026-12-15T12:00:00Z', now, 'fr')).toBe('avant-hier');
  });
  it('says just now under a minute and nothing for bad dates', () => {
    expect(relativeTime(now - 5_000, now, 'en')).toBe('just now');
    expect(relativeTime('nope', now, 'en')).toBe('');
  });
});
