/**
 * LicensesList.tsx: the table of third-party packages on /about/licenses.
 *
 * Where it lives: apps/site/src, shown under the licence notice in About.tsx.
 * Problem: the notices must match the packages really shipped, not a list someone typed.
 * What it does: reads /design/licenses.json, written by scripts/licenses.mjs at build time.
 * Sorting: click a column title to sort by it; click again to reverse. The choice is in the
 * URL (?sort=, ?dir=) so a link restores the same order.
 * Gotcha: when the file is missing (a dev build), it says so instead of showing an empty table.
 */
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useSiteT } from './i18n';

type Pkg = { name: string; version: string; license: string; description: string };
type Licenses = { generated: string; count: number; packages: Pkg[] };
type SortKey = 'name' | 'version' | 'license' | 'description';
type Direction = 'asc' | 'desc';

const SORT_KEYS: SortKey[] = ['name', 'version', 'license', 'description'];

function initialSort(): { key: SortKey; dir: Direction } {
  const params = new URLSearchParams(window.location.search);
  const key = SORT_KEYS.find((k) => k === params.get('sort')) ?? 'name';
  const dir: Direction = params.get('dir') === 'desc' ? 'desc' : 'asc';
  return { key, dir };
}

/** Sorts a copy of the list; ties fall back to the package name so the order is stable. */
export function sortPackages(packages: Pkg[], key: SortKey, dir: Direction): Pkg[] {
  const sign = dir === 'asc' ? 1 : -1;
  return [...packages].sort(
    (a, b) => sign * a[key].localeCompare(b[key]) || a.name.localeCompare(b.name),
  );
}

export function LicensesList() {
  const t = useSiteT();
  const [sort, setSort] = useState(initialSort);
  const q = useQuery({
    queryKey: ['licenses'],
    queryFn: async () => {
      const response = await fetch('/design/licenses.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`licenses ${response.status}`);
      return (await response.json()) as Licenses;
    },
    retry: false,
  });

  if (q.isPending) return <p className="text-mute">{t('Site.About.Licenses.Loading')}</p>;
  if (q.isError || !q.data) return <p className="text-mute">{t('Site.About.Licenses.Missing')}</p>;

  const { packages, generated } = q.data;
  const rows = sortPackages(packages, sort.key, sort.dir);

  const choose = (key: SortKey) => {
    const dir: Direction = sort.key === key && sort.dir === 'asc' ? 'desc' : 'asc';
    setSort({ key, dir });
    const url = new URL(window.location.href);
    url.searchParams.set('sort', key);
    url.searchParams.set('dir', dir);
    window.history.replaceState(window.history.state, '', url);
  };

  const header = (key: SortKey, label: string) => {
    const active = sort.key === key;
    const icon = active ? (sort.dir === 'asc' ? 'ti-arrow-up' : 'ti-arrow-down') : 'ti-arrows-sort';
    return (
      <th
        className="px-3 py-2 font-semibold"
        aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
      >
        <button
          type="button"
          onClick={() => choose(key)}
          className="inline-flex items-center gap-1 bg-transparent p-0 font-semibold text-inherit hover:underline"
        >
          {label}
          <i className={`ti ${icon} text-mute`} aria-hidden="true" />
        </button>
      </th>
    );
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 text-sm text-mute">
        {t('Site.About.Licenses.Count', { n: packages.length })} ·{' '}
        {t('Site.About.Licenses.Generated', { date: new Date(generated).toLocaleString() })}
      </p>
      <div className="overflow-x-auto rounded-blue-design border border-line">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="bg-panel">
              {header('name', t('Site.About.Licenses.Col.Name'))}
              {header('version', t('Site.About.Licenses.Col.Version'))}
              {header('license', t('Site.About.Licenses.Col.License'))}
              {header('description', t('Site.About.Licenses.Col.Description'))}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={`${p.name}@${p.version}`} className="border-t border-line">
                <td className="break-all px-3 py-1.5 font-mono">{p.name}</td>
                <td className="px-3 py-1.5 font-mono text-mute">{p.version}</td>
                <td className="px-3 py-1.5">{p.license}</td>
                <td className="min-w-[16rem] px-3 py-1.5 text-mute">{p.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
