import { I18nProvider } from '@blue-design/i18n/core';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MoveList, pairMoves } from './MoveList';

const render = (props: Parameters<typeof MoveList>[0]) =>
  renderToString(
    createElement(
      I18nProvider,
      { initialLocale: 'fr', persist: false },
      createElement(MoveList, props),
    ),
  );

const none = { white: [], black: [] };

describe('pairMoves', () => {
  it('groups three moves into the pairs 1 and 2, the second with a single move', () => {
    const pairs = pairMoves(['e4', 'e5', 'Bb5']);
    expect(pairs.map((pair) => pair.number)).toEqual([1, 2]);
    expect(pairs[1]).toEqual({ number: 2, white: 'Bb5', black: undefined });
  });
});

describe('MoveList', () => {
  it('renders the last move of three', () => {
    const html = render({ moves: ['e4', 'e5', 'Bb5'], tookBy: none });
    expect(html.match(/<li/g)).toHaveLength(2);
    expect(html).toContain('Bb5');
  });

  it('shows the empty copy when no move and no capture exists', () => {
    const html = render({ moves: [], tookBy: none });
    expect(html).toContain('Rien pour l’instant');
    expect(html).not.toContain('<li');
  });

  it('shows the status line the app passes in', () => {
    expect(render({ moves: [], tookBy: none, status: 'Aux blancs de jouer.' })).toContain(
      'Aux blancs de jouer.',
    );
  });
});
