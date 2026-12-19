/**
 * Nav.tsx: the two navigation patterns of Blue Design apps, a phone bottom bar and a tab strip.
 *
 * Context: an app has more sections than fit on a small screen. The shell offers two answers:
 * on a phone, a bottom bar with the most used items plus a "more" sheet for the rest; on a
 * desktop, a row of tabs (also called dock tabs) where the ones that do not fit move into an
 * overflow menu. Both come from one list of items, so the app defines its sections once.
 * What it implements: MobileNav (the pinned items as a bottom bar, with a sheet for the others),
 * Tabs (the tab strip, measured to decide which tabs fit, using visibleTabs from layout-math.ts),
 * and DockTabs, an alias of Tabs for the dock position.
 * Gotcha: only items marked pinned take a place in the bottom bar, up to maxBar of them.
 * Keyboard: the More sheet is a modal (focus moves in, Tab stays inside, Escape closes and focus returns
 * to More); tabs follow the ARIA tabs pattern (arrows, Home, End move focus and select); the overflow
 * menu takes arrows and Escape.
 */

const ITEMS = 'button:not([disabled])';

/** Next index for arrow, Home and End keys in a list of n, wrapping; null for other keys. */
export function rovingIndex(key: string, i: number, n: number, prev: string, next: string) {
  if (n === 0) return null;
  if (key === next) return (i + 1) % n;
  if (key === prev) return (i - 1 + n) % n;
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return null;
}

import { inertOutside } from '@blue-design/core/inert';
import { ChevronDown, MoreHorizontal, X } from 'lucide-react';
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useT } from './catalog';
import { type TabDef, visibleTabs } from './layout-math';
import { Btn } from './parts';
import './shell.css';

/** A count (e.g. 18 open tasks), a plain dot, or an alert dot/count in the danger colour. */
export interface NavBadge {
  count?: number;
  dot?: boolean;
  alert?: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  icon: ReactNode;
  /** Pinned items fill the bar; the rest go to the Plus sheet. */
  pinned?: boolean;
  badge?: NavBadge;
}

function hasBadge(b?: NavBadge): boolean {
  return !!b && (!!b.count || !!b.dot || !!b.alert);
}

/** Badge drawn over an icon; counts above 99 read 99+. Colour only, never a size change on active. */
function NavBadgeMark({ badge }: { badge?: NavBadge }) {
  if (!hasBadge(badge) || !badge) return null;
  const tone = badge.alert ? ' aps-badge-alert' : '';
  if (badge.count) {
    return <span className={`aps-badge${tone}`}>{badge.count > 99 ? '99+' : badge.count}</span>;
  }
  return <span className={`aps-badge-dot${tone}`} />;
}

