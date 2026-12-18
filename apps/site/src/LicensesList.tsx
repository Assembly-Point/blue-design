/**
 * LicensesList.tsx: the table of third-party packages on /about/licenses.
 *
 * Where it lives: apps/site/src, shown under the licence notice in About.tsx.
 * Problem: the notices must match the packages really shipped, not a list someone typed.
 * What it does: reads /design/licenses.json, written by scripts/licenses.mjs at build time, and
 * shows name, version, licence and description. Each column sorts on click; the sort is kept in
 * the URL (?sort=name&dir=desc) so a shared link opens the same order.
 * Gotcha: the descriptions are long, so this is a plain table with wrapping cells, not the shared
 * DataTable, whose rows are a fixed 36 px and would crop them. The sort itself reuses sortRows.
 */
import { type Column, type SortState, sortRows } from '@blue-design/data';
import { SkeletonTable } from '@blue-design/ui';
import { useQuery } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { useState } from 'react';
import { useProjectT } from './catalog.project';
import { useSiteT } from './i18n';

type Pkg = { name: string; version: string; license: string; description: string };
type Licenses = { generated: string; count: number; packages: Pkg[] };

const COLUMNS: Column<Pkg>[] = [
  { id: 'name', header: 'Name', accessor: (p) => p.name, sortable: true },
  { id: 'version', header: 'Version', accessor: (p) => p.version, sortable: true },
  { id: 'license', header: 'License', accessor: (p) => p.license, sortable: true },
  { id: 'description', header: 'Description', accessor: (p) => p.description, sortable: true },
];

const LABEL_KEYS = {
  name: 'Site.About.Licenses.Col.Name',
  version: 'Site.About.Licenses.Col.Version',
  license: 'Site.About.Licenses.Col.License',
  description: 'Site.About.Licenses.Col.Description',
} as const;

/** Reads ?sort=<column>&dir=<asc|desc> so the order survives a reload or a shared link. */
function sortFromUrl(): SortState | null {
  if (typeof location === 'undefined') return null;
  const params = new URLSearchParams(location.search);
  const col = params.get('sort');
  if (!col || !COLUMNS.some((c) => c.id === col)) return null;
  return { col, dir: params.get('dir') === 'desc' ? 'desc' : 'asc' };
}

function writeSortToUrl(sort: SortState | null) {
  const url = new URL(location.href);
  if (sort) {
    url.searchParams.set('sort', sort.col);
    url.searchParams.set('dir', sort.dir);
  } else {
    url.searchParams.delete('sort');
    url.searchParams.delete('dir');
  }
  window.history.replaceState(null, '', url);
}

export function LicensesList() {
  const t = useSiteT();
  const farm = useProjectT();
  const [sort, setSort] = useState<SortState | null>(sortFromUrl);
  const q = useQuery({
    queryKey: ['licenses'],
    queryFn: async () => {
      const response = await fetch('/design/licenses.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`licenses ${response.status}`);
      return (await response.json()) as Licenses;
    },
    retry: false,
  });

  if (q.isPending)
    return <SkeletonTable rows={6} columns={4} label={t('Site.About.Licenses.Loading')} />;
  if (q.isError || !q.data) return <p className="text-mute">{t('Site.About.Licenses.Missing')}</p>;

  const { packages, generated } = q.data;
  const rows = sortRows(packages, COLUMNS, sort);

  const toggleSort = (col: string) => {
    const next: SortState =
      sort?.col === col ? { col, dir: sort.dir === 'asc' ? 'desc' : 'asc' } : { col, dir: 'asc' };
    setSort(next);
    writeSortToUrl(next);
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 text-sm text-mute">{farm('Site.Farm.Licenses.Lead')}</p>
      <p className="m-0 text-sm text-mute">
        {t('Site.About.Licenses.Count', { n: packages.length })} ·{' '}
        {t('Site.About.Licenses.Generated', { date: new Date(generated).toLocaleString() })}
      </p>
      <div className="overflow-x-auto rounded-blue-design border border-line">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-panel">
              {COLUMNS.map((col) => {
                const active = sort?.col === col.id;
                const aria = !active ? 'none' : sort?.dir === 'desc' ? 'descending' : 'ascending';
                const Icon = !active ? ArrowUpDown : sort?.dir === 'desc' ? ArrowDown : ArrowUp;
                return (
                  <th key={col.id} scope="col" aria-sort={aria} className="px-3 py-2 font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleSort(col.id)}
                      className="inline-flex items-center gap-1.5 rounded-blue-design bg-transparent p-0 font-semibold text-inherit"
                    >
                      {t(LABEL_KEYS[col.id as keyof typeof LABEL_KEYS])}
                      <Icon className="size-3.5 shrink-0 opacity-60" aria-hidden />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={`${p.name}@${p.version}`} className="border-t border-line align-top">
                <td className="break-all px-3 py-1.5 font-mono">{p.name}</td>
                <td className="px-3 py-1.5 font-mono text-mute">{p.version}</td>
                <td className="px-3 py-1.5">{p.license}</td>
                <td className="min-w-56 px-3 py-1.5 text-mute">{p.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
