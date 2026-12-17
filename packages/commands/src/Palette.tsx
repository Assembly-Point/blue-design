/**
 * Palette.tsx: the command palette (Ctrl+K): one search box that finds commands, pages and results
 *
 * Context: APDS apps let a power user jump anywhere without a mouse. The palette is that one
 * place: type to find a command, a page, or an item, with scope chips to narrow it and prefix
 * modes ("> " for commands, "/" for pages) to switch what is searched. It is one of the controls
 * the team compares on the gallery, so three looks are provided.
 * What it implements: usePalette holds the query, the active row, the mode and scope, the ranking
 * (fuzzy, via fuzzy.ts), the async sources and an optional AI fallback that only runs when nothing
 * matches. Three presentations share that logic: SpotlightPalette (a centred card), TopBarPalette
 * (a drop-down under the top bar) and SheetPalette (a bottom sheet for phones). PaletteHost mounts
 * the palette once, and openCommandPalette() opens it from anywhere.
 * Gotcha: each async search gets its own AbortController, so a slow answer for an old query is
 * dropped instead of overwriting the results for the one on screen.
 */
import { CornerDownLeft, Search, Sparkles, X } from 'lucide-react';
import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Kbd } from './ContextMenu';
import { highlightRuns, rank } from './fuzzy';
import { type Lang, MSG, pick, useLang } from './i18n';
import { type PaletteItem, type PaletteMode, type PaletteSource, parseQuery } from './logic';
import { loadRecent, orderByRecent, recordRecent, saveRecent } from './recents';
import { btnStyle, font, kbdStyle, overlayStyle, panelStyle, T } from './tokens';

export interface PaletteProps {
  open: boolean;
  onClose: () => void;
  /** Synchronous items, usually from itemsFromRegistry(). */
  items: PaletteItem[];
  /** Extra sources, sync or async. A source with `mode` only runs behind that prefix. */
  sources?: PaletteSource[];
  /** Prefix modes: ">" commands, "/" pages and so on. */
  modes?: PaletteMode[];
  /** Scope chips. A chip filters items and sources by `group`/`scope`. */
  scopes?: string[];
  /** Ids run most recently, newest first. With an empty query these items are listed first. */
  recent?: string[];
  /** Last resort when nothing matches: return suggestions from an AI. */
  aiFallback?: (query: string, signal: AbortSignal) => Promise<PaletteItem[]>;
  lang?: Lang;
  placeholder?: string;
}

interface Row {
  item: PaletteItem;
  indices: number[];
}

