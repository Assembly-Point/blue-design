import { diffVersions, filterEntries, newestFirst } from '@blue-design/systems/history';
import { describe, expect, it } from 'vitest';
import {
  EQUIPMENT,
  farmHistorySeed,
  GROUPS,
  INCIDENTS,
  incidentMinutes,
  incidentsNewestFirst,
  summarize,
} from './opsData';

describe('equipment summary', () => {
  it('adds up to the whole list and rates the share not fully working', () => {
    const s = summarize();
    expect(s.ok + s.warn + s.down).toBe(s.total);
    expect(s.total).toBe(EQUIPMENT.length);
    expect(s.alertPct).toBe(Math.round(((s.warn + s.down) / s.total) * 100));
  });

  it('is zero alert for an empty list and 100 when nothing works', () => {
    expect(summarize([]).alertPct).toBe(0);
    const down = EQUIPMENT.map((e) => ({ ...e, state: 'down' as const }));
    expect(summarize(down).alertPct).toBe(100);
  });

  it('puts every item in a known group', () => {
    for (const e of EQUIPMENT) expect(GROUPS).toContain(e.group);
  });
});

describe('incidents', () => {
  it('lists the newest first without reordering the source', () => {
    const before = INCIDENTS.map((i) => i.id);
    const starts = incidentsNewestFirst().map((i) => i.start);
    expect(starts).toEqual([...starts].sort((a, b) => b - a));
    expect(INCIDENTS.map((i) => i.id)).toEqual(before);
  });

  it('ends after it starts and lasts at least a minute', () => {
    for (const i of INCIDENTS) {
      expect(i.end).toBeGreaterThan(i.start);
      expect(incidentMinutes(i)).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('farm history seed', () => {
  it('has unique ids and works with the history filters', () => {
    const seed = farmHistorySeed();
    expect(new Set(seed.map((e) => e.id)).size).toBe(seed.length);
    expect(filterEntries(seed, { who: 'Noor' }).every((e) => e.who === 'Noor')).toBe(true);
    const newest = newestFirst(seed)[0];
    expect(newest && Math.max(...seed.map((e) => e.at))).toBe(newest?.at);
  });

  it('compares two versions of the frost alarm and finds the threshold that changed', () => {
    const [a, b] = farmHistorySeed().filter((e) => e.subject === 'frost-alarm');
    const changed = diffVersions(a?.after, b?.after).filter((d) => d.changed);
    expect(changed.map((d) => d.field)).toEqual(['thresholdC']);
  });
});
