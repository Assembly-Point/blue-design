/**
 * SearchBox.tsx: the one search field used in lists, palettes and panels across Blue Design
 *
 * Context: every list that can be filtered (the palette, the roadmap, the wiki, the command panels)
 * needs a search field that looks and behaves the same. Rather than each screen styling its own
 * input, they all use this one, which already meets the touch and mobile rules of the design system.
 * What it implements: a controlled input (value and onChange) with a search icon, a placeholder
 * taken from the translated catalog when none is given, and a clear button that appears once the
 * field has text. It is 44 px tall, with 16 px text so iOS does not zoom the page when focused.
 * Every change of the text is also reported to analytics (trackSearch), so the dashboard can show what people
 * search for in each app. Gotcha: it is controlled, so the parent owns the value. Pass onKeyDown to handle arrow keys or
 * Enter in a palette-style list.
 */
import { Search, X } from 'lucide-react';
import { type KeyboardEvent, type Ref, useEffect } from 'react';
import { type Lang, msg, useLang } from './i18n';
import { trackSearch } from './searchTracking';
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
  /** Lets a table or grid focus the field (for example with the / key). */
  inputRef?: Ref<HTMLInputElement>;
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
  inputRef,
}: SearchBoxProps) {
  const current = useLang(lang);
  const ph = placeholder ?? msg('Commands.SearchBox.Search.Placeholder', current);
  // The text can change from the parent too (a link, a reset), so this follows the value, not the typing.
  useEffect(() => {
    trackSearch(value);
  }, [value]);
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
        ref={inputRef}
        data-search-box=""
        // biome-ignore lint/a11y/noAutofocus: opt-in by the caller
        autoFocus={autoFocus}
        type="search"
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
          aria-label={msg('Commands.SearchBox.Clear.Label', current)}
          title={msg('Commands.SearchBox.Clear.Tooltip', current)}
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
