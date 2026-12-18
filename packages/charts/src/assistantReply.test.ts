import { translate } from '@blue-design/i18n/core';
import { describe, expect, it } from 'vitest';
import { answerPrompt } from './assistantReply';
import { chartsMessages } from './catalog';

const text = (locale: 'fr' | 'en', prompt: string) =>
  translate(chartsMessages, locale, answerPrompt(prompt).key);

describe('answerPrompt', () => {
  it.each([
    ['problèmes', 'problems'],
    ['Montre les problemes', 'problems'],
    ['show the problems', 'problems'],
    ['ranger le graphe', 'tidy'],
    ['tidy up', 'tidy'],
    ['lancer', 'run'],
    ['run the graph', 'run'],
    ['annuler', 'undo'],
    ['undo that', 'undo'],
    ['voir l’historique', 'history'],
    ['show history', 'history'],
  ] as const)('maps "%s" to the %s action', (prompt, action) => {
    expect(answerPrompt(prompt).action).toBe(action);
  });

  it('answers an unknown prompt with the help text and no action', () => {
    const reply = answerPrompt('bonjour, comment ça va ?');
    expect(reply.action).toBeNull();
    expect(reply.key).toBe('Charts.NodeEditor.Assistant.Reply.Help');
  });

  it('gives a French and an English reply for every action', () => {
    expect(text('fr', 'problèmes')).toBe('Je sélectionne le premier problème du graphe.');
    expect(text('en', 'problems')).toBe('Selecting the first graph problem.');
    expect(text('fr', 'ranger')).toBe('Je range le graphe.');
    expect(text('en', 'tidy')).toBe('Tidying the graph.');
    expect(text('fr', 'lancer')).toBe('Je lance le graphe.');
    expect(text('en', 'run')).toBe('Running the graph.');
    expect(text('fr', 'annuler')).toBe('J’annule la dernière modification.');
    expect(text('en', 'undo')).toBe('Undoing the last change.');
    expect(text('fr', 'historique')).toBe('J’affiche l’historique des modifications.');
    expect(text('en', 'history')).toBe('Showing the change history.');
  });

  it('lists the supported actions in the help reply, in both languages', () => {
    expect(text('fr', 'xyz')).toContain('problèmes');
    expect(text('en', 'xyz')).toContain('problems');
  });
});
