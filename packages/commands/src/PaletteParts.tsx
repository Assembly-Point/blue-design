import { inertOutside } from '@blue-design/core/inert';
import { CornerDownLeft, Layers, Mic, Search, Sparkles, X } from 'lucide-react';
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { Kbd } from './ContextMenu';
import { highlightRuns } from './fuzzy';
import { type Lang, msg } from './i18n';
import { btnStyle, font, kbdStyle, overlayStyle, T } from './tokens';
import type { PaletteProps, usePalette } from './usePalette';
import { listenOnce, speechRecognition } from './voice';

type PaletteState = ReturnType<typeof usePalette>;

export function Highlighted({ text, indices }: { text: string; indices: number[] }) {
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

export function ResultList({
  pal,
  lang,
  dense,
}: {
  pal: PaletteState;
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
      {pal.busy && (
        <div style={{ padding: 10, color: T.mute }}>{msg('Commands.Palette.Loading', lang)}</div>
      )}
      {!pal.busy && pal.shown.length === 0 && (
        <div style={{ padding: 12, color: T.mute }}>{msg('Commands.Palette.Empty', lang)}</div>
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
          <Sparkles size={14} aria-hidden /> {msg('Commands.Palette.AskAi.Action', lang)}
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
              <span
                style={{
                  flex: 1,
                  minWidth: 0,
                  padding: '4px 0',
                  whiteSpace: 'normal',
                  overflowWrap: 'anywhere',
                }}
              >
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

export function Chips({ pal, p, lang }: { pal: PaletteState; p: PaletteProps; lang: Lang }) {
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
            <Layers size={12} aria-hidden />
            {msg('Commands.Palette.All.Label', lang)}
          </button>
          {p.scopes.map((s) => (
            <button
              key={s}
              type="button"
              style={chip(pal.scope === s)}
              onClick={() => pal.setScope(s)}
            >
              <Layers size={12} aria-hidden />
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

export function SearchField({ pal, p, lang }: { pal: PaletteState; p: PaletteProps; lang: Lang }) {
  const ph = p.placeholder ?? msg('Commands.Palette.Search.Placeholder', lang);
  const [listening, setListening] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const voiceSupported = speechRecognition() !== null;
  const toggleVoice = () => {
    if (listening) return stopRef.current?.();
    stopRef.current = listenOnce(
      lang === 'fr' ? 'fr-CA' : 'en-CA',
      (text) => pal.setRaw(text),
      () => setListening(false),
    );
    setListening(stopRef.current !== null);
  };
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
        // Always focused while the palette is open: the caret says so, and a box inside the bar looks broken.
        className="blue-design-bare"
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
      {voiceSupported && (
        <button
          type="button"
          aria-label={msg(
            listening ? 'Commands.Palette.Voice.Stop' : 'Commands.Palette.Voice.Start',
            lang,
          )}
          aria-pressed={listening}
          onClick={toggleVoice}
          style={{
            ...btnStyle,
            border: 0,
            background: 'transparent',
            padding: 0,
            width: 32,
            minHeight: 32,
            justifyContent: 'center',
            color: listening ? T.acc : T.mute,
          }}
        >
          <Mic size={16} aria-hidden />
        </button>
      )}
      <button
        type="button"
        aria-label={msg('Commands.Palette.Close.Label', lang)}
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
export function Shell({
  p,
  children,
  align,
}: {
  p: PaletteProps;
  children: ReactNode;
  align: 'center' | 'top' | 'bottom';
}) {
  const opener = useRef<HTMLElement | null>(null);
  const overlay = useRef<HTMLDivElement>(null);
  // Declared first so its cleanup runs first: focus cannot return to an inert opener.
  // The page behind leaves the accessibility tree too, not only the tab order.
  useEffect(() => {
    if (!p.open || !overlay.current) return;
    return inertOutside(overlay.current);
  }, [p.open]);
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
      ref={overlay}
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
