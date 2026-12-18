/**
 * logic.ts: the pure rules behind menus and palettes (positioning, query parsing, item building)
 *
 * Context: the menus and the palette in packages/commands are drawn by React components, but the
 * decisions they make are plain logic: where a floating menu must sit so it stays on screen, which
 * mode a typed query belongs to ("> save" means command mode), and how registry commands become
 * menu or palette rows. Keeping that logic here, without React, lets it be unit tested.
 * What it implements: clampToViewport() moves a box inside the viewport by flipping it before
 * sliding it. parseQuery() splits a raw query into a palette mode (by its prefix) and the rest.
 * menuFromRegistry() turns a list of command ids into MenuItems, skipping unknown or unavailable
 * ids, and "-" becomes a separator. itemsFromRegistry() does the same for the palette, with each
 * command's French and English labels added as search keywords.
 * Gotcha: a menu group whose children are all unavailable is dropped, so you never see an empty submenu.
 */
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Lang } from './i18n';
import { type CommandContext, type CommandRegistry, labelOf } from './registry';

/** Keeps a w x h box at (x, y) fully inside the viewport, flipping before sliding. */
export function clampToViewport(
  x: number,
  y: number,
  w: number,
  h: number,
  vw: number,
  vh: number,
  margin = 8,
): { x: number; y: number } {
  let nx = x;
  let ny = y;
  if (nx + w + margin > vw) nx = x - w >= margin ? x - w : vw - w - margin;
  if (ny + h + margin > vh) ny = y - h >= margin ? y - h : vh - h - margin;
  return { x: Math.max(margin, nx), y: Math.max(margin, ny) };
}

export interface MenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  shortcut?: string;
  disabled?: boolean;
  danger?: boolean;
  separatorBefore?: boolean;
  /** Small title drawn above this row, to start a titled section (Card Studio's menu style). */
  heading?: string;
  children?: MenuItem[];
  run?: () => void;
}

/** Builds menu items from registry ids. Unknown or unavailable ids are skipped; "-" is a separator. */
export function menuFromRegistry(
  registry: CommandRegistry,
  ids: Array<string | { id: string; label: string; icon: LucideIcon; children: string[] }>,
  lang: Lang,
  ctx: CommandContext = {},
  shortcutOf: (id: string) => string | undefined = (id) => registry.get(id)?.shortcut,
): MenuItem[] {
  const out: MenuItem[] = [];
  let sep = false;
  const leaf = (id: string): MenuItem | null => {
    const c = registry.get(id);
    if (!c || (c.when && !c.when(ctx))) return null;
    return {
      id,
      label: labelOf(c, lang),
      icon: c.icon,
      shortcut: shortcutOf(id),
      danger: c.danger,
      run: () => c.run(ctx),
    };
  };
  for (const entry of ids) {
    if (entry === '-') {
      sep = true;
      continue;
    }
    let item: MenuItem | null;
    if (typeof entry === 'string') item = leaf(entry);
    else {
      const children = entry.children.map(leaf).filter((x): x is MenuItem => !!x);
      item = children.length
        ? { id: entry.id, label: entry.label, icon: entry.icon, children }
        : null;
    }
    if (!item) continue;
    if (sep && out.length) item.separatorBefore = true;
    sep = false;
    out.push(item);
  }
  return out;
}

export interface PaletteMode {
  id: string;
  /** Single character typed first, e.g. ">" */
  prefix: string;
  label: string;
  icon: LucideIcon;
}

/** Splits "> save" into the mode with prefix ">" and the remaining query. */
export function parseQuery(
  raw: string,
  modes: PaletteMode[],
): { mode: PaletteMode | null; query: string } {
  const m = modes.find((x) => raw.startsWith(x.prefix));
  if (!m) return { mode: null, query: raw.trim() };
  return { mode: m, query: raw.slice(m.prefix.length).trim() };
}

export interface PaletteItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  hint?: string;
  group?: string;
  shortcut?: string;
  keywords?: string[];
  danger?: boolean;
  run: () => void;
}

export interface PaletteSource {
  id: string;
  label: string;
  /** Mode prefix id this source belongs to; omit to show in the default mode. */
  mode?: string;
  scope?: string;
  /** Async sources get an AbortSignal, cancelled when the query changes. */
  search: (query: string, signal: AbortSignal) => Promise<PaletteItem[]> | PaletteItem[];
}

export function itemsFromRegistry(
  registry: CommandRegistry,
  lang: Lang,
  ctx: CommandContext,
  shortcutOf: (id: string) => string | undefined,
  scopes?: string[],
): PaletteItem[] {
  return registry.list(ctx, scopes).map((c) => ({
    id: c.id,
    label: labelOf(c, lang),
    icon: c.icon,
    group: c.scope,
    shortcut: shortcutOf(c.id),
    keywords: [...(c.keywords ?? []), c.label.fr, c.label.en],
    danger: c.danger,
    run: () => c.run(ctx),
  }));
}

export type { ReactNode };