/** All palette behavior: parsing, ranking, async sources, AI fallback, keyboard and focus. */
function usePalette(p: PaletteProps) {
  const [raw, setRawState] = useState('');
  const [scope, setScopeState] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const setRaw = (v: string) => {
    setRawState(v);
    setActive(0);
  };
  const setScope = (v: string | null) => {
    setScopeState(v);
    setActive(0);
  };
  const [asyncRows, setAsyncRows] = useState<PaletteItem[]>([]);
  const [aiRows, setAiRows] = useState<PaletteItem[]>([]);
  const [busy, setBusy] = useState(false);
  const { mode, query } = useMemo(() => parseQuery(raw, p.modes ?? []), [raw, p.modes]);

  const sources = useMemo(
    () =>
      (p.sources ?? []).filter(
        (s) => (s.mode ?? null) === (mode?.id ?? null) && (!scope || !s.scope || s.scope === scope),
      ),
    [p.sources, mode, scope],
  );

  useEffect(() => {
    const ctl = new AbortController();
    setAsyncRows([]);
    if (!sources.length) return setBusy(false);
    setBusy(true);
    const t = window.setTimeout(async () => {
      try {
        const lists = await Promise.all(
          sources.map((s) => Promise.resolve(s.search(query, ctl.signal)).catch(() => [])),
        );
        if (!ctl.signal.aborted) setAsyncRows(lists.flat());
      } finally {
        if (!ctl.signal.aborted) setBusy(false);
      }
    }, 120);
    return () => {
      ctl.abort();
      window.clearTimeout(t);
    };
  }, [sources, query]);

  const rows: Row[] = useMemo(() => {
    const scoped = mode ? [] : p.items.filter((i) => !scope || i.group === scope);
    const base = !query && p.recent?.length ? orderByRecent(scoped, p.recent) : scoped;
    const ranked = rank(
      base,
      query,
      (i) => i.label,
      (i) => i.keywords ?? [],
    )
      .slice(0, 50)
      .map((r) => ({ item: r.item, indices: r.indices }));
    const extra = asyncRows.map((item) => ({ item, indices: [] as number[] }));
    return [...ranked, ...extra];
  }, [p.items, p.recent, query, mode, scope, asyncRows]);

  useEffect(() => {
    const ctl = new AbortController();
    setAiRows([]);
    if (!p.aiFallback || !query || rows.length || busy) return;
    const t = window.setTimeout(() => {
      p.aiFallback?.(query, ctl.signal)
        .then((r) => !ctl.signal.aborted && setAiRows(r))
        .catch(() => {});
    }, 400);
    return () => {
      ctl.abort();
      window.clearTimeout(t);
    };
  }, [p.aiFallback, query, rows.length, busy]);

  const shown: Row[] = rows.length ? rows : aiRows.map((item) => ({ item, indices: [] }));
  useEffect(() => {
    if (!p.open) {
      setRawState('');
      setScopeState(null);
    }
  }, [p.open]);

  const run = (r?: Row) => {
    if (!r) return;
    p.onClose();
    r.item.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, shown.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(shown[active]);
    } else if (e.key === 'Tab' && p.scopes?.length) {
      e.preventDefault();
      const all = [null, ...p.scopes];
      const i = all.indexOf(scope);
      setScope(all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length] ?? null);
    }
  };
  return {
    raw,
    setRaw,
    mode,
    scope,
    setScope,
    active,
    setActive,
    shown,
    busy,
    run,
    onKeyDown,
    isAi: !rows.length && aiRows.length > 0,
  };
}

function Highlighted({ text, indices }: { text: string; indices: number[] }) {
  return (
    <>
      {highlightRuns(text, indices).map(([chunk, on], i) =>
        on ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: runs are positional
          <mark key={i} style={{ background: 'transparent', color: T.acc, fontWeight: 700 }}>
            {chunk}
          </mark>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: runs are positional
          <span key={i}>{chunk}</span>
        ),
      )}
    </>
  );
}

