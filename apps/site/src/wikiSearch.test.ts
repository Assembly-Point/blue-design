import { describe, expect, it } from 'vitest';
import type { DocTopic } from './docTopics';
import { searchTopics } from './wikiSearch';

const topics: DocTopic[] = [
  {
    slug: 'a',
    group: 'wiki',
    title: { fr: 'Thème', en: 'Theme' },
    subtitle: { fr: 'L’aube et le crépuscule', en: 'Dawn and dusk' },
    summary: { fr: 'Couleurs et skins.', en: 'Colours and skins.' },
    body: { fr: ['Le mode sombre.'], en: ['Dark mode.'] },
  },
  {
    slug: 'b',
    group: 'wiki',
    title: { fr: 'Export', en: 'Export' },
    subtitle: { fr: 'La caisse part', en: 'The crate ships' },
    summary: { fr: 'Sauvegarder un fichier.', en: 'Save a file.' },
    body: { fr: ['PNG et SVG.'], en: ['PNG and SVG.'] },
  },
];

describe('searchTopics', () => {
  it('returns every topic for a blank query', () => {
    expect(searchTopics(topics, '   ', 'en')).toHaveLength(2);
  });

  it('matches ignoring case and accents', () => {
    expect(searchTopics(topics, 'THEME', 'fr').map((t) => t.slug)).toEqual(['a']);
    expect(searchTopics(topics, 'theme', 'fr').map((t) => t.slug)).toEqual(['a']);
  });

  it('matches words in the body, in the chosen language only', () => {
    expect(searchTopics(topics, 'sombre', 'fr').map((t) => t.slug)).toEqual(['a']);
    expect(searchTopics(topics, 'sombre', 'en')).toEqual([]);
  });

  it('finds a topic by the farm line under its title', () => {
    expect(searchTopics(topics, 'crepuscule', 'fr').map((t) => t.slug)).toEqual(['a']);
    expect(searchTopics(topics, 'crate', 'en').map((t) => t.slug)).toEqual(['b']);
  });

  it('requires every query word to match', () => {
    expect(searchTopics(topics, 'png svg', 'en').map((t) => t.slug)).toEqual(['b']);
    expect(searchTopics(topics, 'png dark', 'en')).toEqual([]);
  });
});
