import { cn } from '@blue-design/ui';
import { useCommsT } from './catalog.comms';
import { type CellState, mapStats, type RowChange, rowMap } from './plantingLog';

/**
 * RowMap: a diff drawn as bushes. Each dot is a bush of a field; planted ones are filled, removed ones are
 * rings with a cross, kept ones are faint. Shape and symbol carry the meaning, so colour is never alone.
 * Where it lives: used by GithubDemo for the selected commit or pull request.
 */
const CELL: Record<CellState, string> = {
  kept: 'bg-fg/15',
  added: 'bg-ok text-bg',
  removed: 'border-2 border-bad bg-transparent text-bad',
};

const SYMBOL: Record<CellState, string> = { kept: '', added: '+', removed: 'x' };

export function RowMap({ change, field }: { change: RowChange; field: string }) {
  const t = useCommsT();
  const grid = rowMap(change);
  const stats = mapStats(grid);
  return (
    <figure className="m-0 flex flex-col gap-2">
      <div
        role="img"
        aria-label={t('Demo.Planting.Diff.Map.Label', {
          field,
          added: stats.added,
          removed: stats.removed,
          kept: stats.kept,
        })}
        className="grid w-fit gap-1 rounded-blue-design-sm border border-line bg-bg p-2"
        style={{ gridTemplateColumns: `repeat(${grid[0]?.length ?? 1}, minmax(0, 1fr))` }}
      >
        {grid.flatMap((row, r) =>
          row.map((cell, c) => (
            <span
              // Rows and columns are fixed positions of the map, so the index is the identity.
              // biome-ignore lint/suspicious/noArrayIndexKey: a bush is its (row, column)
              key={`${r}-${c}`}
              aria-hidden
              className={cn(
                'grid size-5 place-items-center rounded-full text-[0.65rem] font-bold leading-none sm:size-6',
                CELL[cell],
              )}
            >
              {SYMBOL[cell]}
            </span>
          )),
        )}
      </div>
      <figcaption className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-mute">
        <span className="text-ok">
          {t('Demo.Planting.Diff.Added.Label', { count: stats.added })}
        </span>
        <span className="text-bad">
          {t('Demo.Planting.Diff.Removed.Label', { count: stats.removed })}
        </span>
        <span>{t('Demo.Planting.Diff.Kept.Label', { count: stats.kept })}</span>
      </figcaption>
    </figure>
  );
}
