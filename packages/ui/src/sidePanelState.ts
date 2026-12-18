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
 * width rules (180 to 440 px, default 256, rail 56), and clampWidth() enforces them.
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
}

export interface PanelState {
  /** Width in px. */
  width: number;
  collapsed: boolean;
  /** Ids of sections folded shut (panels that start open). */
  closed: string[];
  /** Ids of sections unfolded (panels that start folded, see `defaultClosed`). */
  opened: string[];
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
  closed: [],
  opened: [],
  hidden: [],
  order: {},
};

export const clampWidth = (n: number) => Math.min(PANEL_LIMITS.max, Math.max(PANEL_LIMITS.min, n));

function load(id: string): PanelState {
  try {
    const raw = panelKey.at(id).get();
    if (!raw) return EMPTY;
    return {
      width: clampWidth(Number(raw.width) || PANEL_LIMITS.default),
      collapsed: !!raw.collapsed,
      closed: Array.isArray(raw.closed) ? raw.closed : [],
      opened: Array.isArray(raw.opened) ? raw.opened : [],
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
