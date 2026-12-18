import { parityIssues, translate } from '@blue-design/i18n';
import type { SidePanelNode } from '@blue-design/ui';
import { describe, expect, it } from 'vitest';
import { REDIRECTS, ROUTES } from '../../../scripts/routes.mjs';
import { DEMO_PAGES, legacyHref } from './demoPages';
import { siteMessages } from './i18n';
import { navLeaves, navTree, SECTION_IDS } from './nav';
import { navItemMessages, navText } from './navItems.i18n';
import { farmEntries } from './paletteEntries';

const t = (lang: 'fr' | 'en') => (k: never) => translate(siteMessages, lang, k);
const depth = (n: SidePanelNode): number =>
  1 + Math.max(0, ...(n.children ?? []).map((c) => depth(c)));
const routes = new Set(ROUTES['/design']);
const redirects = new Map(REDIRECTS);

describe('menu labels', () => {
  it('keeps the French and English menu catalogs in step', () => {
    expect(parityIssues(navItemMessages)).toEqual([]);
  });

  it('names every example screen and its search words in both languages', () => {
    for (const lang of ['fr', 'en'] as const) {
      for (const p of DEMO_PAGES) {
        expect(navText(lang, p.key).length).toBeGreaterThan(0);
        expect(farmEntries(lang).find((e) => e.to === p.to)?.keywords.length).toBeGreaterThan(1);
      }
    }
  });
});

describe('navTree', () => {
  for (const lang of ['fr', 'en'] as const) {
    const tree = navTree(t(lang), lang);

    it(`has three calm groups, at most three levels deep (${lang})`, () => {
      expect(tree.map((g) => g.id)).toEqual(['components', 'farm', 'design']);
      expect(tree.every((g) => g.heading)).toBe(true);
      // group, section, page
      expect(Math.max(...tree.map(depth))).toBe(3);
    });

    it(`gives every page one label and one address (${lang})`, () => {
      const leaves = navLeaves(tree);
      expect(leaves.length).toBeGreaterThan(30);
      expect(new Set(leaves.map((l) => l.id)).size).toBe(leaves.length);
      expect(leaves.every((l) => l.label.length > 0 && l.href)).toBe(true);
      // The same label twice in one section is the "Audio > Audio" bug.
      for (const group of tree) {
        for (const s of group.children ?? []) {
          const labels = (s.children ?? []).map((c) => c.label);
          expect(new Set(labels).size).toBe(labels.length);
          expect(labels).not.toContain(s.label);
        }
      }
    });

    it(`names the groups Design system, Screens and Reference (${lang})`, () => {
      expect(tree.map((g) => g.label)).toEqual(
        lang === 'fr'
          ? ['Système de design', 'Écrans', 'Référence']
          : ['Design system', 'Screens', 'Reference'],
      );
    });
  }

  it('points every folder at a section page the router and the build know', () => {
    const folders = flat(navTree(t('en'), 'en'));
    for (const n of folders) {
      expect(SECTION_IDS).toContain(n.id);
      expect(routes.has(`section/${n.id}`)).toBe(true);
    }
  });
});

function flat(nodes: SidePanelNode[]): SidePanelNode[] {
  return nodes.flatMap((n) => (n.children ? [n, ...flat(n.children)] : []));
}

describe('example screen addresses', () => {
  it('lists every new address in routes.mjs', () => {
    for (const p of DEMO_PAGES) expect(routes.has(p.to.replace(/^\//, ''))).toBe(true);
  });

  it('keeps every old /demo address alive through a permanent redirect', () => {
    for (const p of DEMO_PAGES) {
      expect(redirects.get(`/design${legacyHref(p)}`)).toBe(`/design${p.to}`);
    }
  });

  it('never leaves an old address that is also a page', () => {
    for (const [from] of REDIRECTS) expect(routes.has(from.replace(/^\/design\//, ''))).toBe(false);
  });
});
