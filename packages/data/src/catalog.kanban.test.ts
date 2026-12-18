import { translate } from '@blue-design/i18n/core';
import { describe, expect, it } from 'vitest';
import { dataMessages } from './catalog';

const moveLabel = (locale: 'fr' | 'en', title: string, column: string) =>
  translate(dataMessages, locale, 'Data.Kanban.Move.Button.Label', { title, column });

describe('kanban move button label', () => {
  it('names the card and the target column in French', () => {
    expect(moveLabel('fr', 'Récolte', 'À faire')).toBe(
      'Déplacer «\u00a0Récolte\u00a0» vers À faire',
    );
  });

  it('names the card and the target column in English', () => {
    expect(moveLabel('en', 'Harvest', 'Doing')).toBe('Move Harvest to Doing');
  });

  it('falls back to a named neighbour when there is no column next to it', () => {
    expect(translate(dataMessages, 'en', 'Data.Kanban.Move.Previous')).toBe('the previous column');
    expect(translate(dataMessages, 'fr', 'Data.Kanban.Move.Next')).toBe('la colonne suivante');
  });
});
