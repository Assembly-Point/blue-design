import { describe, expect, it } from 'vitest';
import { siteTrail } from './crumbs';
import { navTree } from './nav';

const tree = navTree(((k: string) => k) as never, 'en');
const ids = (path: string) => siteTrail(tree, path).map((c) => c.id);

describe('siteTrail', () => {
  it('stops at the parent of a page, since the page shows its own title', () => {
    expect(ids('/elements')).toEqual(['design', 'components']);
    expect(ids('/roadmap')).toEqual(['design', 'project']);
  });
  it('ignores the /design base and a trailing slash', () => {
    expect(ids('/design/elements/')).toEqual(['design', 'components']);
  });
  it('shows nothing for the dashboard and for a group page', () => {
    expect(ids('/')).toEqual([]);
    expect(ids('/section/design')).toEqual([]);
    expect(ids('/section/farm')).toEqual([]);
  });
  it('ends a farm page at its section, under the Bleuet group', () => {
    expect(ids('/app/recipes')).toEqual(['farm', 'harvest']);
    expect(ids('/section/grow')).toEqual(['farm']);
  });
  it('lists the folders above a wiki topic through its parent page', () => {
    expect(ids('/wiki/themes')).toEqual(['design', 'docs', '/wiki']);
  });
  it('includes the nearest parent for a page the tree does not list', () => {
    expect(ids('/blog/some-post')).toEqual(['design', 'docs', '/blog']);
    expect(ids('/settings/experimental')).toEqual(['design', 'settings']);
    expect(ids('/onboarding/theme')).toEqual([]);
  });
});
