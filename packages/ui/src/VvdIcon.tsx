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
  const label = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true as const };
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
      {...label}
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
