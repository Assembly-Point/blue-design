import { describe, expect, it } from 'vitest';
import { parseFen, pieceGlyph, START_FEN, squareIndex, squareName } from './chessFen';

describe('parseFen', () => {
  it('reads the starting position as 32 pieces, 16 per colour', () => {
    const position = parseFen('startpos');
    expect(position).not.toBeNull();
    const pieces = (position?.squares ?? []).filter(Boolean);
    expect(pieces).toHaveLength(32);
    expect(pieces.filter((p) => p?.color === 'w')).toHaveLength(16);
    expect(pieces.filter((p) => p?.color === 'b')).toHaveLength(16);
  });

  it('puts the king and the pawns on the right squares of the starting position', () => {
    const position = parseFen(START_FEN);
    expect(position?.squares[squareIndex('e1')]).toEqual({ color: 'w', kind: 'k' });
    expect(position?.squares[squareIndex('e8')]).toEqual({ color: 'b', kind: 'k' });
    expect(position?.squares[squareIndex('e2')]).toEqual({ color: 'w', kind: 'p' });
    expect(position?.squares[squareIndex('e4')]).toBeNull();
  });

  it('reads the side to move, castling, en passant and counters', () => {
    const position = parseFen('8/8/4k3/8/4P3/8/8/4K3 b Kq e3 7 42');
    expect(position).toMatchObject({
      turn: 'b',
      castling: 'Kq',
      enPassant: 'e3',
      halfmoveClock: 7,
      fullmoveNumber: 42,
    });
  });

  it('uses null for an en passant square written as a dash', () => {
    expect(parseFen(START_FEN)?.enPassant).toBeNull();
  });

  it.each([
    ['too few ranks', '8/8/8 w - - 0 1'],
    ['a rank that is not eight files', '9/8/8/8/8/8/8/8 w - - 0 1'],
    ['an unknown piece letter', 'x7/8/8/8/8/8/8/8 w - - 0 1'],
    ['an unknown side to move', '8/8/8/8/8/8/8/8 x - - 0 1'],
    ['a bad castling field', '8/8/8/8/8/8/8/8 w KX - 0 1'],
    ['a bad en passant square', '8/8/8/8/8/8/8/8 w - e4 0 1'],
    ['a missing field', '8/8/8/8/8/8/8/8 w - -'],
    ['a negative counter', '8/8/8/8/8/8/8/8 w - - -1 1'],
  ])('returns null for %s', (_label, fen) => {
    expect(parseFen(fen)).toBeNull();
  });
});

describe('square names', () => {
  it('maps a8 to 0 and h1 to 63, in FEN order', () => {
    expect(squareIndex('a8')).toBe(0);
    expect(squareIndex('h8')).toBe(7);
    expect(squareIndex('a1')).toBe(56);
    expect(squareIndex('h1')).toBe(63);
  });

  it('returns -1 for something that is not a square', () => {
    expect(squareIndex('i1')).toBe(-1);
    expect(squareIndex('e9')).toBe(-1);
    expect(squareIndex('')).toBe(-1);
  });

  it('round-trips every index through its name', () => {
    for (let i = 0; i < 64; i++) expect(squareIndex(squareName(i))).toBe(i);
  });
});

describe('pieceGlyph', () => {
  it('uses the same glyph for both colours of a kind', () => {
    expect(pieceGlyph({ color: 'w', kind: 'q' })).toBe(pieceGlyph({ color: 'b', kind: 'q' }));
  });
});
