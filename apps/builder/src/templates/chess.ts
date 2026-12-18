/**
 * templates/chess.ts: a starter page laid out like an online chess lobby with a playing board.
 *
 * Where it lives: apps/builder/src/templates, offered by index.ts.
 * Problem: a designer who wants a chess page would otherwise place 64 squares and a side panel by
 * hand, one at a time.
 * What it does: returns a Project of existing elements only (box, stack, grid, square, text,
 * button, icon). The board is an 8 by 8 grid of square elements, alternating tones, so every cell
 * is editable and exports to plain HTML with no new component.
 * Gotcha: the board is drawn with squares, not pieces, so it shows the layout and no game. The
 * text is translated when the page is built, so the picker passes its translator.
 */
import type { MsgKey } from '../catalog';
import { type BNode, emptyProject, makeNode, type Project } from '../model';
import type { Translate } from './index';

const stack = (props: Record<string, unknown>, children: BNode[]): BNode => ({
  ...makeNode('stack', props),
  children,
});

const box = (props: Record<string, unknown>, children: BNode[]): BNode => ({
  ...makeNode('box', props),
  children,
});

const text = (t: Translate, key: MsgKey, props: Record<string, unknown> = {}): BNode =>
  makeNode('text', { text: t(key), ...props });

const CELL = 48;

/** An 8 by 8 board, cells alternate between the two tones, starting with a light cell top left. */
function board(): BNode {
  const cells: BNode[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const light = (row + col) % 2 === 0;
      cells.push(makeNode('square', { size: CELL, tone: light ? 'fg' : 'mute' }));
    }
  }
  return {
    ...makeNode('grid', { columns: 8, gap: 0, padding: 0 }),
    children: cells,
  };
}

export function chessTemplate(t: Translate): Project {
  const header = box({ as: 'header', padding: 16, radius: 0, background: 'panel', border: false }, [
    stack({ direction: 'row', align: 'center', justify: 'space-between', gap: 12, wrap: true }, [
      stack({ direction: 'row', align: 'center', gap: 10 }, [
        makeNode('icon', { name: 'star', size: 24, tone: 'acc', label: '' }),
        text(t, 'Builder.Templates.Chess.Header', { as: 'h2', size: 'lg', weight: '600' }),
      ]),
      stack({ direction: 'row', align: 'center', gap: 4, wrap: true }, [
        makeNode('button', {
          label: t('Builder.Templates.Chess.Tab.Play'),
          variant: 'ghost',
          icon: 'none',
          href: '',
        }),
        makeNode('button', {
          label: t('Builder.Templates.Chess.Tab.Puzzles'),
          variant: 'ghost',
          icon: 'none',
          href: '',
        }),
        makeNode('button', {
          label: t('Builder.Templates.Chess.Tab.Learn'),
          variant: 'ghost',
          icon: 'none',
          href: '',
        }),
      ]),
    ]),
  ]);

  const side = box({ as: 'aside', padding: 16, radius: 10, background: 'panel', border: true }, [
    stack({ direction: 'column', gap: 12 }, [
      text(t, 'Builder.Templates.Chess.Turn.Title', { as: 'h3', size: 'md', weight: '600' }),
      text(t, 'Builder.Templates.Chess.Turn.Note', { as: 'p', size: 'sm', tone: 'mute' }),
      makeNode('button', {
        label: t('Builder.Templates.Chess.NewGame.Label'),
        variant: 'primary',
        icon: 'plus',
        href: '',
      }),
      makeNode('button', {
        label: t('Builder.Templates.Chess.Resign.Label'),
        variant: 'secondary',
        icon: 'x',
        href: '',
      }),
    ]),
  ]);

  const body = stack({ direction: 'row', align: 'flex-start', gap: 24, padding: 24, wrap: true }, [
    board(),
    side,
  ]);

  return {
    ...emptyProject(),
    name: t('Builder.Templates.Chess.Name'),
    root: [header, body],
  };
}
