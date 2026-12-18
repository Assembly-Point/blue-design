// Paged viewer, pure state. No DOM: Pager.tsx renders from these functions.
// Pages are 0 based. A viewer with no pages sits on page 0 and cannot move.

/** Keeps a page index inside 0..total-1 (0 when there are no pages). */
export function clampPage(page: number, total: number): number {
  if (total <= 0 || !Number.isFinite(page)) return 0;
  return Math.min(Math.max(Math.trunc(page), 0), total - 1);
}

export function nextPage(page: number, total: number): number {
  return clampPage(page + 1, total);
}

export function prevPage(page: number, total: number): number {
  return clampPage(page - 1, total);
}

export function firstPage(): number {
  return 0;
}

export function lastPage(total: number): number {
  return clampPage(total - 1, total);
}

export function canGoPrev(page: number, total: number): boolean {
  return clampPage(page, total) > 0;
}

export function canGoNext(page: number, total: number): boolean {
  return clampPage(page, total) < total - 1;
}

/** Maps a key to the page it asks for, or null when the key is not a pager key. */
export function pageForKey(key: string, page: number, total: number): number | null {
  switch (key) {
    case 'ArrowLeft':
    case 'PageUp':
      return prevPage(page, total);
    case 'ArrowRight':
    case 'PageDown':
      return nextPage(page, total);
    case 'Home':
      return firstPage();
    case 'End':
      return lastPage(total);
    default:
      return null;
  }
}
