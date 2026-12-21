import { useEffect, useRef, useState } from 'react';

/**
 * useStaleResults.ts: keep the old results on screen while new ones load.
 *
 * Where it lives: packages/ui. Use it for instant search and any list that refetches as the
 * person types. Ported from vvd-photo-metadata, where blanking the list on every keystroke made it
 * flash. While `pending` is true, `shown` keeps the last settled value; `refreshing` turns true only
 * after `delayMs` (default 180), so an answer that arrives quickly never dims the list at all.
 *
 * Style the list with `aria-busy={refreshing}` and a colour-only dim (opacity); never move or
 * resize rows, and do not animate the dim when motion is reduced.
 */
export function useStaleResults<T>(
  value: T,
  pending: boolean,
  delayMs = 180,
): { shown: T; refreshing: boolean } {
  const [shown, setShown] = useState(value);
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(value);
  latest.current = value;

  useEffect(() => {
    if (!pending) {
      setShown(latest.current);
      setRefreshing(false);
      return;
    }
    const id = setTimeout(() => setRefreshing(true), delayMs);
    return () => clearTimeout(id);
  }, [pending, delayMs]);

  // A settled value that changes while nothing is pending is shown at once.
  useEffect(() => {
    if (!pending) setShown(value);
  }, [value, pending]);

  return { shown, refreshing };
}
