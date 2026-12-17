import { describe, expect, it } from 'vitest';
import { filterRoadmapItems, readRoadmapFilter } from './RoadmapFilter';

const items = [
  { s: 'doing', t: 'Éclair mode', src: 'Folding' },
  { s: 'next', t: 'Roadmap votes', src: 'Site' },
  { s: 'done', t: 'Dark theme' },
];

describe('filterRoadmapItems', () => {
  it('matches text without accents or case', () => {
    expect(filterRoadmapItems(items, { q: 'eclair', s: 'all' }).map((i) => i.t)).toEqual([
      'Éclair mode',
    ]);
  });

  it('requires every query word to match', () => {
    expect(filterRoadmapItems(items, { q: 'roadmap site', s: 'all' })).toHaveLength(1);
    expect(filterRoadmapItems(items, { q: 'roadmap dark', s: 'all' })).toHaveLength(0);
  });

  it('filters by status', () => {
    expect(filterRoadmapItems(items, { q: '', s: 'done' }).map((i) => i.t)).toEqual(['Dark theme']);
  });
});

describe('readRoadmapFilter', () => {
  it('reads q and s from the URL and ignores unknown statuses', () => {
    expect(readRoadmapFilter('?q=vote&s=next')).toEqual({ q: 'vote', s: 'next' });
    expect(readRoadmapFilter('?s=bogus')).toEqual({ q: '', s: 'all' });
  });
});
