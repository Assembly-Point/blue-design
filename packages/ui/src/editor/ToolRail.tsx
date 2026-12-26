/**
 * ToolRail.tsx: the vertical tool palette on the left edge of an editor canvas, and ToolOptionsBar,
 * the strip that holds the options of the current tool.
 *
 * Where it lives: packages/ui/src/editor, ported from the Card Studio 3D view. The rail is 40 px wide,
 * a card floating on the canvas; the caller positions it (usually absolute, left 14 px). Hover and the
 * active tool change colour only, never size.
 *
 * Behaviour: a group slot shows its last used tool and a corner triangle; click selects it, a second
 * click or a right click opens the list; an outside press or Escape closes it.
 */
import { Fragment, type ReactNode, useEffect, useRef, useState } from 'react';
import { useUiT } from '../catalog';
import { cn } from '../cn';
import { isGroup, pressGroup, type RailItem, slotTool } from './tool-rail-model';

const RAIL_CARD =
  'flex w-10 flex-col items-center gap-0.5 rounded-blue-design border border-line bg-panel/90 py-1 backdrop-blur-sm';
const SLOT =
  'relative grid size-8 cursor-pointer place-items-center rounded-blue-design-sm border-0 p-0 [&_svg]:size-[18px]';
const SLOT_IDLE = 'bg-transparent text-mute hover:bg-fg/5 hover:text-fg active:bg-fg/10';
const SLOT_ON = 'bg-acc/15 text-[var(--ap-selected-ink,var(--ap-accent))]';

export interface ToolRailProps {
  items: readonly RailItem<ReactNode>[];
  activeId: string;
  onSelect: (id: string) => void;
  /** A second card under the tools, for settings of the next thing drawn (modes, colour). */
  footer?: ReactNode;
  label?: string;
  className?: string;
}

export function ToolRail({ items, activeId, onSelect, footer, label, className }: ToolRailProps) {
  const t = useUiT();
  const rootRef = useRef<HTMLDivElement>(null);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [remembered, setRemembered] = useState<ReadonlyMap<string, string>>(new Map());

  // Keep each group on the tool last used from it, however it was picked (rail, key or app code).
  useEffect(() => {
    const group = items.filter(isGroup).find((g) => g.tools.some((tool) => tool.id === activeId));
    if (group) setRemembered((previous) => new Map(previous).set(group.id, activeId));
  }, [activeId, items]);

  useEffect(() => {
    if (!openGroup) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent) {
        if (event.key === 'Escape') setOpenGroup(null);
      } else if (!rootRef.current?.contains(event.target as Node)) setOpenGroup(null);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [openGroup]);

  const pick = (id: string) => {
    setOpenGroup(null);
    onSelect(id);
  };
  const title = (text: string, shortcut?: string) => (shortcut ? `${text} (${shortcut})` : text);

  return (
    <div
      ref={rootRef}
      role="toolbar"
      aria-label={label ?? t('Ui.ToolRail.Label')}
      aria-orientation="vertical"
      className={cn('flex flex-col items-center justify-between gap-2', className)}
    >
      <div className={RAIL_CARD}>
        {items.map((item) => {
          if ('separator' in item) {
            return <hr key={item.id} className="my-0.5 w-6 border-0 border-t border-line" />;
          }
          if (!isGroup(item)) {
            const on = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                title={title(item.label, item.shortcut)}
                aria-pressed={on}
                onClick={() => pick(item.id)}
                className={cn(SLOT, on ? SLOT_ON : SLOT_IDLE)}
              >
                {item.icon}
              </button>
            );
          }
          const shown = slotTool(item, activeId, remembered);
          const on = item.tools.some((tool) => tool.id === activeId);
          const open = openGroup === item.id;
          return (
            <Fragment key={item.id}>
              <div className="relative">
                <button
                  type="button"
                  aria-label={item.label}
                  aria-haspopup="menu"
                  aria-expanded={open}
                  title={shown && title(shown.label, shown.shortcut)}
                  onClick={() => {
                    const action = pressGroup(item, activeId, open);
                    if (action === 'select' && shown) pick(shown.id);
                    else setOpenGroup(action === 'open' ? item.id : null);
                  }}
                  onContextMenu={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setOpenGroup(item.id);
                  }}
                  className={cn(SLOT, on ? SLOT_ON : SLOT_IDLE)}
                >
                  {shown?.icon}
                  <span
                    aria-hidden
                    className="absolute right-[3px] bottom-[3px] size-0 border-b-[5px] border-l-[5px] border-b-current border-l-transparent"
                  />
                </button>
                {open && (
                  <div
                    role="menu"
                    className="absolute top-0 left-[38px] z-20 min-w-[190px] rounded-blue-design border border-line bg-panel p-1 shadow-ap-lg"
                  >
                    {item.tools.map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        role="menuitem"
                        onClick={() => pick(tool.id)}
                        className={cn(
                          'flex w-full cursor-pointer items-center gap-2 rounded-blue-design-sm border-0 px-2 py-1.5 text-left text-sm [&_svg]:size-[18px]',
                          tool.id === activeId
                            ? SLOT_ON
                            : 'bg-transparent text-fg hover:bg-fg/5 active:bg-fg/10',
                        )}
                      >
                        {tool.icon}
                        <span>{tool.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </Fragment>
          );
        })}
      </div>
      {footer && <div className={RAIL_CARD}>{footer}</div>}
    </div>
  );
}

export interface ToolOptionsBarProps {
  /** Accessible name, usually the current tool. */
  label: string;
  children: ReactNode;
  className?: string;
}

/** The options of the current tool, one wrapping row above or over the canvas. */
export function ToolOptionsBar({ label, children, className }: ToolOptionsBarProps) {
  return (
    <div
      role="toolbar"
      aria-label={label}
      className={cn(
        'flex flex-wrap items-center gap-2 rounded-blue-design border border-line bg-panel/90 px-2 py-1 text-sm text-fg backdrop-blur-sm',
        className,
      )}
    >
      {children}
    </div>
  );
}
