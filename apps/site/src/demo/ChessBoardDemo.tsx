/**
 * ChessBoardDemo.tsx: "Berry chess", the read-only ChessBoard themed as the farm's lunch-break game.
 *
 * Where it lives: apps/site/src/demo, route /demo/chess-board.
 * What it does: three real positions (the start, the Duke versus Starling opening, a king and pawn ending)
 * with a short story each, and a flip control. White plays the Dukes, black the Starlings (the pests).
 * Gotcha: the board rules and FEN reading live in @blue-design/ui; this page only picks positions and words.
 */
import { Button, ChessBoard, type ChessMove, MoveList } from '@blue-design/ui';
import { ArrowUpDown } from 'lucide-react';
import { useState } from 'react';
import { Ds } from '../farm/xray';
import { useSiteT } from '../i18n';
import { usePlayGameT } from './playGame.i18n';

interface SamplePosition {
  id: 'start' | 'duke' | 'endgame';
  title: 'Play.Chess.Start.Title' | 'Play.Chess.Duke.Title' | 'Play.Chess.Endgame.Title';
  caption: 'Play.Chess.Start.Caption' | 'Play.Chess.Duke.Caption' | 'Play.Chess.Endgame.Caption';
  fen: string;
  lastMove: ChessMove | null;
}

// Three real positions: the start, a middlegame after 3...Bc5, and a king-and-pawn ending.
const SAMPLES: SamplePosition[] = [
  {
    id: 'start',
    title: 'Play.Chess.Start.Title',
    caption: 'Play.Chess.Start.Caption',
    fen: 'startpos',
    lastMove: null,
  },
  {
    id: 'duke',
    title: 'Play.Chess.Duke.Title',
    caption: 'Play.Chess.Duke.Caption',
    fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    lastMove: { from: 'f8', to: 'c5' },
  },
  {
    id: 'endgame',
    title: 'Play.Chess.Endgame.Title',
    caption: 'Play.Chess.Endgame.Caption',
    fen: '8/8/4k3/8/4P3/8/8/4K3 b - - 0 1',
    lastMove: { from: 'e3', to: 'e4' },
  },
];

// The Italian game line from the sample board, in standard algebraic notation.
const MOVES = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'];

/** The read-only chess board with three sample positions and a flip control. */
export function ChessBoardDemo() {
  const t = usePlayGameT();
  const site = useSiteT();
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="m-0 text-3xl font-bold">{t('Play.Chess.Title')}</h1>
          <p className="m-0 text-sm text-mute">{t('Play.Chess.Legend')}</p>
        </div>
        <Button
          variant="ghost"
          aria-pressed={flipped}
          icon={<ArrowUpDown className="size-4" />}
          onClick={() => setFlipped((v) => !v)}
        >
          {t('Play.Chess.Flip.Action')}
        </Button>
      </div>
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        {SAMPLES.map((sample) => (
          <section key={sample.id} className="flex flex-col gap-3">
            <h2 className="m-0 text-base font-semibold">{t(sample.title)}</h2>
            <Ds name="ChessBoard">
              <ChessBoard fen={sample.fen} lastMove={sample.lastMove} flipped={flipped} />
            </Ds>
            <p className="m-0 text-sm text-mute">{t(sample.caption)}</p>
            <code className="break-all text-xs text-mute">{sample.fen}</code>
          </section>
        ))}
      </div>
      <section className="flex max-w-sm flex-col gap-3">
        <h2 className="m-0 text-base font-semibold">{site('Site.Demo.Chess.Moves.Title')}</h2>
        <MoveList
          moves={MOVES}
          tookBy={{ white: [], black: [] }}
          status={site('Site.Demo.Chess.Status.Label')}
        />
      </section>
    </div>
  );
}
