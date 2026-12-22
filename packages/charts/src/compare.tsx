/**
 * compare.tsx: pick two or more marks of a chart and read them side by side.
 *
 * Context: every graph of @blue-design/charts uses it. A click (or Enter, Space, a tap) toggles a
 * mark, Escape clears, and the panel under the chart lists the picked values in the order picked.
 * From the second one on, each value shows its difference from the first, absolute and in percent.
 * Gotcha: ids that are no longer in the data are ignored, so new data never leaves ghost picks.
 */
import { X } from 'lucide-react';
import { type KeyboardEvent, useState } from 'react';
import { useT } from './catalog';

export interface CompareMetric {
  name: string;
  value: number;
  /** Formats the value and the difference; default: the plain number. */
  format?: (v: number) => string;
}

export interface CompareItem {
  id: string;
  label: string;
  metrics: CompareMetric[];
}

/** Opacity of a mark that is not picked while others are. */
export const UNPICKED = 0.35;

export function useCompare() {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const clear = () => setPicked([]);
  /** Handles Enter, Space and Escape on a mark; true when the key was used. */
  const key = (e: KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') toggle(id);
    else if (e.key === 'Escape' && picked.length) clear();
    else return false;
    e.preventDefault();
    return true;
  };
  return {
    picked,
    toggle,
    clear,
    key,
    has: (id: string) => picked.includes(id),
    /** Props that turn an SVG mark or a row into a toggle. */
    mark: (id: string) => ({
      role: 'button' as const,
      'aria-pressed': picked.includes(id),
      onClick: () => toggle(id),
      onKeyDown: (e: KeyboardEvent) => {
        key(e, id);
      },
    }),
    opacity: (id: string) => (picked.length && !picked.includes(id) ? UNPICKED : 1),
  };
}

export type Compare = ReturnType<typeof useCompare>;

const plain = (v: number) => String(Math.round(v * 100) / 100);

export function ComparePanel({ compare, items }: { compare: Compare; items: CompareItem[] }) {
  const t = useT();
  const rows = compare.picked.flatMap((id) => items.find((i) => i.id === id) ?? []);
  const base = rows[0];
  if (!base) return null;

  const delta = (m: CompareMetric, from: number) => {
    const diff = m.value - from;
    const sign = diff > 0 ? '+' : diff < 0 ? '−' : '±';
    const text = `${sign}${(m.format ?? plain)(Math.abs(diff))}`;
    if (!from) return text;
    const percent = Math.round((Math.abs(diff) / Math.abs(from)) * 100);
    return `${text} (${sign}${t('Charts.Compare.Percent.Label', { value: percent })})`;
  };

  return (
    <section
      aria-label={t('Charts.Compare.Panel.Label')}
      className="overflow-x-auto border-t border-[var(--ap-border)] pt-2 text-xs text-[var(--ap-text)]"
    >
      <table className="w-full border-collapse tabular-nums">
        <thead>
          <tr>
            <th className="text-left font-medium">{t('Charts.Compare.Panel.Label')}</th>
            {base.metrics.map((m) => (
              <th key={m.name} className="px-2 text-right font-medium">
                {m.name}
              </th>
            ))}
            <th className="w-6 text-right">
              <button
                type="button"
                onClick={compare.clear}
                aria-label={t('Charts.Compare.Clear.Action')}
                title={t('Charts.Compare.Clear.Action')}
                className="apc-focus rounded p-1 text-[var(--ap-text-muted)] hover:bg-[var(--ap-hover)] hover:text-[var(--ap-text)] active:bg-[var(--ap-press)]"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, n) => (
            <tr key={row.id} className="border-t border-[var(--ap-border)] align-top">
              <th scope="row" className="py-1 pr-2 text-left font-normal">
                {row.label}
              </th>
              {row.metrics.map((m, i) => (
                <td key={m.name} className="px-2 py-1 text-right">
                  <div>{(m.format ?? plain)(m.value)}</div>
                  {n > 0 && (
                    <div className="text-[var(--ap-text-muted)]">
                      {delta(m, base.metrics[i]?.value ?? 0)}
                    </div>
                  )}
                </td>
              ))}
              <td className="py-1 text-right">
                <button
                  type="button"
                  onClick={() => compare.toggle(row.id)}
                  aria-label={t('Charts.Compare.Remove.Action', { label: row.label })}
                  className="apc-focus rounded p-1 text-[var(--ap-text-muted)] hover:bg-[var(--ap-hover)] hover:text-[var(--ap-text)] active:bg-[var(--ap-press)]"
                >
                  <X size={12} aria-hidden="true" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
