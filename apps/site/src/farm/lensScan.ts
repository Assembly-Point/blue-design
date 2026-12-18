/**
 * lensScan.ts: pure helpers behind the design lens panel.
 *
 * Where it lives: apps/site/src/farm, used by LensButton.tsx and xray.tsx.
 * Problem: the lens panel must list every design-system component on the current page, and each entry must
 * link to the section of the Components page that documents it.
 * What it does: slugOf turns a component name into its anchor, groupNames counts names, scanDs reads the
 * [data-ds] frames under a root, isTypingTarget tells the X shortcut when to stay quiet.
 * Gotcha: kept free of React and the DOM globals so a plain test can drive it with a fake root.
 */

export interface LensItem {
  name: string;
  /** How many frames of this component are on the page. */
  count: number;
  /** Where the component is documented. */
  href: string;
}

/** The anchor of a component on the Components page: lowercase, words joined by hyphens. */
export const slugOf = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Names documented on the Elements page; every other component is documented on the Components page. */
const ELEMENT_NAMES = new Set([
  'Box',
  'Text',
  'Image',
  'Stack',
  'Grid',
  'Icon',
  'Circle',
  'Square',
  'Triangle',
]);

/** The page, under the app's base path, that documents a component. */
export const docPage = (name: string): '/elements' | '/components' =>
  ELEMENT_NAMES.has(name) ? '/elements' : '/components';

/** The documentation link of a component. */
export const docHref = (name: string): string => `/design${docPage(name)}#${slugOf(name)}`;

/** Counts names, drops empty ones, and sorts the result by name. */
export function groupNames(names: readonly (string | null | undefined)[]): LensItem[] {
  const counts = new Map<string, number>();
  for (const raw of names) {
    const name = raw?.trim();
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts]
    .map(([name, count]) => ({ name, count, href: docHref(name) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

interface Scannable {
  querySelectorAll(selector: string): ArrayLike<{ getAttribute(name: string): string | null }>;
}

/** Every component frame under a root, grouped by name. */
export function scanDs(root: Scannable): LensItem[] {
  return groupNames(
    Array.from(root.querySelectorAll('[data-ds]'), (el) => el.getAttribute('data-ds')),
  );
}

/** The total number of frames, for the badge on the button. */
export const totalFrames = (items: readonly LensItem[]): number =>
  items.reduce((sum, item) => sum + item.count, 0);

interface KeyLike {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  repeat?: boolean;
  target: unknown;
}

/** True when a key press is aimed at something the person is typing in. */
export function isTypingTarget(target: unknown): boolean {
  const el = target as { tagName?: string; isContentEditable?: boolean } | null;
  if (!el || typeof el.tagName !== 'string') return false;
  return el.isContentEditable === true || /^(input|textarea|select)$/i.test(el.tagName);
}

/** The plain X key, not typing, no modifier: flips the lens. */
export function isLensShortcut(e: KeyLike): boolean {
  if (e.key.toLowerCase() !== 'x' || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return false;
  return !isTypingTarget(e.target);
}
