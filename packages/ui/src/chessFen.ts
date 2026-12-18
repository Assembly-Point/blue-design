/**
 * chessFen.ts: pure FEN parsing and square names for the chess board. No React, no DOM.
 *
 * Where it lives: packages/ui, next to ChessBoard.tsx, which draws what this module returns.
 * What it does: turns a FEN string (or the word "startpos") into 64 squares plus the side to move,
 * castling rights, en passant square and move counters. Invalid input returns null, never a guess.
 * Index order: square 0 is a8 and square 63 is h1, the same order as the FEN text (rank 8 first).
 */

export type PieceColor = 'w' | 'b';
export type PieceKind = 'k' | 'q' | 'r' | 'b' | 'n' | 'p';

export interface Piece {
  color: PieceColor;
  kind: PieceKind;
}

export interface ChessPosition {
  /** 64 squares in FEN order: index 0 is a8, index 63 is h1. Null is an empty square. */
  squares: (Piece | null)[];
  turn: PieceColor;
  /** Castling rights as written in FEN ("KQkq", a subset, or "-"). */
  castling: string;
  /** En passant target square such as "e3", or null. */
  enPassant: string | null;
  halfmoveClock: number;
  fullmoveNumber: number;
}

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const PIECE_BY_LETTER: Record<string, Piece> = {
  K: { color: 'w', kind: 'k' },
  Q: { color: 'w', kind: 'q' },
  R: { color: 'w', kind: 'r' },
  B: { color: 'w', kind: 'b' },
  N: { color: 'w', kind: 'n' },
  P: { color: 'w', kind: 'p' },
  k: { color: 'b', kind: 'k' },
  q: { color: 'b', kind: 'q' },
  r: { color: 'b', kind: 'r' },
  b: { color: 'b', kind: 'b' },
  n: { color: 'b', kind: 'n' },
  p: { color: 'b', kind: 'p' },
};

const FILES = 'abcdefgh';
const CASTLING = /^(-|K?Q?k?q?)$/;
const EN_PASSANT = /^(-|[a-h][36])$/;
const COUNTER = /^(0|[1-9]\d*)$/;

/** Parses a FEN position. "startpos" means the starting position. Returns null when invalid. */
export function parseFen(input: string): ChessPosition | null {
  const text = input.trim() === 'startpos' ? START_FEN : input.trim();
  const fields = text.split(/\s+/);
  if (fields.length !== 6) return null;
  const [placement, turn, castling, enPassant, halfmove, fullmove] = fields as [
    string,
    string,
    string,
    string,
    string,
    string,
  ];

  const squares = parsePlacement(placement);
  if (!squares) return null;
  if (turn !== 'w' && turn !== 'b') return null;
  if (!CASTLING.test(castling) || castling === '') return null;
  if (!EN_PASSANT.test(enPassant)) return null;
  if (!COUNTER.test(halfmove) || !COUNTER.test(fullmove)) return null;

  return {
    squares,
    turn,
    castling,
    enPassant: enPassant === '-' ? null : enPassant,
    halfmoveClock: Number(halfmove),
    fullmoveNumber: Number(fullmove),
  };
}

function parsePlacement(placement: string): (Piece | null)[] | null {
  const ranks = placement.split('/');
  if (ranks.length !== 8) return null;
  const squares: (Piece | null)[] = [];
  for (const rank of ranks) {
    let files = 0;
    for (const ch of rank) {
      if (ch >= '1' && ch <= '8') {
        const empty = Number(ch);
        for (let i = 0; i < empty; i++) squares.push(null);
        files += empty;
      } else {
        const piece = PIECE_BY_LETTER[ch];
        if (!piece) return null;
        squares.push(piece);
        files += 1;
      }
    }
    if (files !== 8) return null;
  }
  return squares;
}

/** Index of an algebraic square name ("a8" is 0, "h1" is 63), or -1 when the name is not a square. */
export function squareIndex(name: string): number {
  const match = /^([a-h])([1-8])$/.exec(name);
  if (!match) return -1;
  const file = FILES.indexOf(match[1] as string);
  const rank = Number(match[2]);
  return (8 - rank) * 8 + file;
}

/** Algebraic name of a square index (0 is "a8", 63 is "h1"). */
export function squareName(index: number): string {
  const file = FILES[index % 8] ?? '?';
  const rank = 8 - Math.floor(index / 8);
  return `${file}${rank}`;
}

/** Unicode chess glyph. The filled set is used for both colours; colour comes from CSS. */
export function pieceGlyph(piece: Piece): string {
  const glyphs: Record<PieceKind, string> = {
    k: '♚',
    q: '♛',
    r: '♜',
    b: '♝',
    n: '♞',
    p: '♟',
  };
  return glyphs[piece.kind];
}
