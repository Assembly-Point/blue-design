import { useCallback, useEffect, useState } from 'react';
import { planWrite, readParam, withParam } from './urlState';

/**
 * useUrlState.ts: a string state that lives in one query parameter.
 *
 * Where it lives: packages/ui. Use it for any view state a link should restore (tab, filter,
 * search, open item). Reads the parameter on first render, so opening the URL restores the view;
 * writes with history.replaceState by default (no history spam while typing) and with pushState
 * when you pass `{ push: true }` to the setter (a committed choice Back should undo). The default
 * value is omitted from the URL. Back and Forward update the state through popstate.
 *
 * Opening a URL never changes stored settings: this hook only reads and writes the address bar.
 */
export function useUrlState(
  key: string,
  fallback = '',
): [string, (value: string, opts?: { push?: boolean }) => void] {
  const [value, setValue] = useState(() =>
    typeof location === 'undefined' ? fallback : readParam(location.search, key, fallback),
  );

  const set = useCallback(
    (next: string, opts?: { push?: boolean }) => {
      setValue(next);
      if (typeof location === 'undefined') return;
      const url = `${location.pathname}${withParam(location.search, key, next, fallback)}${location.hash}`;
      const current = `${location.pathname}${location.search}${location.hash}`;
      const plan = planWrite(current, url, opts?.push ? 'push' : 'replace');
      if (plan === 'push') history.pushState(history.state, '', url);
      else if (plan === 'replace') history.replaceState(history.state, '', url);
    },
    [key, fallback],
  );

  useEffect(() => {
    const onPop = () => setValue(readParam(location.search, key, fallback));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [key, fallback]);

  return [value, set];
}
