/**
 * StatusBar.tsx: the chip strip along the bottom of an editor, and DragReadout, the live number shown
 * while something is being dragged (an angle, a size).
 *
 * Where it lives: packages/ui/src/editor, ported from the Card Studio footer and fold-angle readout.
 * The rule it keeps (Card Studio "Honest status"): the bar says whether the work is valid, how big it
 * is, what is selected and whether it is saved. Narrow windows drop the least important chips instead
 * of wrapping: `hideBelow: 'wide'` hides under 1100 px, `'medium'` under 820 px.
 * Widths that change while dragging are fixed (tabular digits and a minimum width), so nothing shifts.
 */
import type { ReactNode } from 'react';
import { cn } from '../cn';

export type ChipTone = 'neutral' | 'ok' | 'warn' | 'danger';

export interface StatusItem {
  id: string;
  content: ReactNode;
  icon?: ReactNode;
  tone?: ChipTone;
  /** When set the chip is a button, for example to open the validation panel. */
  onClick?: () => void;
  title?: string;
  hideBelow?: 'wide' | 'medium';
  /** Pushes this chip and the ones after it to the right edge. */
  pushRight?: boolean;
}

const TONE: Record<ChipTone, string> = {
  neutral: 'text-mute',
  ok: 'text-ok',
  warn: 'text-warn',
  danger: 'text-bad',
};
const HIDE = { wide: 'max-[1099px]:hidden', medium: 'max-[819px]:hidden' };
const CHIP =
  'inline-flex h-[22px] min-w-0 items-center gap-1.5 truncate rounded-full border border-transparent bg-transparent px-[9px] text-xs tabular-nums whitespace-nowrap';

export interface StatusBarProps {
  items: readonly StatusItem[];
  /** Accessible name of the bar. */
  label: string;
  className?: string;
}

export function StatusBar({ items, label, className }: StatusBarProps) {
  return (
    <section
      aria-label={label}
      className={cn(
        'flex min-w-0 items-center gap-1.5 overflow-hidden border-t border-line bg-panel px-2 py-1',
        className,
      )}
    >
      {items.map((item) => {
        const classes = cn(
          CHIP,
          TONE[item.tone ?? 'neutral'],
          item.hideBelow && HIDE[item.hideBelow],
          item.pushRight && 'ml-auto',
        );
        return item.onClick ? (
          <button
            key={item.id}
            type="button"
            title={item.title}
            onClick={item.onClick}
            className={cn(classes, 'cursor-pointer hover:border-line hover:bg-bg active:bg-fg/10')}
          >
            {item.icon}
            {item.content}
          </button>
        ) : (
          <span key={item.id} title={item.title} className={classes}>
            {item.icon}
            {item.content}
          </span>
        );
      })}
    </section>
  );
}

export interface DragReadoutProps {
  /** Null hides the readout (no drag in progress); its place stays empty. */
  value: number | null;
  unit?: string;
  decimals?: number;
  /** Characters reserved for the number, so the pill does not change width while dragging. */
  digits?: number;
  className?: string;
}

export function DragReadout({
  value,
  unit = '°',
  decimals = 0,
  digits = 4,
  className,
}: DragReadoutProps) {
  if (value === null) return null;
  return (
    <output
      className={cn(
        'pointer-events-none inline-flex items-baseline rounded-full border border-line bg-panel px-3 py-1 text-sm font-semibold text-fg tabular-nums shadow-ap-md',
        className,
      )}
    >
      <span className="text-right" style={{ minWidth: `${digits}ch` }}>
        {value.toFixed(decimals)}
      </span>
      <span className="text-mute">{unit}</span>
    </output>
  );
}
