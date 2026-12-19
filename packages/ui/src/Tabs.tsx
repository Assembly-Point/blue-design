/**
 * Tabs.tsx: a tab list (role="tablist") shared by every app, styled after Chakra's "line" Tabs:
 * a hairline under the row, the selected tab gets an accent underline.
 *
 * Where it lives: packages/ui. Controlled: the caller owns `value` (keep it in the URL) and
 * renders the panel, giving it `id={tabPanelId(id)}` and `role="tabpanel"`. Arrow keys, Home and
 * End move between tabs. Colour changes only on hover and press; the underline never moves the layout.
 */
import { type KeyboardEvent, type ReactNode, useRef } from 'react';
import { cn } from './cn';

export interface LineTabItem {
  id: string;
  /** Text, or text with a count badge. */
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface LineTabsProps {
  tabs: LineTabItem[];
  value: string;
  onChange: (id: string) => void;
  /** Accessible name of the tab list. Required. */
  label: string;
  className?: string;
}

export const tabId = (id: string) => `tab-${id}`;
export const tabPanelId = (id: string) => `tabpanel-${id}`;

export function LineTabs({ tabs, value, onChange, label, className }: LineTabsProps) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const enabled = tabs.filter((t) => !t.disabled);

  const onKeyDown = (e: KeyboardEvent) => {
    const i = enabled.findIndex((t) => t.id === value);
    const last = enabled.length - 1;
    const next =
      e.key === 'ArrowRight'
        ? (i + 1) % enabled.length
        : e.key === 'ArrowLeft'
          ? (i - 1 + enabled.length) % enabled.length
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : -1;
    if (next < 0) return;
    e.preventDefault();
    const t = enabled[next];
    if (!t) return;
    onChange(t.id);
    refs.current[t.id]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn(
        'flex max-w-full overflow-x-auto overflow-y-hidden bg-[linear-gradient(var(--color-line),var(--color-line))] bg-[length:100%_2px] bg-bottom bg-no-repeat',
        className,
      )}
    >
      {tabs.map((t) => {
        const selected = t.id === value;
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={tabId(t.id)}
            aria-selected={selected}
            // Only the open tab has a panel in the DOM, so only it points at one.
            aria-controls={selected ? tabPanelId(t.id) : undefined}
            tabIndex={selected ? 0 : -1}
            disabled={t.disabled}
            onClick={() => onChange(t.id)}
            className={cn(
              'inline-flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-4 py-2 text-sm font-semibold transition-colors',
              'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-acc',
              'disabled:cursor-not-allowed disabled:opacity-(--ap-disabled-opacity)',
              selected
                ? 'border-acc text-acc'
                : 'border-transparent text-mute hover:enabled:text-fg active:enabled:bg-fg/10',
            )}
          >
            {t.icon}
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
