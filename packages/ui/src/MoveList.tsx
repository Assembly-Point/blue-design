/**
 * MoveList.tsx: the move list and the pieces each side has taken, shown beside a chess board.
 *
 * Where it lives: packages/ui, next to ChessBoard. It is presentational: the app passes the
 * moves, the captured pieces and the status line, and the component draws them.
 * How it works: moves (standard algebraic notation, such as "Nf3") are grouped into numbered
 * pairs, White then Black, so "1. e4 e5" reads on one row. An empty list shows "Nothing yet".
 * Gotcha: the status text is the app's own sentence (for example "White to move"); it is shown
 * as is, so translate it before passing it in.
 */
import { useId } from 'react';
import { useUiT } from './catalog';
import { cn } from './cn';

export interface MoveListTook {
  /** Pieces White has captured, as glyphs or names in display order. */
  white: string[];
  /** Pieces Black has captured, as glyphs or names in display order. */
  black: string[];
}

export interface MoveListProps {
  /** Moves in standard algebraic notation, oldest first. */
  moves: string[];
  /** Pieces each side has taken. */
  tookBy: MoveListTook;
  /** One line about the game, shown under the list. */
  status?: string;
  className?: string;
}

/** Groups moves into numbered pairs: [1, White, Black?]. The last pair has no Black move yet. */
export function pairMoves(
  moves: string[],
): Array<{ number: number; white: string; black?: string }> {
  const pairs: Array<{ number: number; white: string; black?: string }> = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push({ number: i / 2 + 1, white: moves[i] as string, black: moves[i + 1] });
  }
  return pairs;
}

export function MoveList({ moves, tookBy, status, className }: MoveListProps) {
  const t = useUiT();
  const headingId = useId();
  const pairs = pairMoves(moves);

  return (
    <section className={cn('flex flex-col gap-4 text-sm', className)} aria-labelledby={headingId}>
      <h2 id={headingId} className="m-0 text-xs font-semibold uppercase tracking-wide text-mute">
        {t('Ui.MoveList.Moves.Label')}
      </h2>

      {pairs.length === 0 ? (
        <p className="m-0 text-mute">{t('Ui.MoveList.Empty.Label')}</p>
      ) : (
        <ol className="m-0 flex max-h-72 list-none flex-col gap-1 overflow-y-auto p-0">
          {pairs.map((pair) => (
            <li key={pair.number} className="grid grid-cols-[2.5rem_1fr_1fr] gap-2 tabular-nums">
              <span className="text-mute">{pair.number}.</span>
              <span>{pair.white}</span>
              <span>{pair.black ?? ''}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="flex flex-col gap-2">
        <TookRow label={t('Ui.MoveList.WhiteTook.Label')} pieces={tookBy.white} />
        <TookRow label={t('Ui.MoveList.BlackTook.Label')} pieces={tookBy.black} />
      </div>

      {status ? <p className="m-0 text-mute">{status}</p> : null}
    </section>
  );
}

function TookRow({ label, pieces }: { label: string; pieces: string[] }) {
  const t = useUiT();
  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span className="text-mute">{label}</span>
      {pieces.length === 0 ? (
        <span className="text-mute">{t('Ui.MoveList.Empty.Label')}</span>
      ) : (
        <span>{pieces.join(' ')}</span>
      )}
    </div>
  );
}
