/**
 * layout-math.ts: the sizing rules of the app shell, as plain functions with no React.
 *
 * Context: AppShell (Layout.tsx) and Nav.tsx need to decide how wide a sidebar is, when a widget is
 * compact, and which tabs fit on the bar. The decisions are here, so they behave the same everywhere
 * and can be tested with numbers alone.
 * What it implements: clamp (keeps a number inside a range, and treats NaN as the minimum),
 * sizeForWidth (compact or expanded, by a width threshold of 280 px by default), resizePanel (a
 * new size after a drag, kept inside min and max), and visibleTabs (splits tabs into those that fit
 * and those that overflow into a menu).
 * Gotcha: resizePanel works from the starting size plus the drag distance, so the caller must keep
 * the start size from the moment the drag began.
 */
export const clamp = (n: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));

export type WidgetSize = 'compact' | 'expanded';

/** A widget shows compact below `threshold` px of width, expanded at or above. */
export const sizeForWidth = (width: number, threshold = 280): WidgetSize =>
  width >= threshold ? 'expanded' : 'compact';

/** New panel size after a drag or keyboard resize, kept within [min, max]. */
export const resizePanel = (start: number, delta: number, min: number, max: number): number =>
  clamp(start + delta, min, max);

export interface TabDef {
  id: string;
  /** Lower collapses last. Tabs with the highest priority number collapse into the overflow first. */
  priority: number;
  width: number;
}

/**
 * Which tabs stay visible in `available` px. Collapses by priority (highest number first),
 * always keeping the active tab visible, then reserves `moreWidth` for the overflow button.
 * Returns ids in original order.
 */
export function visibleTabs(
  tabs: readonly TabDef[],
  available: number,
  activeId: string,
  moreWidth = 44,
): { visible: string[]; overflow: string[] } {
  const total = tabs.reduce((s, t) => s + t.width, 0);
  if (total <= available) return { visible: tabs.map((t) => t.id), overflow: [] };
  const budget = available - moreWidth;
  const order = [...tabs].sort((a, b) => a.priority - b.priority);
  const keep = new Set<string>();
  let used = 0;
  const active = tabs.find((t) => t.id === activeId);
  if (active) {
    keep.add(active.id);
    used += active.width;
  }
  for (const t of order) {
    if (keep.has(t.id)) continue;
    if (used + t.width <= budget) {
      keep.add(t.id);
      used += t.width;
    }
  }
  return {
    visible: tabs.filter((t) => keep.has(t.id)).map((t) => t.id),
    overflow: tabs.filter((t) => !keep.has(t.id)).map((t) => t.id),
  };
}
