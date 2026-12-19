/**
 * VvdGlyph.tsx: draws one vvd-icons glyph from its element list, without loading the icon set.
 *
 * Where it lives: packages/ui. VvdIcon looks the glyph up in the full set (192 KB of JSON);
 * components that only ever need a few glyphs (VolumeIcon) pass their elements here instead,
 * so an app that shows a volume slider does not download every icon.
 * Gotcha: attributes are parsed with a small regex, so keep elements in the vvd-icons format.
 */
import { createElement } from 'react';

/** One SVG element as vvd-icons stores it: tag, raw attributes, and "s" for solid parts. */
export type VvdElement = [tag: string, attrs: string, role?: string];

export interface VvdGlyphProps {
  els: readonly VvdElement[];
  /** Pixel size, square. Defaults to 16 to match the text-sm line. */
  size?: number;
  /** outline: strokes only. filled: solid parts filled with currentColor. */
  variant?: 'outline' | 'filled';
  /** Accessible name. Omit for decorative icons next to visible text. */
  title?: string;
  className?: string;
}

const ATTR = /([\w-]+)="([^"]*)"/g;

function attrsOf(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of raw.matchAll(ATTR)) {
    out[(m[1] ?? '').replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = m[2] ?? '';
  }
  return out;
}

/** Renders a glyph inline so it inherits currentColor and the --ap-* theme. */
export function VvdGlyph({ els, size = 16, variant = 'outline', title, className }: VvdGlyphProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      focusable="false"
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      {els.map(([tag, raw, role], i) => {
        const solid = variant === 'filled' && role === 's';
        const props = {
          ...attrsOf(raw),
          ...(solid ? { fill: 'currentColor', stroke: 'none' } : {}),
        };
        // Tags come only from the vendored data (circle, path, rect, line, polyline, polygon).
        return createElement(tag, { ...props, key: i });
      })}
    </svg>
  );
}
