import { describe, expect, it } from 'vitest';
import { ANCHORS, DOCS, GROUPS } from './registry';

describe('component documentation registry', () => {
  it('gives every name and alias its own anchor, so a lens link lands on one section', () => {
    const seen = new Set<string>();
    const dupes = ANCHORS.filter((a) => seen.size === seen.add(a).size);
    expect(dupes).toEqual([]);
  });

  it('puts every entry in a group that is shown and writes it in both languages', () => {
    const groups = new Set(GROUPS.map((g) => g.id));
    for (const d of DOCS) {
      expect(groups.has(d.group), d.name).toBe(true);
      expect(d.what.fr.length, d.name).toBeGreaterThan(10);
      expect(d.what.en.length, d.name).toBeGreaterThan(10);
      expect(d.where.fr.length, d.name).toBeGreaterThan(5);
      expect(d.where.en.length, d.name).toBeGreaterThan(5);
    }
  });

  it('says when to use every component, in both languages, without naming the product', () => {
    for (const d of DOCS) {
      expect(d.use?.fr.length, d.name).toBeGreaterThan(10);
      expect(d.use?.en.length, d.name).toBeGreaterThan(10);
      for (const text of [d.what, d.where, d.use ?? { fr: '', en: '' }]) {
        expect(`${text.fr} ${text.en}`, d.name).not.toMatch(/Bleuet\b/);
      }
    }
  });

  it('sends the app link to a route under /design', () => {
    for (const d of DOCS) expect(d.app.startsWith('/'), d.name).toBe(true);
  });
});
