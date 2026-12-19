/**
 * ChessBoard.tsx: a read-only 2D chess board drawn from a FEN position.
 *
 * Where it lives: packages/ui. Use it to show a position: a game in progress, a puzzle, a
 * saved game. It does not accept moves yet; click-to-move and clocks are separate work.
 * How it works: parseFen (chessFen.ts) gives 64 squares, drawn as a grid with a roving tab stop.
 * Arrow keys move focus between squares, Home and End go to the first and last square. Each square
 * announces its name and piece ("e4, Pion blanc"). The last move gets an accent ring on both squares.
 * Gotcha: an invalid FEN shows an alert instead of a board, so a bad string is visible, not silent.
 */
import { type KeyboardEvent, useMemo, useRef, useState } from 'react';
import { useUiT } from './catalog';
import {
  type ChessPosition,
  type Piece,
  parseFen,
  pieceGlyph,
  squareIndex,
  squareName,
} from './chessFen';
import { cn } from './cn';

export interface ChessMove {
  /** Algebraic square the piece left, such as "f8". */
  from: string;
  /** Algebraic square the piece arrived on, such as "c5". */
  to: string;
}

export interface ChessBoardProps {
  /** A FEN string, or "startpos" for the starting position. */
  fen: string;
  /** The move just played; both of its squares get the highlight. */
  lastMove?: ChessMove | null;
  /** Shows Black at the bottom (rank 1 at the top). */
  flipped?: boolean;
  /** Accessible name of the board. Defaults to the translated "Chessboard". */
  label?: string;
  className?: string;
}

const PIECE_LABEL_KEYS = {
  wk: 'Ui.Chess.Piece.WhiteKing.Label',
  wq: 'Ui.Chess.Piece.WhiteQueen.Label',
  wr: 'Ui.Chess.Piece.WhiteRook.Label',
  wb: 'Ui.Chess.Piece.WhiteBishop.Label',
  wn: 'Ui.Chess.Piece.WhiteKnight.Label',
  wp: 'Ui.Chess.Piece.WhitePawn.Label',
  bk: 'Ui.Chess.Piece.BlackKing.Label',
  bq: 'Ui.Chess.Piece.BlackQueen.Label',
  br: 'Ui.Chess.Piece.BlackRook.Label',
  bb: 'Ui.Chess.Piece.BlackBishop.Label',
  bn: 'Ui.Chess.Piece.BlackKnight.Label',
  bp: 'Ui.Chess.Piece.BlackPawn.Label',
} as const;

/** Index of the visual cell (row by row, top left first) for a square index. */
function visualToSquare(visual: number, flipped: boolean): number {
  return flipped ? 63 - visual : visual;
}

export function ChessBoard({ fen, lastMove, flipped = false, label, className }: ChessBoardProps) {
  const t = useUiT();
  const position = useMemo<ChessPosition | null>(() => parseFen(fen), [fen]);
  const [focus, setFocus] = useState(0);
  const cells = useRef<(HTMLDivElement | null)[]>([]);

  if (!position) {
    return (
      <p role="alert" className={cn('m-0 text-sm text-bad', className)}>
        {t('Ui.Chess.Fen.Invalid.Label')}
      </p>
    );
  }

  const lastSquares = new Set(
    lastMove ? [squareIndex(lastMove.from), squareIndex(lastMove.to)] : [],
  );

  const move = (delta: number) => {
    const next = Math.min(63, Math.max(0, focus + delta));
    setFocus(next);
    cells.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const row = Math.floor(focus / 8);
    const col = focus % 8;
    switch (event.key) {
      case 'ArrowRight':
        if (col < 7) move(1);
        break;
      case 'ArrowLeft':
        if (col > 0) move(-1);
        break;
      case 'ArrowDown':
        if (row < 7) move(8);
        break;
      case 'ArrowUp':
        if (row > 0) move(-8);
        break;
      case 'Home':
        move(-focus);
        break;
      case 'End':
        move(63 - focus);
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  return (
    <div
      role="grid"
      aria-label={label ?? t('Ui.Chess.Board.Label')}
      onKeyDown={onKeyDown}
      className={cn(
        // The board is the size container: pieces scale with it, not with the window (small boards cropped them).
        'grid aspect-square w-full max-w-[36rem] [container-type:inline-size] grid-rows-[repeat(8,minmax(0,1fr))] overflow-hidden rounded-blue-design-sm border-[length:var(--ap-border-width)] border-[color:var(--ap-border-strong)]',
        className,
      )}
    >
      {Array.from({ length: 8 }, (_, row) => (
        <div
          role="row"
          key={squareName(visualToSquare(row * 8, flipped))}
          className="grid min-h-0 grid-cols-8"
        >
          {Array.from({ length: 8 }, (_, col) => {
            const visual = row * 8 + col;
            const index = visualToSquare(visual, flipped);
            const name = squareName(index);
            const piece = position.squares[index] ?? null;
            const isLight = ((index % 8) + Math.floor(index / 8)) % 2 === 0;
            const isLast = lastSquares.has(index);
            return (
              <div
                key={name}
                ref={(el) => {
                  cells.current[visual] = el;
                }}
                role="gridcell"
                tabIndex={visual === focus ? 0 : -1}
                data-square={name}
                data-piece={piece ? `${piece.color}${piece.kind.toUpperCase()}` : undefined}
                data-last-move={isLast ? 'true' : undefined}
                onFocus={() => setFocus(visual)}
                className={cn(
                  'relative flex min-h-0 min-w-0 items-center justify-center',
                  isLight ? 'bg-[var(--ap-board-light)]' : 'bg-[var(--ap-board-dark)]',
                  isLast && 'shadow-[inset_0_0_0_3px_var(--ap-accent)]',
                )}
              >
                {/* The name is spoken from this text, not from aria-label, so the visible coordinates never disagree with it. */}
                <span className="sr-only">{describeSquare(name, piece, t)}</span>
                {piece && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'select-none text-[length:9.5cqi] leading-none',
                      piece.color === 'w'
                        ? 'text-[var(--ap-board-piece-white)] [text-shadow:0_0_1px_var(--ap-board-piece-black),0_0_3px_var(--ap-board-piece-black)]'
                        : 'text-[var(--ap-board-piece-black)] [text-shadow:0_0_1px_var(--ap-board-piece-white),0_0_3px_var(--ap-board-piece-white)]',
                    )}
                  >
                    {pieceGlyph(piece)}
                  </span>
                )}
                {col === 0 && <Coordinate text={name[1] ?? ''} corner="top" />}
                {row === 7 && <Coordinate text={name[0] ?? ''} corner="bottom" />}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Coordinate({ text, corner }: { text: string; corner: 'top' | 'bottom' }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute start-0.5 text-[0.65rem] font-semibold text-[var(--ap-text-muted)]',
        corner === 'top' ? 'top-0.5' : 'bottom-0',
      )}
    >
      {text}
    </span>
  );
}

function describeSquare(name: string, piece: Piece | null, t: ReturnType<typeof useUiT>): string {
  if (!piece) return t('Ui.Chess.Square.Empty.Label', { square: name });
  return t('Ui.Chess.Square.Piece.Label', {
    square: name,
    piece: t(PIECE_LABEL_KEYS[`${piece.color}${piece.kind}` as keyof typeof PIECE_LABEL_KEYS]),
  });
}
