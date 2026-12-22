/**
 * PerfTable.tsx: the numbers of the PerfPanel as one table, one metric per row.
 *
 * Each row has the name, a bar and the value. Pointing at (or focusing, or tapping) a bar shows
 * the value right where the eye is. A metric with warn and bad limits takes their colour and icon.
 */
// biome-ignore-all lint/a11y: the bar is focusable so keyboard and touch users get the tooltip too
import { AlertTriangle, CheckCircle2, OctagonAlert } from 'lucide-react';
import { useState } from 'react';
import { useT } from './catalog';
import { levelFor } from './Stat';

export interface PerfRow {
  label: string;
  value: number;
  /** The value that fills the bar. */
  max: number;
  /** The value as shown, with its unit. */
  text: string;
  warn?: number;
  bad?: number;
}

const LEVEL = {
  good: { color: 'var(--ap-ok)', Icon: CheckCircle2, key: 'Charts.Stat.Good.Label' },
  warn: { color: 'var(--ap-warn)', Icon: AlertTriangle, key: 'Charts.Stat.Warn.Label' },
  bad: { color: 'var(--ap-danger)', Icon: OctagonAlert, key: 'Charts.Stat.Bad.Label' },
} as const;

export function PerfTable({ rows }: { rows: PerfRow[] }) {
  const t = useT();
  const [hot, setHot] = useState<string | null>(null);
  return (
    <table
      aria-label={t('Charts.Perf.Panel.Label')}
      className="w-full border-collapse text-xs text-[var(--ap-text)]"
    >
      <tbody>
        {rows.map((r) => {
          const L =
            r.warn !== undefined && r.bad !== undefined
              ? LEVEL[levelFor(r.value, r.warn, r.bad)]
              : null;
          const pct = Math.max(0, Math.min(1, r.value / r.max)) * 100;
          const name = `${r.label}: ${r.text}`;
          return (
            <tr key={r.label} className="border-b border-[var(--ap-border)] last:border-b-0">
              <th
                scope="row"
                className="w-px py-1.5 pr-3 text-left font-normal sm:whitespace-nowrap"
              >
                {r.label}
              </th>
              <td className="py-1.5">
                <div
                  role="img"
                  aria-label={name}
                  tabIndex={0}
                  className="apc-focus relative flex h-4 min-w-16 items-center"
                  onPointerEnter={() => setHot(r.label)}
                  onPointerLeave={() => setHot(null)}
                  onFocus={() => setHot(r.label)}
                  onBlur={() => setHot(null)}
                >
                  <div className="h-2 w-full overflow-hidden rounded-[4px] bg-[var(--ap-border)]">
                    <div
                      className="h-full rounded-[4px]"
                      style={{ width: `${pct}%`, background: L?.color ?? 'var(--ap-chart-1)' }}
                    />
                  </div>
                  {hot === r.label && (
                    <div
                      role="tooltip"
                      className="apc-tip whitespace-nowrap tabular-nums"
                      style={{
                        bottom: '100%',
                        left: `${Math.min(pct, 60)}%`,
                      }}
                    >
                      {name}
                    </div>
                  )}
                </div>
              </td>
              <td className="w-px py-1.5 pl-3 text-right whitespace-nowrap tabular-nums text-[var(--ap-text-muted)]">
                <span className="inline-flex items-center gap-1">
                  {L && <L.Icon size={12} aria-hidden="true" style={{ color: L.color }} />}
                  {r.text}
                  {L && <span className="sr-only"> {t(L.key)}</span>}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
