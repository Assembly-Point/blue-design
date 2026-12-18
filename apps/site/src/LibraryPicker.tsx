/**
 * LibraryPicker.tsx: the on/off switches for the libraries shown on the Comparisons page.
 *
 * Where it lives: apps/site/src, used by Comparisons.tsx. Pair.tsx and the demo sections read it.
 * Problem: four comparison blocks at once make the page long, and a reader may only care about one system.
 * What it does: a provider keeps the enabled set, mirrors it to `?libs=` in the URL, and hides rows and
 * sections of switched-off libraries. The picker is a row of toggle buttons.
 * Gotcha: with no provider (another page reuses a Pair), every row shows.
 */
import { cn } from '@blue-design/ui';
import { Check, Plus } from 'lucide-react';
import { createContext, type ReactNode, useCallback, useContext, useState } from 'react';
import {
  LIBRARIES,
  type LibraryId,
  libraryIdForName,
  parseLibraries,
  serializeLibraries,
} from './comparisonLibraries';
import { useLibraryPickerT } from './libraryPicker.i18n';

type Ctx = { on: ReadonlySet<LibraryId>; toggle: (id: LibraryId) => void };

const LibrariesContext = createContext<Ctx | null>(null);

export function LibrariesProvider({ children }: { children: ReactNode }) {
  const [on, setOn] = useState<Set<LibraryId>>(() => parseLibraries(window.location.search));

  const toggle = useCallback(
    (id: LibraryId) => {
      const next = new Set(on);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setOn(next);
      const url = new URL(window.location.href);
      const value = serializeLibraries(next);
      if (value === null) url.searchParams.delete('libs');
      else url.searchParams.set('libs', value);
      window.history.replaceState(null, '', url);
    },
    [on],
  );

  return <LibrariesContext.Provider value={{ on, toggle }}>{children}</LibrariesContext.Provider>;
}

function isOn(ctx: Ctx | null, name: string): boolean {
  const id = libraryIdForName(name);
  if (!ctx || !id) return true;
  return ctx.on.has(id);
}

/** True when the library with this display name is switched on. Unknown names are always on. */
export function useLibraryOn(name: string): boolean {
  return isOn(useContext(LibrariesContext), name);
}

/** Renders its children only while at least one of the named libraries is switched on. */
export function LibraryGate({ names, children }: { names: string[]; children: ReactNode }) {
  const ctx = useContext(LibrariesContext);
  if (!names.some((n) => isOn(ctx, n))) return null;
  return <>{children}</>;
}

export function LibraryPicker() {
  const ctx = useContext(LibrariesContext);
  const t = useLibraryPickerT();
  if (!ctx) return null;
  const none = ctx.on.size === 0;
  return (
    <div className="mb-6">
      <div
        role="group"
        aria-label={t('Site.LibraryPicker.Group.Label')}
        className="flex flex-wrap gap-2"
      >
        {LIBRARIES.map((lib) => {
          const active = ctx.on.has(lib.id);
          const Icon = active ? Check : Plus;
          return (
            <button
              key={lib.id}
              type="button"
              aria-pressed={active}
              onClick={() => ctx.toggle(lib.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors',
                active
                  ? 'border-acc text-acc hover:bg-panel'
                  : 'border-line text-mute hover:bg-panel',
              )}
            >
              <Icon size={14} aria-hidden="true" />
              {lib.name}
            </button>
          );
        })}
      </div>
      {none ? (
        <p className="m-0 mt-3 text-sm text-mute">{t('Site.LibraryPicker.None.Text')}</p>
      ) : null}
    </div>
  );
}
