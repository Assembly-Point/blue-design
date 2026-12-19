/**
 * Accordion.tsx: stacked sections that open and close, one at a time or several.
 *
 * Where it lives: packages/ui, imported from @blue-design/ui. Settings panels, FAQ lists, the
 * inspector and verdict cards each had their own collapsible block; this is the shared one.
 *
 * What it gives you: <Accordion items={[{ id: 'soil', title: 'Soil', content: ... }]} />.
 * type 'multiple' (default) lets several sections stay open; 'single' closes the others when one
 * opens. open, defaultOpen and onOpenChange take the list of open ids, controlled or not. An item
 * may carry an icon, a meta line shown at the end of its header, and disabled.
 *
 * Worth knowing: each section is a native <details>/<summary>, so Enter and Space toggle it, the
 * browser's find-in-page opens a closed section that holds the match, and screen readers announce
 * expanded or collapsed with no ARIA of ours. The summary is the whole header row (44 px tall on
 * touch). The chevron turns with a transform that the reduced-motion setting already removes.
 */
import { type ReactNode, type SyntheticEvent, useState } from 'react';
import { cn } from './cn';

/** One section of an Accordion. */
export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
  icon?: ReactNode;
  /** Short text at the end of the header, for example a count. */
  meta?: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: readonly AccordionItem[];
  type?: 'single' | 'multiple';
  open?: readonly string[];
  defaultOpen?: readonly string[];
  onOpenChange?: (open: string[]) => void;
  className?: string;
}

/**
 * The open list after one section is toggled. In single mode opening a section closes the rest;
 * closing never opens anything.
 */
export function nextOpen(
  current: readonly string[],
  id: string,
  isOpen: boolean,
  type: 'single' | 'multiple',
): string[] {
  if (!isOpen) return current.filter((x) => x !== id);
  if (type === 'single') return [id];
  return current.includes(id) ? [...current] : [...current, id];
}

export function Accordion({
  items,
  type = 'multiple',
  open: openProp,
  defaultOpen = [],
  onOpenChange,
  className,
}: AccordionProps) {
  const [inner, setInner] = useState<readonly string[]>(defaultOpen);
  const open = openProp ?? inner;

  const onToggle = (id: string) => (e: SyntheticEvent<HTMLDetailsElement>) => {
    const isOpen = e.currentTarget.open;
    // The toggle event also fires when React sets `open` from state; ignore those echoes.
    if (isOpen === open.includes(id)) return;
    const next = nextOpen(open, id, isOpen, type);
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };

  return (
    <div className={cn('divide-y divide-line rounded-blue-design border border-line', className)}>
      {items.map((item) => (
        <details
          key={item.id}
          open={open.includes(item.id)}
          onToggle={onToggle(item.id)}
          className="group"
        >
          {/* biome-ignore lint/a11y/noStaticElementInteractions: summary is the native toggle; the handler only blocks it when disabled (Enter and Space reach it as a click too) */}
          <summary
            // A disabled section must not open: details has no disabled attribute, so stop the click.
            onClick={item.disabled ? (e) => e.preventDefault() : undefined}
            aria-disabled={item.disabled || undefined}
            className={cn(
              'flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-sm font-medium transition-colors hover:bg-fg/5 max-md:min-h-11 pointer-coarse:min-h-11 [&::-webkit-details-marker]:hidden active:bg-fg/10',
              item.disabled && 'cursor-not-allowed opacity-50 hover:bg-transparent',
            )}
          >
            {item.icon && <span className="text-mute">{item.icon}</span>}
            <span className="min-w-0 flex-1">{item.title}</span>
            {item.meta && <span className="text-xs font-normal text-mute">{item.meta}</span>}
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-4 shrink-0 text-mute transition-transform group-open:rotate-180"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m4 6 4 4 4-4" />
            </svg>
          </summary>
          <div className="px-3 pt-1 pb-3 text-sm">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
