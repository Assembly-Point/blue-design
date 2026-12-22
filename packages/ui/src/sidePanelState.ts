/**
 * sidePanelState.ts: the saved layout of a SidePanel (width, folds, hidden items, order).
 *
 * Where it lives: packages/ui, the state layer behind SidePanel.tsx. The panel is a tree of
 * links that every app can show. Each person can resize it, fold sections, hide items and
 * reorder them, and those choices must survive a reload.
 *
 * What it gives you: usePanelState(id) returns the saved state for one panel and its setters,
 * keyed by id, so two panels never share a layout. ordered() sorts sibling nodes by a saved
 * order list, and moveBefore() computes the new order after a drag. PANEL_LIMITS holds the
 * width rules (180 to 440 px, default 256, rail 72), and clampWidth() enforces them. resizeTo()
 * and keyResize() turn a drag or a key into a width, collapsing to the icon rail when dragged small.
 *
 * Which page is current is not saved: activeLeafId() finds the best matching leaf for a path and
 * trailIds() lists the sections above it, so the panel can open only the section that holds the page.
 *
 * Worth knowing: an id that changes loses the saved layout, so keep it stable. Items not in
 * the saved order keep their original position.
 */
import { registerKey } from '@blue-design/core/storage';
import { useCallback, useEffect, useState } from 'react';

export interface SidePanelNode {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** Router path or URL. Leaves only. */
  href?: string;
  /** A node with children is a collapsible section. */
  children?: SidePanelNode[];
  /** With children: a small caps caption over its items instead of a folder. It never folds. */
  heading?: boolean;
}

export interface PanelState {
  /** Width in px. */
  width: number;
  collapsed: boolean;
  /** Ids hidden by the person. */
  hidden: string[];
  /** Sibling order, keyed by parent id ('' for the root). */
  order: Record<string, string[]>;
}

export const PANEL_LIMITS = { min: 180, max: 440, default: 256, rail: 72 } as const;

const panelKey = registerKey<Partial<PanelState> | null>({
  key: 'apds.sidepanel.v1.',
  version: 1,
  label: 'Side panel layout',
  fallback: null,
  format: 'json',
  prefix: true,
});
const EMPTY: PanelState = {
  width: PANEL_LIMITS.default,
  collapsed: false,
  hidden: [],
  order: {},
};

export const clampWidth = (n: number) => Math.min(PANEL_LIMITS.max, Math.max(PANEL_LIMITS.min, n));

/** Below this dragged width (halfway from the minimum to the rail) the panel turns into icons. */
const SNAP = (PANEL_LIMITS.min + PANEL_LIMITS.rail) / 2;

/** The change for a divider dragged to `x` px. `from` is the width to reopen at after collapsing. */
export const resizeTo = (x: number, from: number): Partial<PanelState> =>
  x < SNAP ? { collapsed: true, width: from } : { collapsed: false, width: clampWidth(x) };

/** The change for a key pressed on the divider, or null when the key is not one of its own. */
export function keyResize(key: string, shift: boolean, s: PanelState): Partial<PanelState> | null {
  const step = shift ? 48 : 12;
  if (key === 'Home') return { collapsed: true };
  if (key === 'End') return { collapsed: false, width: PANEL_LIMITS.max };
  if (key === 'ArrowLeft') {
    if (s.collapsed || s.width <= PANEL_LIMITS.min) return { collapsed: true };
    return { width: clampWidth(s.width - step) };
  }
  if (key === 'ArrowRight') {
    return s.collapsed ? { collapsed: false } : { width: clampWidth(s.width + step) };
  }
  return null;
}

function load(id: string): PanelState {
  try {
    const raw = panelKey.at(id).get();
    if (!raw) return EMPTY;
    return {
      width: clampWidth(Number(raw.width) || PANEL_LIMITS.default),
      collapsed: !!raw.collapsed,
      hidden: Array.isArray(raw.hidden) ? raw.hidden : [],
      order: raw.order && typeof raw.order === 'object' ? raw.order : {},
    };
  } catch {
    return EMPTY;
  }
}

/** Panel layout remembered per id (shared storage layer). */
export function usePanelState(id: string) {
  const [state, setState] = useState<PanelState>(() => load(id));

  useEffect(() => {
    // Private mode or a full quota: the layout is kept for this session only.
    panelKey.at(id).set(state);
  }, [id, state]);

  const patch = useCallback((p: Partial<PanelState> | ((s: PanelState) => Partial<PanelState>)) => {
    setState((s) => ({ ...s, ...(typeof p === 'function' ? p(s) : p) }));
  }, []);
  const reset = useCallback(() => setState({ ...EMPTY, width: PANEL_LIMITS.default }), []);
  return { state, patch, reset };
}

/** Children in the person's order; ids they never ordered keep their original place at the end. */
export function ordered(nodes: SidePanelNode[], order: string[] | undefined): SidePanelNode[] {
  if (!order?.length) return nodes;
  const rank = (n: SidePanelNode) => {
    const i = order.indexOf(n.id);
    return i < 0 ? order.length : i;
  };
  return [...nodes].sort((a, b) => rank(a) - rank(b));
}

/** Move `id` to sit before `beforeId` (or last when null) among `siblings`. */
export function moveBefore(siblings: string[], id: string, beforeId: string | null): string[] {
  const rest = siblings.filter((s) => s !== id);
  const at = beforeId ? rest.indexOf(beforeId) : -1;
  rest.splice(at < 0 ? rest.length : at, 0, id);
  return rest;
}

const clean = (path: string): string => {
  const p = path
    .replace(/^\/design(?=\/|$)/, '')
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '');
  return p || '/';
};

/** Every leaf with a link, depth first. */
function leaves(nodes: readonly SidePanelNode[]): SidePanelNode[] {
  return nodes.flatMap((n) => (n.children ? leaves(n.children) : n.href ? [n] : []));
}

/**
 * The leaf that owns `current`: the longest link that is the path itself or one of its parents
 * (so /wiki/themes still lights up Wiki). The home link matches only the home page.
 */
export function activeLeafId(nodes: readonly SidePanelNode[], current: string | undefined) {
  if (current === undefined) return undefined;
  const here = clean(current);
  let best: SidePanelNode | undefined;
  for (const n of leaves(nodes)) {
    const href = n.href as string;
    if (href.startsWith('/design/')) continue;
    const hit = href === '/' ? here === '/' : here === href || here.startsWith(`${href}/`);
    if (hit && (!best || href.length > (best.href as string).length)) best = n;
  }
  return best?.id;
}

/** Ids of the sections above the leaf `leafId`, outermost first. */
export function trailIds(nodes: readonly SidePanelNode[], leafId: string | undefined): string[] {
  if (!leafId) return [];
  for (const n of nodes) {
    if (!n.children) continue;
    if (n.children.some((c) => c.id === leafId && !c.children)) return [n.id];
    const below = trailIds(n.children, leafId);
    if (below.length) return [n.id, ...below];
  }
  return [];
}
