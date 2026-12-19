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
 * again or the new icons will not appear (and run volumeGlyphs.test.ts). A component that needs
 * only a few glyphs should use VvdGlyph with its own subset, so it does not pull the whole set.
 */
import { type VvdElement, VvdGlyph } from './VvdGlyph';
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

/** Renders a vvd-icons glyph inline so it inherits currentColor and the --ap-* theme. */
export function VvdIcon({ name, ...rest }: VvdIconProps) {
  const info = (icons as unknown as Record<string, { els: VvdElement[] }>)[name];
  if (!info) return null;
  return <VvdGlyph els={info.els} {...rest} />;
}