function ResultList({
  pal,
  lang,
  dense,
}: {
  pal: ReturnType<typeof usePalette>;
  lang: Lang;
  dense?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector(`#apds-pal-${pal.active}`)?.scrollIntoView({ block: 'nearest' });
  }, [pal.active]);
  let last: string | undefined;
  return (
    <div
      ref={ref}
      id="apds-pal-list"
      role="listbox"
      style={{
        listStyle: 'none',
        margin: 0,
        padding: 4,
        overflowY: 'auto',
        maxHeight: 'min(60vh, 420px)',
      }}
    >
      {pal.busy && <div style={{ padding: 10, color: T.mute }}>{pick(MSG.searching, lang)}</div>}
      {!pal.busy && pal.shown.length === 0 && (
        <div style={{ padding: 12, color: T.mute }}>{pick(MSG.noMatch, lang)}</div>
      )}
      {pal.isAi && (
        <div
          style={{
            padding: '6px 10px',
            color: T.mute,
            fontSize: 12,
            display: 'flex',
            gap: 6,
            alignItems: 'center',
          }}
        >
          <Sparkles size={14} aria-hidden /> {pick(MSG.askAi, lang)}
        </div>
      )}
      {pal.shown.map((r, i) => {
        const head = r.item.group !== last ? r.item.group : undefined;
        last = r.item.group;
        const on = i === pal.active;
        return (
          <div key={r.item.id} role="presentation">
            {head && (
              <div
                style={{
                  padding: '8px 10px 2px',
                  color: T.mute,
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '.06em',
                }}
              >
                {head}
              </div>
            )}
            <div
              id={`apds-pal-${i}`}
              role="option"
              aria-selected={on}
              tabIndex={-1}
              onMouseMove={() => pal.setActive(i)}
              onClick={() => pal.run(r)}
              onKeyDown={undefined}
              style={{
                ...font,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                minHeight: dense ? 32 : 40,
                padding: '0 10px',
                borderRadius: 6,
                cursor: 'pointer',
                color: r.item.danger ? T.bad : T.fg,
                background: on ? `color-mix(in srgb, ${T.fg} 12%, transparent)` : 'transparent',
              }}
            >
              {r.item.icon && <r.item.icon size={16} aria-hidden style={{ flex: 'none' }} />}
              <span style={{ flex: 1, minWidth: 0 }}>
                <Highlighted text={r.item.label} indices={r.indices} />
                {r.item.hint && (
                  <span style={{ color: T.mute, marginLeft: 8, fontSize: 12 }}>{r.item.hint}</span>
                )}
              </span>
              {r.item.shortcut && <Kbd combo={r.item.shortcut} />}
              {on && <CornerDownLeft size={14} aria-hidden style={{ color: T.mute }} />}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Chips({
  pal,
  p,
  lang,
}: {
  pal: ReturnType<typeof usePalette>;
  p: PaletteProps;
  lang: Lang;
}) {
  if (!p.scopes?.length && !p.modes?.length) return null;
  const chip = (on: boolean): CSSProperties => ({
    ...btnStyle,
    minHeight: 28,
    padding: '0 10px',
    fontSize: 12,
    borderRadius: 14,
    background: on ? T.acc : 'transparent',
    color: on ? T.accFg : T.fg,
  });
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: '6px 8px' }}>
      {p.scopes?.length ? (
        <>
          <button type="button" style={chip(pal.scope === null)} onClick={() => pal.setScope(null)}>
            {pick(MSG.all, lang)}
          </button>
          {p.scopes.map((s) => (
            <button
              key={s}
              type="button"
              style={chip(pal.scope === s)}
              onClick={() => pal.setScope(s)}
            >
              {s}
            </button>
          ))}
        </>
      ) : null}
      {p.modes?.map((m) => (
        <button
          key={m.id}
          type="button"
          style={chip(pal.mode?.id === m.id)}
          onClick={() => pal.setRaw(m.prefix)}
        >
          <m.icon size={14} aria-hidden />
          <kbd style={{ ...kbdStyle, border: 0, background: 'transparent', color: 'inherit' }}>
            {m.prefix}
          </kbd>
          {m.label}
        </button>
      ))}
    </div>
  );
}

function SearchField({
  pal,
  p,
  lang,
}: {
  pal: ReturnType<typeof usePalette>;
  p: PaletteProps;
  lang: Lang;
}) {
  const ph = p.placeholder ?? pick(MSG.search, lang);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '0 12px',
        borderBottom: `1px solid ${T.line}`,
      }}
    >
      {pal.mode ? (
        <pal.mode.icon size={18} aria-hidden style={{ color: T.acc }} />
      ) : (
        <Search size={18} aria-hidden style={{ color: T.mute }} />
      )}
      <input
        // biome-ignore lint/a11y/noAutofocus: a palette exists to be typed in at once
        autoFocus
        role="combobox"
        aria-expanded
        aria-controls="apds-pal-list"
        aria-activedescendant={pal.shown.length ? `apds-pal-${pal.active}` : undefined}
        aria-label={ph}
        placeholder={ph}
        value={pal.raw}
        onChange={(e) => pal.setRaw(e.target.value)}
        onKeyDown={pal.onKeyDown}
        style={{
          ...font,
          flex: 1,
          minWidth: 0,
          height: 48,
          border: 0,
          outline: 0,
          background: 'transparent',
          color: T.fg,
          fontSize: 16,
        }}
      />
      <button
        type="button"
        aria-label={pick(MSG.close, lang)}
        onClick={p.onClose}
        style={{
          ...btnStyle,
          border: 0,
          background: 'transparent',
          padding: 0,
          width: 32,
          minHeight: 32,
          justifyContent: 'center',
        }}
      >
        <X size={16} aria-hidden />
      </button>
    </div>
  );
}

