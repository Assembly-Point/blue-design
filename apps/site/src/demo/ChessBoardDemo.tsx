import { Button, ChessBoard, type ChessMove } from '@blue-design/ui';
import { ArrowUpDown } from 'lucide-react';
import { useState } from 'react';
import { useSiteT } from '../i18n';

interface SamplePosition {
  title:
    | 'Site.Demo.Chess.Start.Title'
    | 'Site.Demo.Chess.Italian.Title'
    | 'Site.Demo.Chess.Endgame.Title';
  fen: string;
  lastMove: ChessMove | null;
}

// Three real positions: the start, a middlegame after 3...Bc5, and a king-and-pawn ending.
const SAMPLES: SamplePosition[] = [
  { title: 'Site.Demo.Chess.Start.Title', fen: 'startpos', lastMove: null },
  {
    title: 'Site.Demo.Chess.Italian.Title',
    fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    lastMove: { from: 'f8', to: 'c5' },
  },
  {
    title: 'Site.Demo.Chess.Endgame.Title',
    fen: '8/8/4k3/8/4P3/8/8/4K3 b - - 0 1',
    lastMove: { from: 'e3', to: 'e4' },
  },
];

/** The read-only chess board with three sample positions and a flip control. */
export function ChessBoardDemo() {
  const t = useSiteT();
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="m-0 text-3xl font-bold">{t('Site.Demo.Page.ChessBoard.Title')}</h1>
        <Button
          variant="ghost"
          aria-pressed={flipped}
          icon={<ArrowUpDown className="size-4" />}
          onClick={() => setFlipped((v) => !v)}
        >
          {t('Site.Demo.Chess.Flip.Action')}
        </Button>
      </div>
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        {SAMPLES.map((sample) => (
          <section key={sample.title} className="flex flex-col gap-3">
            <h2 className="m-0 text-base font-semibold">{t(sample.title)}</h2>
            <ChessBoard fen={sample.fen} lastMove={sample.lastMove} flipped={flipped} />
            <code className="break-all text-xs text-mute">{sample.fen}</code>
          </section>
        ))}
      </div>
    </div>
  );
}
