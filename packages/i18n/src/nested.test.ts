import { describe, expect, it } from 'vitest';
import { defineNested } from './nested';

describe('defineNested', () => {
  it('returns the tree in the requested language', () => {
    const m = defineNested('nested-test-tree-a', {
      fr: { errors: { timeout: 'Délai dépassé' } },
      en: { errors: { timeout: 'Timed out' } },
    });
    expect(m.at('en')).toEqual({ errors: { timeout: 'Timed out' } });
    expect(m.at('fr')).toEqual({ errors: { timeout: 'Délai dépassé' } });
  });

  it('falls back to French for a key missing in English', () => {
    const m = defineNested('nested-test-tree-b', {
      fr: { save: 'Enregistrer', tones: { warm: 'Chaleureux', cool: 'Froid' } },
      en: { save: 'Save', tones: { warm: 'Warm' } },
    });
    expect(m.at('en')).toEqual({
      save: 'Save',
      tones: { warm: 'Warm', cool: 'Froid' },
    });
  });

  it('registers the tree as flat dotted keys in the catalog', () => {
    const m = defineNested('nested-test-tree-c', {
      fr: { a: { b: { c: 'profond' } } },
      en: { a: { b: { c: 'deep' } } },
    });
    expect(m.messages.en['a.b.c']).toBe('deep');
    expect(m.messages.fr['a.b.c']).toBe('profond');
  });

  it('returns the same view object for repeated calls', () => {
    const m = defineNested('nested-test-tree-d', {
      fr: { ok: 'Oui' },
      en: { ok: 'Yes' },
    });
    expect(m.at('en')).toBe(m.at('en'));
  });
});
