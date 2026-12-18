import { describe, expect, it } from 'vitest';
import { siteTrail } from './crumbs';
import { navTree } from './nav';

const tree = navTree(((k: string) => k) as never, 'en');
const ids = (path: string) => siteTrail(tree, path).map((c) => c.id);

describe('siteTrail', () => {
  it('stops at the parent of a page, since the page shows its own title', () => {
    expect(ids('/elements')).toEqual(['design', 'layers']);
    expect(ids('/roadmap')).toEqual(['project']);
  });
  it('ignores the /design base and a trailing slash', () => {
    expect(ids('/design/elements/')).toEqual(['design', 'layers']);
  });
  it('shows nothing for the landing page and for a top level folder', () => {
    expect(ids('/')).toEqual([]);
    expect(ids('/section/design')).toEqual([]);
  });
  it('lists the folders above a wiki topic', () => {
    const topic = tree.flatMap((n) => n.children ?? []).find((n) => n.id === '/wiki')
      ?.children?.[0];
    expect(ids(topic?.href ?? '')).toEqual(['help', '/wiki']);
  });
  it('includes the nearest parent for a page the tree does not list', () => {
    expect(ids('/blog/some-post')).toEqual(['help', '/blog']);
    expect(ids('/settings/experimental')).toEqual(['help', 'settings']);
    expect(ids('/onboarding/theme')).toEqual([]);
  });
  it('ends a demo page at the demo folder', () => {
    expect(ids('/demo/pager')).toEqual(['demo']);
  });
});
