import { Search, X } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import { type Lang, MSG, pick, useLang } from './i18n';
import { font, T } from './tokens';

export interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Accessible name; defaults to the search placeholder. */
  label?: string;
  autoFocus?: boolean;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  lang?: Lang;
}

/**
 * Themed search field for lists and palettes. Uses --ap-* tokens, a 44px touch
 * target, 16px text (no iOS zoom) and a clear button that appears when filled.
 */
export function SearchBox({
  value,
  onChange,
  placeholder,
  label,
  autoFocus,
  onKeyDown,
  lang,
}: SearchBoxProps) {
  const current = useLang(lang);
  const ph = placeholder ?? pick(MSG.search, current);
  return (
    <div
      style={{
        ...font,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        minHeight: 44,
        padding: '0 10px',
        background: T.bg,
        color: T.fg,
        border: `1px solid ${T.line}`,
        borderRadius: T.radiusSm,
      }}
    >
      <Search size={18} aria-hidden style={{ color: T.mute, flex: 'none' }} />
      <input
        // biome-ignore lint/a11y/noAutofocus: opt-in by the caller
        autoFocus={autoFocus}
        type="search"
        role="searchbox"
        aria-label={label ?? ph}
        placeholder={ph}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        style={{
          ...font,
          flex: 1,
          minWidth: 0,
          height: 42,
          border: 0,
          outline: 0,
          background: 'transparent',
          color: T.fg,
          fontSize: 16,
        }}
      />
      {value && (
        <button
          type="button"
          aria-label={pick(MSG.clearSearch, current)}
          title={pick(MSG.clearSearch, current)}
          onClick={() => onChange('')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 32,
            height: 32,
            flex: 'none',
            border: 0,
            borderRadius: T.radiusSm,
            background: 'transparent',
            color: T.mute,
            cursor: 'pointer',
          }}
        >
          <X size={16} aria-hidden />
        </button>
      )}
    </div>
  );
}
