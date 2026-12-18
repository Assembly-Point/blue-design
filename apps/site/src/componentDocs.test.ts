import { describe, expect, it } from 'vitest';
import { COMPONENT_DOCS } from './componentDocs';
import { DEMO_PAGES } from './demoPages';
import { navTree } from './nav';

const t = (key: never) => key;

describe('component documentation popups', () => {
  it('has the same number of paragraphs in French and English for every package', () => {
    for (const doc of COMPONENT_DOCS) {
      expect(doc.body.fr.length).toBeGreaterThan(0);
      expect(doc.body.en.length).toBe(doc.body.fr.length);
    }
  });

  it('gives every package a summary and an import line in both languages', () => {
    for (const doc of COMPONENT_DOCS) {
      expect(doc.summary.fr.length).toBeGreaterThan(0);
      expect(doc.summary.en.length).toBeGreaterThan(0);
      expect(doc.usage).toContain(doc.pkg);
    }
  });
});

describe('side panel sections', () => {
  it('splits the panel into components, screens, docs and project', () => {
    const ids = navTree(t, 'en').map((n) => n.id);
    expect(ids).toEqual(['components', 'screens', 'docs', 'project']);
  });

  it('lists every demo page with a screen, and keeps the front page out of it', () => {
    const screens = navTree(t, 'en').find((n) => n.id === 'screens');
    const demoHrefs = screens?.children?.filter((c) => c.id.startsWith('demo:')) ?? [];
    expect(demoHrefs.length).toBe(DEMO_PAGES.filter((p) => p.slug).length);
    expect(demoHrefs.some((c) => c.href === '/demo')).toBe(false);
  });

  it('keeps the wiki topics under docs, away from the demos', () => {
    const docs = navTree(t, 'en').find((n) => n.id === 'docs');
    const wiki = docs?.children?.find((c) => c.href === '/wiki');
    expect(wiki?.children?.length).toBeGreaterThan(0);
    const screens = navTree(t, 'en').find((n) => n.id === 'screens');
    expect(screens?.children?.some((c) => c.href === '/wiki')).toBe(false);
  });
});
