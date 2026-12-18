import { RuleSchema, readRules, writeRules } from '@blue-design/automations';
import { memoryAdapter } from '@blue-design/core/storage';
import { describe, expect, it } from 'vitest';
import { farmRules, SENSOR, seedFarmRules } from './automationSeed';

const t = (key: string) => key;

describe('farmRules', () => {
  it('builds four valid rules, three watching a sensor and one on a schedule', () => {
    const rules = farmRules(t);
    expect(rules).toHaveLength(4);
    for (const r of rules) expect(RuleSchema.safeParse(r).success).toBe(true);
    const keys = rules.flatMap((r) => (r.trigger.kind === 'data' ? [r.trigger.key] : []));
    expect(keys).toEqual([SENSOR.moisture.key, SENSOR.frost.key, SENSOR.ripe.key]);
  });
});

describe('seedFarmRules', () => {
  it('installs the rules once, then leaves a deleted rule deleted', () => {
    const store = memoryAdapter();
    expect(seedFarmRules(t, store)).toBe(true);
    expect(readRules(store)).toHaveLength(4);
    writeRules([], store);
    expect(seedFarmRules(t, store)).toBe(false);
    expect(readRules(store)).toHaveLength(0);
  });

  it('keeps rules the visitor already made', () => {
    const store = memoryAdapter();
    const mine = farmRules(t).slice(0, 1);
    writeRules(mine, store);
    expect(seedFarmRules(t, store)).toBe(false);
    expect(readRules(store)).toEqual(mine);
  });
});
