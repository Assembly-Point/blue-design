/**
 * loadPhase.ts: decides what a view shows while its data loads, and keeps old content on refresh.
 *
 * Where it lives: packages/ui. Views that read server data (TanStack Query, fetch, a store) use this
 * so every app follows the same rule: skeleton until the first content, the old content while a
 * refresh runs, an error only when there is nothing to show.
 *
 * What it gives you: resolveLoadPhase (a pure function, tested on its own), useLastValue (keeps the
 * last defined value, for sources that are not query hooks), and the LoadPhase type.
 *
 * Worth knowing: a failed refresh never hides content the user already sees. The error shows only
 * when there is no content at all.
 */
import { useRef } from 'react';

export type LoadPhase = 'loading' | 'error' | 'refreshing' | 'ready';

export interface LoadState {
  /** True when a value is available to show, from this load or an earlier one. */
  hasData: boolean;
  /** True while the first load is still running (no data yet). */
  isPending?: boolean;
  /** True when the latest load failed. */
  isError?: boolean;
  /** True while a refresh runs, with or without content on screen. */
  isFetching?: boolean;
}

/**
 * The phase to show. Content always wins over loading and error once it exists; a refresh over
 * content is "refreshing" so the view can dim slightly and keep every row where it is.
 */
export function resolveLoadPhase({ hasData, isError, isFetching }: LoadState): LoadPhase {
  if (hasData) return isFetching ? 'refreshing' : 'ready';
  if (isError) return 'error';
  return 'loading';
}

/**
 * Returns the value, or the last defined value when the source has none right now (for example
 * while a new key loads). The ref is written during render on purpose: the value is pure data.
 */
export function useLastValue<T>(value: T | undefined): T | undefined {
  const last = useRef<T | undefined>(undefined);
  if (value !== undefined) last.current = value;
  return value ?? last.current;
}
