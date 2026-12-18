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
 */
import { ChevronDown, MoreHorizontal, X } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useLayoutEffect, useRef, useState } from 'react';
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
            type="button"
            aria-expanded={open}
            aria-haspopup="dialog"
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
        <div
          className="aps aps-sheet"
          role="dialog"
          aria-modal="true"
          aria-label={t('Menu.Nav.More.Label')}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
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
              onClick={() => setOpen(false)}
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
    const i = ids.indexOf(active);
    const to =
      e.key === 'ArrowRight'
        ? ids[(i + 1) % ids.length]
        : e.key === 'ArrowLeft'
          ? ids[(i - 1 + ids.length) % ids.length]
          : null;
    if (to) {
      e.preventDefault();
      onSelect(to);
    }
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
          <>
            <Btn
              className="aps-ghost"
              icon={<ChevronDown size={16} />}
              aria-label={t('Menu.Nav.More.Label')}
              aria-expanded={menu}
              onClick={() => setMenu((v) => !v)}
            />
            {menu && (
              <div className="aps-menu" role="menu">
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
          </>
        )}
      </div>
      {current?.panel && <div role="tabpanel">{current.panel}</div>}
    </div>
  );
}

/** Same tabs, tuned for the bottom dock (smaller strip, panel scrolls). */
export const DockTabs = Tabs;
