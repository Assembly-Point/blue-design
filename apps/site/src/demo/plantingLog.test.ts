import { describe, expect, it } from 'vitest';
import { FIELDS } from '../farm/domain';
import { BRANCHES, branchName, COMMITS, forBranch, mapStats, PULLS, rowMap } from './plantingLog';

describe('planting log', () => {
  it('has one branch per field, named after the field without accents', () => {
    expect(BRANCHES).toHaveLength(FIELDS.length);
    const butte = FIELDS.find((f) => f.id === 'f2');
    if (!butte) throw new Error('missing field');
    expect(branchName(butte)).toBe('field/butte-a-gilles');
    expect(new Set(BRANCHES.map((b) => b.name)).size).toBe(FIELDS.length);
  });

  it('draws planted, removed and kept bushes as a row map and counts the rows', () => {
    const grid = rowMap({ added: [0, 1], removed: [3] }, 4, 5);
    expect(grid[0]?.every((c) => c === 'added')).toBe(true);
    expect(grid[3]?.every((c) => c === 'removed')).toBe(true);
    expect(grid[2]?.every((c) => c === 'kept')).toBe(true);
    expect(mapStats(grid)).toEqual({ added: 2, removed: 1, kept: 1 });
  });

  it('keeps the headline pull request: 400 Duke in Butte à Gilles, still open', () => {
    const pr = PULLS.find((p) => p.number === 31);
    expect(pr?.title.en).toBe('Plant 400 Duke in Butte à Gilles');
    expect(pr?.state).toBe('open');
  });

  it('shows only the commits of the picked branch', () => {
    expect(forBranch(COMMITS, null)).toHaveLength(COMMITS.length);
    expect(forBranch(COMMITS, 'field/butte-a-gilles').map((c) => c.sha)).toEqual(['a3f9c21']);
    expect(forBranch(PULLS, 'field/pointe-nord').map((p) => p.number)).toEqual([28]);
    expect(forBranch(COMMITS, 'field/missing')).toEqual([]);
  });
});
