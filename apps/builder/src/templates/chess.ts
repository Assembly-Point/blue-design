/**
 * templates/chess.ts: a starter page laid out like an online chess lobby with a playing board.
 *
 * Where it lives: apps/builder/src/templates, offered by index.ts.
 * Problem: a designer who wants a chess page would otherwise place 64 squares and a side panel by
 * hand, one at a time.
 * What it does: returns a Project of existing elements only (box, stack, grid, text, button,
 * icon). The board is an 8 by 8 grid of boxes with the starting pieces as Unicode glyphs, so every
 * cell is editable and exports to plain HTML with no new component.
 * Gotcha: there is no game logic. Pieces can be moved in the builder, but the page does not check
 * rules, so drag-to-move in play is a follow-up. The text is translated when the page is built, so
 * the picker passes its translator.
 */
import type { MsgKey } from '../catalog';
import { type BNode, emptyProject, makeNode, type Project } from '../model';
import { legalTargets, START_BOARD, sq } from './chess-rules';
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

/** Starting position, rank 8 (black back rank) first. Letters: white upper case, black lower case. */
const START = [
  'rnbqkbnr',
  'pppppppp',
  '........',
  '........',
  '........',
  '........',
  'PPPPPPPP',
  'RNBQKBNR',
];

/** Unicode chess glyphs, so the pieces need no image or new component. */
const GLYPH: Record<string, string> = {
  K: '♔',
  Q: '♕',
  R: '♖',
  B: '♗',
  N: '♘',
  P: '♙',
  k: '♚',
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟',
};

/** The example selection: the e2 pawn and the squares the rules allow it to reach. */
const SELECTED = sq('e2');
const LIT = new Set([SELECTED, ...legalTargets(START_BOARD, SELECTED)]);
const cellOf = (i: number) => `${Math.floor(i / 8)}-${i % 8}`;
const LIT_CELLS = new Set([...LIT].map(cellOf));

/**
 * An 8 by 8 board of boxes. Each cell is a box with a fixed width; dark cells use the panel colour,
 * light cells the page colour, and cells in LIT use the accent. A piece is a glyph in a text child.
 * Moving a piece is a layout edit in the builder, not a game move: the page does not check rules.
 */
function board(): BNode {
  const cells: BNode[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const dark = (row + col) % 2 === 1;
      const piece = START[row]?.[col] ?? '.';
      const glyph = GLYPH[piece];
      const cell = box(
        {
          as: 'div',
          padding: 0,
          radius: 0,
          background: LIT_CELLS.has(`${row}-${col}`) ? 'acc' : dark ? 'panel' : 'none',
          border: false,
          width: `${CELL}px`,
        },
        glyph ? [makeNode('text', { text: glyph, as: 'span', size: 'xxl', align: 'center' })] : [],
      );
      cells.push(cell);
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
