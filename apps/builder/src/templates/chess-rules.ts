/**
 * templates/chess-rules.ts: the chess rules the chess template uses to show legal moves.
 *
 * Where it lives: apps/builder/src/templates, used by chess.ts to highlight where a piece may go.
 * Problem: a chess page must not show moves the rules forbid, and the template should not hard-code
 * which squares light up.
 * What it does: a board is 64 strings, index 0 is a8 and index 63 is h1. White pieces are upper
 * case, black lower case, '.' is empty. legalMoves returns every move for one side that does not
 * leave its own king in check. Moves are {from, to, promo}; a pawn that reaches the last rank
 * promotes to a queen.
 * Gotcha: castling and en passant are not implemented, so those moves are missing from the
 * result. The module is pure: it never changes the board it is given.
 */

export type Side = 'w' | 'b';
export type Board = string[];
export interface Move {
  from: number;
  to: number;
  promo?: string;
}

const row = (i: number) => Math.floor(i / 8);
const col = (i: number) => i % 8;
const at = (r: number, c: number) => (r >= 0 && r < 8 && c >= 0 && c < 8 ? r * 8 + c : -1);

export const sideOf = (p: string): Side | null =>
  p === '.' ? null : p === p.toUpperCase() ? 'w' : 'b';

/** Square index from algebraic name, e.g. 'e2' gives 52. */
export const sq = (name: string): number => (8 - Number(name[1])) * 8 + (name.charCodeAt(0) - 97);

const KNIGHT = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
];
const KING = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];
const DIAG = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];
const ORTHO = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

/** Squares a piece attacks (a pawn attacks its two diagonals, whether or not they hold a piece). */
export function attacks(b: Board, from: number): number[] {
  const p = b[from] ?? '.';
  const s = sideOf(p);
  if (!s) return [];
  const kind = p.toLowerCase();
  const r0 = row(from);
  const c0 = col(from);
  const out: number[] = [];
  const jump = (steps: number[][]) => {
    for (const [dr, dc] of steps) {
      const t = at(r0 + (dr ?? 0), c0 + (dc ?? 0));
      if (t >= 0) out.push(t);
    }
  };
  const slide = (dirs: number[][]) => {
    for (const [dr, dc] of dirs) {
      for (let r = r0 + (dr ?? 0), c = c0 + (dc ?? 0); ; r += dr ?? 0, c += dc ?? 0) {
        const t = at(r, c);
        if (t < 0) break;
        out.push(t);
        if (b[t] !== '.') break;
      }
    }
  };
  if (kind === 'p') {
    const dir = s === 'w' ? -1 : 1;
    jump([
      [dir, -1],
      [dir, 1],
    ]);
  } else if (kind === 'n') jump(KNIGHT);
  else if (kind === 'k') jump(KING);
  else if (kind === 'b') slide(DIAG);
  else if (kind === 'r') slide(ORTHO);
  else if (kind === 'q') slide([...DIAG, ...ORTHO]);
  return out;
}

/** True when `square` is attacked by any piece of `by`. */
export function attacked(b: Board, square: number, by: Side): boolean {
  return b.some((p, i) => sideOf(p) === by && attacks(b, i).includes(square));
}

export function inCheck(b: Board, side: Side): boolean {
  const king = b.indexOf(side === 'w' ? 'K' : 'k');
  return king >= 0 && attacked(b, king, side === 'w' ? 'b' : 'w');
}

export function apply(b: Board, m: Move): Board {
  const next = [...b];
  next[m.to] = m.promo ?? b[m.from] ?? '.';
  next[m.from] = '.';
  return next;
}

/** Moves of one piece, ignoring whether they leave the king in check. */
function pseudoMoves(b: Board, from: number): Move[] {
  const p = b[from] ?? '.';
  const s = sideOf(p);
  if (!s) return [];
  const moves: Move[] = [];
  const push = (to: number) => {
    const last = s === 'w' ? 0 : 7;
    const promotes = p.toLowerCase() === 'p' && row(to) === last;
    moves.push(promotes ? { from, to, promo: s === 'w' ? 'Q' : 'q' } : { from, to });
  };
  if (p.toLowerCase() === 'p') {
    const dir = s === 'w' ? -1 : 1;
    const start = s === 'w' ? 6 : 1;
    const one = at(row(from) + dir, col(from));
    if (one >= 0 && b[one] === '.') {
      push(one);
      const two = at(row(from) + 2 * dir, col(from));
      if (row(from) === start && two >= 0 && b[two] === '.') push(two);
    }
    for (const t of attacks(b, from)) {
      if (sideOf(b[t] ?? '.') && sideOf(b[t] ?? '.') !== s) push(t);
    }
    return moves;
  }
  for (const t of attacks(b, from)) {
    if (sideOf(b[t] ?? '.') !== s) push(t);
  }
  return moves;
}

/** Every move for `side` that does not leave its own king in check. */
export function legalMoves(b: Board, side: Side): Move[] {
  const out: Move[] = [];
  b.forEach((p, i) => {
    if (sideOf(p) !== side) return;
    for (const m of pseudoMoves(b, i)) {
      if (!inCheck(apply(b, m), side)) out.push(m);
    }
  });
  return out;
}

/** The squares a piece may move to, from its legal moves. */
export function legalTargets(b: Board, from: number): number[] {
  const side = sideOf(b[from] ?? '.');
  if (!side) return [];
  return legalMoves(b, side)
    .filter((m) => m.from === from)
    .map((m) => m.to);
}

export function status(b: Board, side: Side): 'play' | 'check' | 'checkmate' | 'stalemate' {
  const none = legalMoves(b, side).length === 0;
  const check = inCheck(b, side);
  if (none) return check ? 'checkmate' : 'stalemate';
  return check ? 'check' : 'play';
}

/** The starting position, index 0 is a8. */
export const START_BOARD: Board = [
  'r',
  'n',
  'b',
  'q',
  'k',
  'b',
  'n',
  'r',
  'p',
  'p',
  'p',
  'p',
  'p',
  'p',
  'p',
  'p',
  ...Array(32).fill('.'),
  'P',
  'P',
  'P',
  'P',
  'P',
  'P',
  'P',
  'P',
  'R',
  'N',
  'B',
  'Q',
  'K',
  'B',
  'N',
  'R',
];