/** Phone bottom bar: pinned items plus a Plus button opening a sheet with the rest. */
export function MobileNav({
  items,
  active,
  onSelect,
  maxBar = 4,
}: {
  items: readonly NavItem[];
  active: string;
  onSelect: (id: string) => void;
  maxBar?: number;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  // Set when closing should put focus back on More; done once the page is no longer inert.
  const refocusMore = useRef(false);
  const pinned = items.filter((i) => i.pinned).slice(0, maxBar);
  const rest = items.filter((i) => !pinned.includes(i));
  // The More button shows one dot for the hidden items: alert wins over a plain dot.
  const restBadge: NavBadge | undefined = rest.some((i) => i.badge?.alert)
    ? { dot: true, alert: true }
    : rest.some((i) => hasBadge(i.badge))
      ? { dot: true }
      : undefined;
  const pick = (id: string) => {
    setOpen(false);
    onSelect(id);
  };
  const close = () => {
    setOpen(false);
    refocusMore.current = true;
  };
  // Modal sheet: focus moves in on open, Escape closes from anywhere, Tab cycles inside.
  useEffect(() => {
    if (!open) return;
    sheetRef.current?.querySelector<HTMLElement>(ITEMS)?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        refocusMore.current = true;
      } else if (e.key === 'Tab' && sheetRef.current) {
        const all = [...sheetRef.current.querySelectorAll<HTMLElement>(ITEMS)];
        const first = all[0];
        const last = all[all.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  // The page behind leaves the accessibility tree too, not only the tab order.
  useEffect(() => {
    if (!open || !sheetRef.current) return;
    const restore = inertOutside(sheetRef.current);
    return () => {
      restore();
      // An inert element cannot take focus, so focus goes back only after the page is live again.
      if (refocusMore.current) moreRef.current?.focus();
      refocusMore.current = false;
    };
  }, [open]);
  return (
    <>
      <nav className="aps aps-mnav" aria-label={t('Menu.Nav.Label')}>
        {pinned.map((i) => (
          <button
            key={i.id}
            type="button"
            aria-current={i.id === active ? 'page' : undefined}
            onClick={() => pick(i.id)}
          >
            <span className="aps-mnav-icon">
              {i.icon}
              <NavBadgeMark badge={i.badge} />
            </span>
            {i.label}
          </button>
        ))}
        {rest.length > 0 && (
          <button
            ref={moreRef}
            type="button"
            aria-expanded={open}
            aria-haspopup="dialog"
            // The current page can live behind "More": the button then carries the active mark.
            aria-current={rest.some((i) => i.id === active) ? 'page' : undefined}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="aps-mnav-icon">
              <MoreHorizontal size={20} />
              {restBadge && <NavBadgeMark badge={restBadge} />}
            </span>
            {t('Menu.Nav.More.Label')}
          </button>
        )}
      </nav>
      {open && (
        // biome-ignore lint/a11y/useKeyWithClickEvents: the backdrop click is a mouse shortcut; Escape is handled on the document
        <div
          ref={sheetRef}
          className="aps aps-sheet"
          role="dialog"
          aria-modal="true"
          aria-label={t('Menu.Nav.More.Label')}
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <div>
            {rest.map((i) => (
              <Btn
                key={i.id}
                className="aps-sheet-item"
                icon={i.icon}
                label={i.label}
                active={i.id === active}
                onClick={() => pick(i.id)}
              />
            ))}
            <Btn
              className="aps-sheet-item aps-ghost"
              icon={<X size={18} />}
              label={t('Menu.Nav.Close.Label')}
              onClick={close}
            />
          </div>
        </div>
      )}
    </>
  );
}

export interface TabItem {
  id: string;
  label: string;
  icon: ReactNode;
  /** Collapse order: the highest number moves into the overflow menu first. */
  priority?: number;
  panel?: ReactNode;
}

/** Tab strip that moves low-priority tabs into a More menu when it runs out of room. */
export function Tabs({
  tabs,
  active,
  onSelect,
  label,
}: {
  tabs: readonly TabItem[];
  active: string;
  onSelect: (id: string) => void;
  label: string;
}) {
  const t = useT();
  const strip = useRef<HTMLDivElement>(null);
  const widths = useRef(new Map<string, number>());
  const [avail, setAvail] = useState(Number.POSITIVE_INFINITY);
  const [menu, setMenu] = useState(false);
  const base = useId();
  const moreRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const tabDomId = (id: string) => `${base}-tab-${id}`;
  const panelDomId = `${base}-panel`;

  useEffect(() => {
    if (menu) menuRef.current?.querySelector<HTMLElement>(ITEMS)?.focus();
  }, [menu]);

  useLayoutEffect(() => {
    const el = strip.current;
    if (!el) return;
    for (const b of el.querySelectorAll<HTMLElement>('[data-tab]')) {
      widths.current.set(b.dataset.tab as string, b.offsetWidth + 4);
    }
    const measure = () => setAvail(el.clientWidth - 8);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  });

  const defs: TabDef[] = tabs.map((x, i) => ({
    id: x.id,
    priority: x.priority ?? i,
    width: widths.current.get(x.id) ?? 110,
  }));
  const { visible, overflow } = visibleTabs(defs, avail, active);
  const onKey = (e: KeyboardEvent) => {
    const ids = visible;
    const k = rovingIndex(e.key, ids.indexOf(active), ids.length, 'ArrowLeft', 'ArrowRight');
    const to = k === null ? undefined : ids[k];
    if (!to) return;
    e.preventDefault();
    onSelect(to);
    // Focus follows the selection, otherwise it stays on a tab that is now tabIndex -1.
    strip.current?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(to)}"]`)?.focus();
  };
  const closeMenu = () => {
    setMenu(false);
    moreRef.current?.querySelector<HTMLElement>('button')?.focus();
  };
  const onMenuKey = (e: KeyboardEvent) => {
    const all = [...(menuRef.current?.querySelectorAll<HTMLElement>(ITEMS) ?? [])];
    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu();
      return;
    }
    const i = all.indexOf(document.activeElement as HTMLElement);
    const k = rovingIndex(e.key, i, all.length, 'ArrowUp', 'ArrowDown');
    if (k === null) return;
    e.preventDefault();
    all[k]?.focus();
  };
  const current = tabs.find((x) => x.id === active);
  return (
    <div className="aps">
      <div className="aps-tabbar">
        <div
          className="aps-tabs"
          role="tablist"
          aria-label={label}
          ref={strip}
          onKeyDown={onKey}
          style={{ position: 'relative' }}
        >
          {tabs.map((x) => (
            <Btn
              key={x.id}
              role="tab"
              id={tabDomId(x.id)}
              aria-controls={x.id === active && x.panel ? panelDomId : undefined}
              data-tab={x.id}
              className="aps-tab aps-ghost"
              icon={x.icon}
              label={x.label}
              aria-selected={x.id === active}
              tabIndex={x.id === active ? 0 : -1}
              active={x.id === active}
              style={
                visible.includes(x.id)
                  ? undefined
                  : { position: 'absolute', visibility: 'hidden', pointerEvents: 'none' }
              }
              onClick={() => onSelect(x.id)}
            />
          ))}
        </div>
        {overflow.length > 0 && (
          <div ref={moreRef} style={{ display: 'contents' }}>
            <Btn
              className="aps-ghost"
              icon={<ChevronDown size={16} />}
              aria-label={t('Menu.Nav.More.Label')}
              aria-haspopup="menu"
              aria-expanded={menu}
              onClick={() => setMenu((v) => !v)}
            />
            {menu && (
              <div ref={menuRef} className="aps-menu" role="menu" onKeyDown={onMenuKey}>
                {overflow.map((id) => {
                  const x = tabs.find((tab) => tab.id === id);
                  return (
                    x && (
                      <Btn
                        key={id}
                        role="menuitem"
                        className="aps-ghost"
                        icon={x.icon}
                        label={x.label}
                        tabIndex={-1}
                        onClick={() => {
                          setMenu(false);
                          onSelect(id);
                        }}
                      />
                    )
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
      {current?.panel && (
        <div
          role="tabpanel"
          id={panelDomId}
          aria-labelledby={tabDomId(current.id)}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a tab panel is focusable so Tab reaches its content from the tab
          tabIndex={0}
        >
          {current.panel}
        </div>
      )}
    </div>
  );
}

/** Same tabs, tuned for the bottom dock (smaller strip, panel scrolls). */
export const DockTabs = Tabs;