/** Esc closes, focus returns to the opener. */
function Shell({
  p,
  children,
  align,
}: {
  p: PaletteProps;
  children: ReactNode;
  align: 'center' | 'top' | 'bottom';
}) {
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!p.open) return;
    opener.current = document.activeElement as HTMLElement | null;
    return () => opener.current?.focus?.({ preventScroll: true });
  }, [p.open]);
  if (!p.open) return null;
  const pos: CSSProperties =
    align === 'center'
      ? { alignItems: 'center', justifyContent: 'center' }
      : align === 'top'
        ? { alignItems: 'flex-start', justifyContent: 'center' }
        : { alignItems: 'flex-end', justifyContent: 'center' };
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: backdrop click closes; Escape handled on the overlay
    <div
      role="presentation"
      style={{ ...overlayStyle, display: 'flex', ...pos }}
      onMouseDown={(e) => e.target === e.currentTarget && p.onClose()}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          p.onClose();
        }
      }}
    >
      {children}
    </div>
  );
}

/** Variant 1: centered spotlight card. */
export function SpotlightPalette(p: PaletteProps) {
  const lang = useLang(p.lang);
  const pal = usePalette(p);
  return (
    <Shell p={p} align="center">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={pick(MSG.search, lang)}
        style={{ ...panelStyle, width: 'min(560px, 94vw)', overflow: 'hidden' }}
      >
        <SearchField pal={pal} p={p} lang={lang} />
        <Chips pal={pal} p={p} lang={lang} />
        <ResultList pal={pal} lang={lang} />
      </div>
    </Shell>
  );
}

/** Variant 2: full-width command bar docked to the top, dense rows. */
export function TopBarPalette(p: PaletteProps) {
  const lang = useLang(p.lang);
  const pal = usePalette(p);
  return (
    <Shell p={p} align="top">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={pick(MSG.search, lang)}
        style={{
          ...panelStyle,
          width: 'min(900px, 100vw)',
          borderRadius: `0 0 ${T.radius} ${T.radius}`,
          borderTop: 0,
          overflow: 'hidden',
        }}
      >
        <SearchField pal={pal} p={p} lang={lang} />
        <Chips pal={pal} p={p} lang={lang} />
        <ResultList pal={pal} lang={lang} dense />
      </div>
    </Shell>
  );
}

/** Variant 3: bottom sheet for phones, big targets, chips scroll above the keyboard. */
export function SheetPalette(p: PaletteProps) {
  const lang = useLang(p.lang);
  const pal = usePalette(p);
  return (
    <Shell p={p} align="bottom">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={pick(MSG.search, lang)}
        style={{
          ...panelStyle,
          width: 'min(640px, 100vw)',
          height: 'min(78dvh, 640px)',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: `${T.radius} ${T.radius} 0 0`,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: 36,
            height: 4,
            borderRadius: 2,
            background: T.line,
            margin: '8px auto 0',
          }}
        />
        <Chips pal={pal} p={p} lang={lang} />
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <ResultList pal={pal} lang={lang} />
        </div>
        <SearchField pal={pal} p={p} lang={lang} />
      </div>
    </Shell>
  );
}

export type PaletteVariantId = 'spotlight' | 'topbar' | 'sheet';

const OPEN_EVENT = 'apds:open-palette';

/** Opens the palette from a button (phones have no Ctrl+K). Any mounted PaletteHost answers. */
export function openCommandPalette(): void {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/** Palette with the global Ctrl/Cmd+K toggle (capture phase). Pass a variant id. */
export function PaletteHost({
  variant = 'spotlight',
  ...p
}: Omit<PaletteProps, 'open' | 'onClose'> & { variant?: PaletteVariantId }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    document.addEventListener('keydown', on, true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      document.removeEventListener('keydown', on, true);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);
  // Every run is remembered (ids only), so the next empty palette lists it first.
  const [recent, setRecent] = useState<string[]>(loadRecent);
  const items = useMemo(
    () =>
      p.items.map((it) => ({
        ...it,
        run: () => {
          setRecent((r) => {
            const next = recordRecent(r, it.id);
            saveRecent(next);
            return next;
          });
          it.run();
        },
      })),
    [p.items],
  );
  const props = { ...p, items, recent, open, onClose: () => setOpen(false) };
  return variant === 'topbar' ? (
    <TopBarPalette {...props} />
  ) : variant === 'sheet' ? (
    <SheetPalette {...props} />
  ) : (
    <SpotlightPalette {...props} />
  );
}
