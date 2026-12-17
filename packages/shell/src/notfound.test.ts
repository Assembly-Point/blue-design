import { describe, expect, it } from 'vitest';
import { suggestRoutes } from './NotFound';

const routes = [
  { to: '/roadmap', label: 'Roadmap' },
  { to: '/status', label: 'Status' },
  { to: '/docs', label: 'Docs' },
];

describe('suggestRoutes', () => {
  it('finds the page for a typo', () => {
    expect(suggestRoutes(routes, '/roadmpa')[0]?.to).toBe('/roadmap');
  });
  it('suggests nothing for the root path', () => {
    expect(suggestRoutes(routes, '/')).toEqual([]);
  });
});
