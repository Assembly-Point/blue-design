import { describe, expect, it } from 'vitest';
import {
  addBlockAt,
  elasticScale,
  flowPlan,
  formatClock,
  layoutLanes,
  moveBlock,
  type PlanBlock,
  planMyDay,
  resizeBlock,
  snap,
} from './planner-model';

const blk = (
  id: string,
  start: number,
  end: number,
  kind: 'fixed' | 'flow' = 'fixed',
): PlanBlock => ({
  id,
  title: id,
  start,
  end,
  kind,
});

describe('flowPlan', () => {
  it('lays tasks from the start, best first, rounding up to 5 minutes', () => {
    const r = flowPlan(
      [],
      [
        { id: 'a', title: 'a', estimate: 30 },
        { id: 'b', title: 'b', estimate: 20 },
      ],
      { start: 9 * 60 + 22 },
    );
    expect(r.blocks.map((b) => [b.id, b.start, b.end])).toEqual([
      ['a', 565, 595],
      ['b', 595, 615],
    ]);
  });

  it('skips fixed blocks and lets a short task fill the gap before one', () => {
    const fixed = [{ start: 10 * 60, end: 11 * 60 }];
    const r = flowPlan(
      fixed,
      [
        { id: 'long', title: 'long', estimate: 60 },
        { id: 'short', title: 'short', estimate: 20 },
      ],
      { start: 9 * 60 + 30 },
    );
    expect(r.blocks.map((b) => [b.id, b.start])).toEqual([
      ['short', 570],
      ['long', 660],
    ]);
  });

  it('flags late work and overflows past the limit', () => {
    const r = flowPlan(
      [],
      [
        { id: 'x', title: 'x', estimate: 60 },
        { id: 'y', title: 'y', estimate: 120 },
      ],
      { start: 17 * 60 + 30, limit: 20 * 60 },
    );
    expect(r.blocks[0]?.late).toBe(false);
    expect(r.overflow.map((t) => t.id)).toEqual(['y']);
  });
});

describe('layoutLanes', () => {
  it('puts overlapping blocks side by side and leaves adjacent ones alone', () => {
    const out = layoutLanes([blk('a', 60, 120), blk('b', 90, 150), blk('c', 150, 200)]);
    const by = Object.fromEntries(out.map((b) => [b.id, b]));
    expect([by.a?.lane, by.b?.lane, by.a?.lanes]).toEqual([0, 1, 2]);
    expect([by.c?.lane, by.c?.lanes]).toEqual([0, 1]);
  });
});

describe('elasticScale', () => {
  it('is linear without blocks', () => {
    const s = elasticScale([], { from: 360, to: 1140, pxPerHour: 60 });
    expect(s.height).toBe(780);
    expect(s.yOf(420)).toBe(60);
    expect(s.minOf(60)).toBe(60 + 360);
  });

  it('stretches a short block to the minimum height and pushes later minutes down', () => {
    const s = elasticScale([blk('s', 600, 605)], {
      from: 360,
      to: 1140,
      pxPerHour: 60,
      minBlockPx: 24,
    });
    expect(s.yOf(605) - s.yOf(600)).toBeCloseTo(24);
    expect(s.height).toBeGreaterThan(780);
    expect(s.minOf(s.yOf(700))).toBeCloseTo(700);
  });
});

describe('snapping', () => {
  it('moves on the 5 minute grid inside the day', () => {
    expect(snap(547)).toBe(545);
    expect(moveBlock({ start: 600, end: 630 }, 13, { from: 360, to: 1140 })).toEqual({
      start: 615,
      end: 645,
    });
    expect(moveBlock({ start: 600, end: 630 }, 9999, { from: 360, to: 1140 })).toEqual({
      start: 1110,
      end: 1140,
    });
  });

  it('resizes the end but never below 5 minutes', () => {
    expect(resizeBlock({ start: 600, end: 630 }, 612)).toEqual({ start: 600, end: 610 });
    expect(resizeBlock({ start: 600, end: 630 }, 500)).toEqual({ start: 600, end: 605 });
  });

  it('adds a 30 minute block on the 15 minute grid', () => {
    expect(addBlockAt(7 * 60 + 40)).toEqual({ start: 450, end: 480 });
  });
});

describe('planMyDay', () => {
  it('turns flow into fixed and keeps the times', () => {
    const out = planMyDay([blk('a', 60, 90, 'flow'), blk('b', 100, 130, 'fixed')]);
    expect(out.map((b) => [b.kind, b.start, b.end])).toEqual([
      ['fixed', 60, 90],
      ['fixed', 100, 130],
    ]);
  });
});

describe('formatClock', () => {
  it('writes French and English clocks', () => {
    expect(formatClock(560, 'fr')).toBe('9\u00a0h\u00a020');
    expect(formatClock(560, 'en')).toBe('9:20');
    expect(formatClock(540, 'fr')).toBe('9\u00a0h');
  });
});
