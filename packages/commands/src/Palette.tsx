/**
 * Palette.tsx: the command palette (Ctrl+K): one search box that finds commands, pages and results
 *
 * Context: Blue Design apps let a power user jump anywhere without a mouse. The palette is that one
 * place: type to find a command, a page, or an item, with scope chips to narrow it and prefix
 * modes ("> " for commands, "/" for pages) to switch what is searched. It is one of the controls
 * the team compares on the gallery, so three looks are provided.
 * What it implements: usePalette holds the query, the active row, the mode and scope, the ranking
 * (fuzzy, via fuzzy.ts), the async sources and an optional AI fallback that only runs when nothing
 * matches. Three presentations share that logic: SpotlightPalette (a centred card),
 * TopBarPalette (a drop-down under the top bar) and SheetPalette (a bottom sheet for phones).
 * PaletteHost mounts the palette once, and openCommandPalette() opens it from anywhere.
 * Gotcha: each async search gets its own AbortController, so a slow answer for an old query is
 * dropped instead of overwriting the results for the one on screen.
 */
import { useEffect, useMemo, useState } from 'react';
import { msg, useLang } from './i18n';
import { Chips, ResultList, SearchField, Shell } from './PaletteParts';
import { loadRecent, recordRecent, saveRecent } from './recents';
import { panelStyle, T } from './tokens';
import { type PaletteProps, usePalette } from './usePalette';

export type { PaletteProps } from './usePalette';

/** Variant 1: centered spotlight card. */
export function SpotlightPalette(p: PaletteProps) {
  const lang = useLang(p.lang);
  const pal = usePalette(p);
  return (
    <Shell p={p} align="center">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={msg('Commands.Palette.Label', lang)}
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
        aria-label={msg('Commands.Palette.Label', lang)}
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
        aria-label={msg('Commands.Palette.Label', lang)}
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

const isDefaultPaletteKey = (e: KeyboardEvent) =>
  (e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k';

/** Palette with the global Ctrl/Cmd+K toggle (capture phase). Pass a variant id. */
export function PaletteHost({
  variant = 'spotlight',
  shortcut = isDefaultPaletteKey,
  ...p
}: Omit<PaletteProps, 'open' | 'onClose'> & {
  variant?: PaletteVariantId;
  /** Decides whether a key press toggles the palette. Read on each press, so it may read live settings. */
  shortcut?: (e: KeyboardEvent) => boolean;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (shortcut(e)) {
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
  }, [shortcut]);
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
