import { describe, expect, it } from 'vitest';
import { idFor, slug } from './showIds';

describe('idFor', () => {
  it('prefers an explicit data-id', () => {
    expect(idFor({ tag: 'button', dataId: 'nav.save', text: 'Enregistrer' })).toBe('nav.save');
  });

  it('builds tag.slug from the element id, then aria-label, then text', () => {
    expect(idFor({ tag: 'input', id: 'search-box' })).toBe('input.search-box');
    expect(idFor({ tag: 'button', ariaLabel: 'Fermer le menu' })).toBe('button.fermer-le-menu');
    expect(idFor({ tag: 'a', text: 'Réglages du son' })).toBe('a.reglages-du-son');
  });

  it('falls back to the tag alone when there is no name', () => {
    expect(idFor({ tag: 'button', text: '  ' })).toBe('button');
  });
});

describe('slug', () => {
  it('drops accents and caps the length', () => {
    expect(slug('Équipe é')).toBe('equipe-e');
    expect(slug('a'.repeat(60))).toHaveLength(40);
  });
});
