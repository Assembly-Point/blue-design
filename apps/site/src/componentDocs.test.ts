import { describe, expect, it } from 'vitest';
import { COMPONENT_DOCS } from './componentDocs';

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
