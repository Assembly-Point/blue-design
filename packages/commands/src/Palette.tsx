import { useEffect, useState } from 'react';
import { MSG, pick, useLang } from './i18n';
import { Chips, ResultList, SearchField, Shell } from './PaletteParts';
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
  const props = { ...p, open, onClose: () => setOpen(false) };
  return variant === 'topbar' ? (
    <TopBarPalette {...props} />
  ) : variant === 'sheet' ? (
    <SheetPalette {...props} />
  ) : (
    <SpotlightPalette {...props} />
  );
}
