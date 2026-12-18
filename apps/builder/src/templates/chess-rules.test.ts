import { describe, expect, it } from 'vitest';
import {
  apply,
  type Board,
  legalMoves,
  legalTargets,
  type Move,
  type Side,
  START_BOARD,
  sq,
  status,
} from './chess-rules';

const empty = (): Board => Array(64).fill('.');
const put = (b: Board, name: string, piece: string): Board => {
  b[sq(name)] = piece;
  return b;
};

/** Plays a move given as squares, failing the test when the move is not legal. */
function play(b: Board, side: Side, from: string, to: string): Board {
  const m: Move | undefined = legalMoves(b, side).find(
    (x) => x.from === sq(from) && x.to === sq(to),
  );
  if (!m) throw new Error(`illegal ${from}${to}`);
  return apply(b, m);
}

describe('chess rules', () => {
  it('starts with 20 legal moves for white', () => {
    expect(legalMoves(START_BOARD, 'w')).toHaveLength(20);
  });

  it('shows only the legal targets of the e2 pawn', () => {
    expect(legalTargets(START_BOARD, sq('e2')).sort((a, b) => a - b)).toEqual([sq('e4'), sq('e3')]);
  });

  it('ends Scholar’s mate as checkmate for black', () => {
    let b = START_BOARD;
    b = play(b, 'w', 'e2', 'e4');
    b = play(b, 'b', 'e7', 'e5');
    b = play(b, 'w', 'f1', 'c4');
    b = play(b, 'b', 'b8', 'c6');
    b = play(b, 'w', 'd1', 'h5');
    b = play(b, 'b', 'g8', 'f6');
    b = play(b, 'w', 'h5', 'f7');
    expect(status(b, 'b')).toBe('checkmate');
  });

  it('does not let the king step onto an attacked square', () => {
    let b = empty();
    b = put(b, 'e1', 'K');
    b = put(b, 'e8', 'r');
    const targets = legalTargets(b, sq('e1')).sort((a, b) => a - b);
    expect(targets).not.toContain(sq('e2'));
    expect(targets.sort((a, b) => a - b)).toEqual(
      [sq('d1'), sq('d2'), sq('f1'), sq('f2')].sort((a, b) => a - b),
    );
  });

  it('promotes a pawn to a queen on the last rank', () => {
    let b = empty();
    b = put(b, 'e1', 'K');
    b = put(b, 'h8', 'k');
    b = put(b, 'a7', 'P');
    const promo = legalMoves(b, 'w').filter((m) => m.from === sq('a7') && m.to === sq('a8'));
    expect(promo).toEqual([{ from: sq('a7'), to: sq('a8'), promo: 'Q' }]);
  });

  it('reports stalemate when the side to move has no legal move and no check', () => {
    let b = empty();
    b = put(b, 'a8', 'k');
    b = put(b, 'b6', 'K');
    b = put(b, 'c7', 'Q');
    expect(status(b, 'b')).toBe('stalemate');
  });
});
