/**
 * VvdIcon.tsx: draws an icon from the shared vvd-icons library.
 *
 * Where it lives: packages/ui. vvd-icons is the icon set shared with the other VVD
 * projects. Its dist/icons.json is copied here as vvd-icons.json, and this file turns each
 * entry into an inline SVG at render time (no icon font, no network request).
 *
 * What it gives you: <VvdIcon name="..." size={16} variant="outline" /> with names typed
 * from the JSON (VVD_ICON_NAMES lists them all). outline draws strokes only; filled uses
 * currentColor for the solid parts. Pass title for an accessible name, or leave it out for
 * decorative icons next to visible text.
 *
 * Worth knowing: the JSON is a copy, so when vvd-icons changes, copy the new icons.json
 * again or the new icons will not appear. Attributes are parsed with a small regex, so
 * keep the source JSON in the format it ships in.
 */
import { createElement } from 'react';
import icons from './vvd-icons.json';

/** Icon names from the shared vvd-icons library (copy of its dist/icons.json). */
export type VvdIconName = keyof typeof icons;

export const VVD_ICON_NAMES = Object.keys(icons) as VvdIconName[];

export interface VvdIconProps {
  name: VvdIconName;
  /** Pixel size, square. Defaults to 16 to match the text-sm line. */
  size?: number;
  /** outline: strokes only. filled: solid parts filled with currentColor. */
  variant?: 'outline' | 'filled';
  /** Accessible name. Omit for decorative icons next to visible text. */
  title?: string;
  className?: string;
}

type Element = [tag: string, attrs: string, role?: string];

const ATTR = /([\w-]+)="([^"]*)"/g;

function attrsOf(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of raw.matchAll(ATTR)) {
    out[(m[1] ?? '').replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = m[2] ?? '';
  }
  return out;
}

/** Renders a vvd-icons glyph inline so it inherits currentColor and the --ap-* theme. */
export function VvdIcon({ name, size = 16, variant = 'outline', title, className }: VvdIconProps) {
  const info = (icons as unknown as Record<string, { els: Element[] }>)[name];
  if (!info) return null;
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
      {info.els.map(([tag, raw, role], i) => {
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
