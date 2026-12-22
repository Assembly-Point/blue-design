/**
 * ChartShell.tsx: the frame every Blue Design chart sits in, plus its legend and marker glyphs.
 *
 * Context: each chart in @blue-design/charts (XYChart, BarChart, Donut, Heatmap...) is wrapped in
 * ChartShell so they all look and behave alike: a figure with a caption, an optional legend, the
 * chart itself, and an optional data table hidden behind a button.
 * What it implements: ChartShell (the figure and the table toggle), Legend (toggle buttons that
 * dim hidden series), and MarkerGlyph (a shape per series index).
 * Why shapes too: colour alone fails colour-blind users, so each series also gets a marker shape
 * (see markerFor in palette.ts). The legend is rendered only when there are two or more items.
 * Gotcha: the data table mounts only when opened, so large tables cost nothing until asked for.
 */
import { Table2 } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { useT } from './catalog';
import { type Column, DataTable } from './DataTable';
import { markerFor } from './palette';
import type { Cell } from './sort';

export interface LegendItem {
  id: string;
  name: string;
  color: string;
}

export function MarkerGlyph({
  index,
  color,
  size = 10,
}: {
  index: number;
  color: string;
  size?: number;
}) {
  const m = markerFor(index);
  const c = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      {m === 'circle' && <circle cx={c} cy={c} r={c - 0.5} fill={color} />}
      {m === 'square' && (
        <rect x={0.5} y={0.5} width={size - 1} height={size - 1} rx={1.5} fill={color} />
      )}
      {m === 'diamond' && <path d={`M${c} 0L${size} ${c}L${c} ${size}L0 ${c}Z`} fill={color} />}
      {m === 'triangle' && <path d={`M${c} 0L${size} ${size}L0 ${size}Z`} fill={color} />}
    </svg>
  );
}

/** Opacity of a legend entry that is not the active one while another entry is active. */
export const LEGEND_DIM = 0.4;

/**
 * Legend whose entries are toggle buttons; hidden series are dimmed. Not shown for one series.
 * Linked highlight: `active` is the id the chart is pointing at (a slice, bar or series). Every
 * other entry dims, and pointing at an entry calls `onActive` so the chart can dim its marks too.
 */
export function Legend({
  items,
  hidden,
  onToggle,
  active,
  onActive,
}: {
  items: LegendItem[];
  hidden?: Set<string>;
  onToggle?: (id: string) => void;
  active?: string | null;
  onActive?: (id: string | null) => void;
}) {
  if (items.length < 2) return null;
  return (
    <ul className="m-0 flex list-none flex-wrap gap-x-3 gap-y-1 p-0">
      {items.map((it, i) => {
        const off = hidden?.has(it.id);
        const dimmed = active != null && active !== it.id;
        return (
          // The handlers sit on the li: a disabled button (no onToggle) fires no pointer events.
          <li
            key={it.id}
            data-dimmed={dimmed || undefined}
            onPointerEnter={() => onActive?.(it.id)}
            onPointerLeave={() => onActive?.(null)}
            onFocus={() => onActive?.(it.id)}
            onBlur={() => onActive?.(null)}
          >
            <button
              type="button"
              aria-pressed={!off}
              disabled={!onToggle}
              onClick={() => onToggle?.(it.id)}
              className="apc-focus inline-flex items-center gap-1.5 rounded px-1 py-0.5 text-xs text-[var(--ap-text)] transition-opacity duration-150 hover:bg-[var(--ap-border)] motion-reduce:transition-none active:bg-[color-mix(in_srgb,var(--ap-border),var(--ap-text)_14%)]"
              style={{ opacity: off ? 0.45 : dimmed ? LEGEND_DIM : 1 }}
            >
              <MarkerGlyph index={i} color={it.color} />
              {it.name}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Frame: title, optional legend, the chart, and a disclosure with the data table. */
export function ChartShell({
  title,
  legend,
  children,
  table,
  className,
  compare,
}: {
  title: string;
  legend?: ReactNode;
  children: ReactNode;
  table?: { columns: Column[]; rows: Array<Record<string, Cell>> };
  className?: string;
  /** The comparison panel of the picked marks, under the chart. */
  compare?: ReactNode;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <figure
      className={`m-0 flex flex-col gap-2 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-[var(--ap-surface)] p-3 ${className ?? ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <figcaption className="text-sm font-medium text-[var(--ap-text)]">{title}</figcaption>
        {table && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            aria-label={t('Charts.Shell.Table.Label', { title })}
            onClick={() => setOpen((o) => !o)}
            className="apc-focus rounded p-1 text-[var(--ap-text-muted)] hover:text-[var(--ap-text)] hover:bg-[var(--ap-hover)] active:bg-[var(--ap-press)]"
            style={{ background: open ? 'var(--ap-border)' : 'transparent' }}
          >
            <Table2 size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      {legend}
      <div className="relative">{children}</div>
      {compare}
      {table && (
        <div id={id} hidden={!open}>
          {open && <DataTable caption={title} columns={table.columns} rows={table.rows} />}
        </div>
      )}
    </figure>
  );
}
