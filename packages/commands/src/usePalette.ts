import { useEffect, useMemo, useState } from 'react';
import { rank } from './fuzzy';
import type { Lang } from './i18n';
import { type PaletteItem, type PaletteMode, type PaletteSource, parseQuery } from './logic';
import { orderByRecent } from './recents';

export interface PaletteProps {
  open: boolean;
  onClose: () => void;
  /** Synchronous items, usually from itemsFromRegistry(). */
  items: PaletteItem[];
  /** Extra sources, sync or async. A source with `mode` only runs behind that prefix. */
  sources?: PaletteSource[];
  /** Prefix modes: ">" commands, "/" pages and so on. */
  modes?: PaletteMode[];
  /** Scope chips. A chip filters items and sources by `group`/`scope`. */
  scopes?: string[];
  /** Ids run most recently, newest first. With an empty query these items are listed first. */
  recent?: string[];
  /** Last resort when nothing matches: return suggestions from an AI. */
  aiFallback?: (query: string, signal: AbortSignal) => Promise<PaletteItem[]>;
  lang?: Lang;
  placeholder?: string;
}

export interface Row {
  item: PaletteItem;
  indices: number[];
}

/** All palette behavior: parsing, ranking, async sources, AI fallback, keyboard and focus. */
export function usePalette(p: PaletteProps) {
  const [raw, setRawState] = useState('');
  const [scope, setScopeState] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const setRaw = (v: string) => {
    setRawState(v);
    setActive(0);
  };
  const setScope = (v: string | null) => {
    setScopeState(v);
    setActive(0);
  };
  const [asyncRows, setAsyncRows] = useState<PaletteItem[]>([]);
  const [aiRows, setAiRows] = useState<PaletteItem[]>([]);
  const [busy, setBusy] = useState(false);
  const { mode, query } = useMemo(() => parseQuery(raw, p.modes ?? []), [raw, p.modes]);

  const sources = useMemo(
    () =>
      (p.sources ?? []).filter(
        (s) => (s.mode ?? null) === (mode?.id ?? null) && (!scope || !s.scope || s.scope === scope),
      ),
    [p.sources, mode, scope],
  );

  useEffect(() => {
    const ctl = new AbortController();
    setAsyncRows([]);
    if (!sources.length) return setBusy(false);
    setBusy(true);
    const t = window.setTimeout(async () => {
      try {
        const lists = await Promise.all(
          sources.map((s) => Promise.resolve(s.search(query, ctl.signal)).catch(() => [])),
        );
        if (!ctl.signal.aborted) setAsyncRows(lists.flat());
      } finally {
        if (!ctl.signal.aborted) setBusy(false);
      }
    }, 120);
    return () => {
      ctl.abort();
      window.clearTimeout(t);
    };
  }, [sources, query]);

  const rows: Row[] = useMemo(() => {
    const scoped = mode ? [] : p.items.filter((i) => !scope || i.group === scope);
    const base = !query && p.recent?.length ? orderByRecent(scoped, p.recent) : scoped;
    const ranked = rank(
      base,
      query,
      (i) => i.label,
      (i) => i.keywords ?? [],
    )
      .slice(0, 50)
      .map((r) => ({ item: r.item, indices: r.indices }));
    const extra = asyncRows.map((item) => ({ item, indices: [] as number[] }));
    return [...ranked, ...extra];
  }, [p.items, p.recent, query, mode, scope, asyncRows]);

  useEffect(() => {
    const ctl = new AbortController();
    setAiRows([]);
    if (!p.aiFallback || !query || rows.length || busy) return;
    const t = window.setTimeout(() => {
      p.aiFallback?.(query, ctl.signal)
        .then((r) => !ctl.signal.aborted && setAiRows(r))
        .catch(() => {});
    }, 400);
    return () => {
      ctl.abort();
      window.clearTimeout(t);
    };
  }, [p.aiFallback, query, rows.length, busy]);

  const shown: Row[] = rows.length ? rows : aiRows.map((item) => ({ item, indices: [] }));
  useEffect(() => {
    if (!p.open) {
      setRawState('');
      setScopeState(null);
    }
  }, [p.open]);

  const run = (r?: Row) => {
    if (!r) return;
    p.onClose();
    r.item.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, shown.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(shown[active]);
    } else if (e.key === 'Tab' && p.scopes?.length) {
      e.preventDefault();
      const all = [null, ...p.scopes];
      const i = all.indexOf(scope);
      setScope(all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length] ?? null);
    }
  };
  return {
    raw,
    setRaw,
    mode,
    scope,
    setScope,
    active,
    setActive,
    shown,
    busy,
    run,
    onKeyDown,
    isAi: !rows.length && aiRows.length > 0,
  };
}
