/**
 * LensButton.tsx: the toggle for the design lens and the list of components working on the current page.
 *
 * Where it lives: apps/site/src/farm, mounted by the menu footer and the phone header (no props needed).
 * Problem: the site shows the design system while using it, so a visitor needs one control that reveals which
 * component does what, and a way to jump from any of them to its documentation.
 * What it does: a pressed/unpressed button flips useXray(); with the lens on, a count button opens a small
 * panel that lists every [data-ds] frame found on the page (rescanned on route changes and DOM changes),
 * each linking to its section of the Components page. The X key flips the lens when nobody is typing.
 * Gotcha: several buttons can be mounted at once (menu and phone header), so the key listener is shared
 * and installed once; the panel is portalled to the body so no menu clips it.
 */
import { Button } from '@blue-design/ui';
import { BookOpen, ScanEye, X } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLensT } from './lens.i18n';
import { isLensShortcut, type LensItem, scanDs, totalFrames } from './lensScan';
import { toggleXray, useDocLink, useXray } from './xray';

let keyUsers = 0;
const onKey = (e: KeyboardEvent) => {
  if (!isLensShortcut(e)) return;
  e.preventDefault();
  toggleXray();
};

/** One document listener for any number of mounted buttons. */
function useLensShortcut() {
  useEffect(() => {
    if (keyUsers++ === 0) document.addEventListener('keydown', onKey);
    return () => {
      if (--keyUsers === 0) document.removeEventListener('keydown', onKey);
    };
  }, []);
}

const sameItems = (a: LensItem[], b: LensItem[]) =>
  a.length === b.length && a.every((x, i) => x.name === b[i]?.name && x.count === b[i]?.count);

/** The components on the page right now; rescans when the page changes while `active`. */
function useDsItems(active: boolean): LensItem[] {
  const [items, setItems] = useState<LensItem[]>([]);
  useEffect(() => {
    if (!active) return;
    let timer = 0;
    const scan = () => {
      const next = scanDs(document);
      setItems((prev) => (sameItems(prev, next) ? prev : next));
    };
    const soon = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(scan, 200);
    };
    scan();
    const watcher = new MutationObserver(soon);
    watcher.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.clearTimeout(timer);
      watcher.disconnect();
    };
  }, [active]);
  return items;
}

function Row({ item, onPick }: { item: LensItem; onPick: () => void }) {
  const t = useLensT();
  const link = useDocLink(item.name, onPick);
  return (
    <li>
      <a
        href={link.href}
        onClick={link.onClick}
        title={t('Site.Lens.Panel.Docs.Label', { name: item.name })}
        className="flex items-center gap-2 rounded-blue-design-sm px-2 py-1.5 text-sm text-fg no-underline hover:bg-acc/10 hover:text-acc focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-acc"
      >
        <BookOpen className="size-4 shrink-0 text-mute" aria-hidden />
        <span className="min-w-0 flex-1 break-words">{item.name}</span>
        {item.count > 1 ? (
          <span className="text-xs text-mute tabular-nums">
            {t('Site.Lens.Panel.Times', { count: item.count })}
          </span>
        ) : null}
      </a>
    </li>
  );
}

interface PanelProps {
  anchor: HTMLElement | null;
  items: LensItem[];
  onClose: () => void;
}

function Panel({ anchor, items, onClose }: PanelProps) {
  const t = useLensT();
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number }>({ left: 8 });

  // Placed from the button: below it in the top half of the screen, above it in the bottom half.
  const place = useCallback(() => {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    const width = Math.min(320, window.innerWidth - 16);
    const left = Math.max(8, Math.min(r.left, window.innerWidth - width - 8));
    setPos(
      r.top > window.innerHeight / 2
        ? { left, bottom: window.innerHeight - r.top + 8 }
        : { left, top: r.bottom + 8 },
    );
  }, [anchor]);
  useLayoutEffect(place, [place]);
  useEffect(() => {
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [place]);

  useEffect(() => {
    box.current?.focus();
    const away = (e: PointerEvent) => {
      const el = e.target as Node;
      if (!box.current?.contains(el) && !anchor?.contains(el)) onClose();
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      onClose();
      anchor?.focus();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [anchor, onClose]);

  return createPortal(
    <div
      ref={box}
      role="dialog"
      aria-label={t('Site.Lens.Panel.Title')}
      tabIndex={-1}
      style={{ ...pos, width: Math.min(320, window.innerWidth - 16) }}
      className="fixed z-[60] flex max-h-[min(26rem,60vh)] flex-col rounded-blue-design border border-line bg-panel text-fg shadow-xl outline-none"
    >
      <div className="flex items-start gap-2 border-b border-line p-3">
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-sm font-semibold">{t('Site.Lens.Panel.Title')}</h2>
          <p className="m-0 text-xs text-mute">
            {t('Site.Lens.Panel.Count', { components: items.length, frames: totalFrames(items) })}
          </p>
        </div>
        <Button
          variant="ghost"
          icon={<X className="size-4" />}
          aria-label={t('Site.Lens.Panel.Close.Label')}
          onClick={onClose}
        />
      </div>
      {items.length ? (
        <ul className="m-0 min-h-0 list-none overflow-y-auto p-1.5">
          {items.map((item) => (
            <Row key={item.name} item={item} onPick={onClose} />
          ))}
        </ul>
      ) : (
        <p className="m-0 p-4 text-sm text-mute">{t('Site.Lens.Panel.Empty')}</p>
      )}
    </div>,
    document.body,
  );
}

interface LensButtonProps {
  /** Icon only, for a tight header. The accessible name and tooltip stay. */
  compact?: boolean;
  className?: string;
}

export function LensButton({ compact = false, className }: LensButtonProps) {
  const t = useLensT();
  const [on, setOn] = useXray();
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null);
  useLensShortcut();
  const items = useDsItems(on || open);
  const close = useCallback(() => setOpen(false), []);
  // The list belongs to the lens: turning it off closes the list.
  useEffect(() => {
    if (!on) setOpen(false);
  }, [on]);

  return (
    <div ref={setAnchor} className={`flex items-center gap-1 ${className ?? ''}`}>
      <Button
        variant={compact ? 'ghost' : 'secondary'}
        pearl={on}
        icon={<ScanEye className="size-4" />}
        aria-pressed={on}
        aria-keyshortcuts="X"
        aria-label={compact ? t('Site.Lens.Button.Label') : undefined}
        title={t('Site.Lens.Button.Tooltip')}
        onClick={() => setOn()}
      >
        {compact ? undefined : t('Site.Lens.Button.Label')}
      </Button>
      {on ? (
        <Button
          variant="ghost"
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={t('Site.Lens.Panel.Open.Label', { count: totalFrames(items) })}
          title={t('Site.Lens.Panel.Title')}
          icon={<span className="tabular-nums">{totalFrames(items)}</span>}
          onClick={() => setOpen((v) => !v)}
        />
      ) : null}
      {on && open ? <Panel anchor={anchor} items={items} onClose={close} /> : null}
    </div>
  );
}
