import { type RefObject, useLayoutEffect } from 'react';

/**
 * For a card that cannot scroll (a kiosk, a wall display): a row that does not fit in full is hidden
 * instead of drawn cut off. The first row always stays, so a card that is too short shows one cut
 * row rather than nothing.
 * `after` runs once the rows are settled (for example to hide a day heading whose rows are all hidden).
 * It runs again whenever `deps` change, when the card is resized, and once the web fonts have loaded,
 * so pass the card's data in `deps`.
 */
export function useFitRows<T extends HTMLElement>(
  ref: RefObject<T | null>,
  rowSelector: string,
  deps: readonly unknown[],
  after?: (root: T) => void,
) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const fit = () => {
      const rows = Array.from(root.querySelectorAll<HTMLElement>(rowSelector));
      for (const row of rows) row.hidden = false;
      const bottom = root.getBoundingClientRect().bottom;
      rows.forEach((row, index) => {
        // scrollHeight also counts content that spills out of the row (a two-line title in a short row).
        const rect = row.getBoundingClientRect();
        if (index > 0 && rect.top + Math.max(rect.height, row.scrollHeight) > bottom - 3) {
          row.hidden = true;
        }
      });
      after?.(root);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(root);
    // Web fonts change line breaks after the first paint: fit once more when they land.
    let live = true;
    void document.fonts?.ready.then(() => live && fit());
    return () => {
      live = false;
      observer.disconnect();
    };
    // biome-ignore lint/correctness/useExhaustiveDependencies: the caller lists what changes the rows
  }, deps);
}
