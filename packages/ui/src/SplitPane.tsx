/**
 * SplitPane.tsx: two panes side by side with a draggable divider between them.
 *
 * Where it lives: packages/ui. Every section shown next to another (a tree next to its
 * details, an inspector, a list next to a viewer) uses it, per the APDS rule that every
 * section is resizable.
 *
 * What it gives you: <SplitPane id="urls-tree" start={...} end={...} defaultSize={30} />.
 * Drag the divider, use the arrow keys, or double-click to reset to the default. The size of
 * the start pane is kept on this device under apds.split.v1.<id>, so each id remembers
 * its own layout across visits.
 *
 * Worth knowing: min and max (percent) clamp the start pane, and the size is saved only
 * under a stable id, so give each split a fixed, unique id. The panes stack on phones.
 */
import { registerKey } from '@apds/core/storage';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { useUiT } from './catalog';
import { cn } from './cn';

export interface SplitPaneProps {
  /** Left (or top) pane. */
  start: ReactNode;
  /** Right (or bottom) pane. */
  end: ReactNode;
  /** Saved under this key so the size is remembered (shared storage layer). */
  id: string;
  /** Initial size of the start pane in percent. */
  defaultSize?: number;
  /** Smallest and largest size of the start pane in percent. */
  min?: number;
  max?: number;
  /** vertical stacks the panes (start on top) and drags up and down. Defaults to side by side. */
  direction?: 'horizontal' | 'vertical';
  className?: string;
}

/** One entry per split id, stored as the bare percent so older saved sizes keep working. */
const splitKey = registerKey<number>({
  key: 'apds.split.v1.',
  version: 1,
  label: 'Split pane sizes',
  fallback: 0,
  format: 'json',
  prefix: true,
});
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/**
 * Two panes with a draggable divider. Every section shown on a page should be resizable:
 * drag the divider, use the arrow keys (Shift for bigger steps), Home/End for the limits,
 * double-click to reset. Below 768 px the panes stack and the divider is hidden.
 */
export function SplitPane({
  start,
  end,
  id,
  defaultSize = 50,
  min = 20,
  max = 80,
  direction = 'horizontal',
  className,
}: SplitPaneProps) {
  const vertical = direction === 'vertical';
  const t = useUiT();
  const [size, setSize] = useState(() => {
    const saved = Number(splitKey.at(id).get());
    return saved ? clamp(saved, min, max) : defaultSize;
  });
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef(false);

  useEffect(() => {
    splitKey.at(id).set(size);
  }, [id, size]);

  const move = useCallback(
    (clientX: number, clientY: number) => {
      const r = box.current?.getBoundingClientRect();
      const len = vertical ? r?.height : r?.width;
      if (!r || !len) return;
      const at = vertical ? clientY - r.top : clientX - r.left;
      setSize(clamp((at / len) * 100, min, max));
    },
    [min, max, vertical],
  );

  return (
    <div
      ref={box}
      className={cn(
        'grid gap-4 md:gap-0',
        vertical
          ? 'min-h-0 [grid-template-rows:var(--split)_auto_minmax(0,1fr)]'
          : 'md:[grid-template-columns:var(--split)_auto_1fr]',
        className,
      )}
      style={{ '--split': `${size}%` } as React.CSSProperties}
    >
      <div className={vertical ? 'min-h-0 min-w-0 overflow-hidden' : 'min-w-0 md:pr-2'}>
        {start}
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: a draggable divider is a separator with a value */}
      <div
        role="separator"
        aria-orientation={vertical ? 'horizontal' : 'vertical'}
        aria-label={t('Ui.SplitPane.Resize.Label')}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(size)}
        tabIndex={0}
        className={cn(
          'group touch-none select-none outline-none',
          vertical
            ? 'flex h-3 cursor-row-resize items-center justify-stretch'
            : 'hidden w-3 cursor-col-resize items-stretch justify-center md:flex',
        )}
        onPointerDown={(e) => {
          drag.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => drag.current && move(e.clientX, e.clientY)}
        onPointerUp={(e) => {
          drag.current = false;
          e.currentTarget.releasePointerCapture(e.pointerId);
        }}
        onDoubleClick={() => setSize(defaultSize)}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 10 : 2;
          if (e.key === (vertical ? 'ArrowUp' : 'ArrowLeft'))
            setSize((s) => clamp(s - step, min, max));
          else if (e.key === (vertical ? 'ArrowDown' : 'ArrowRight'))
            setSize((s) => clamp(s + step, min, max));
          else if (e.key === 'Home') setSize(min);
          else if (e.key === 'End') setSize(max);
          else return;
          e.preventDefault();
        }}
      >
        <span
          className={cn(
            'rounded-full bg-line transition-colors group-hover:bg-acc group-focus-visible:bg-acc group-active:bg-acc',
            vertical ? 'mx-1 h-1 w-full' : 'my-1 w-1',
          )}
        />
      </div>
      <div className={vertical ? 'min-h-0 min-w-0 overflow-hidden' : 'min-w-0 md:pl-2'}>{end}</div>
    </div>
  );
}
