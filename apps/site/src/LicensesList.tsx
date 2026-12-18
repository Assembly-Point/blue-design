/**
 * LicensesList.tsx: the table of third-party packages on /about/licenses.
 *
 * Where it lives: apps/site/src, shown under the licence notice in About.tsx.
 * Problem: the notices must match the packages really shipped, not a list someone typed.
 * What it does: reads /design/licenses.json, written by scripts/licenses.mjs at build time.
 * Gotcha: when the file is missing (a dev build), it says so instead of showing an empty table.
 */

import { SkeletonTable } from '@blue-design/ui';
import { useQuery } from '@tanstack/react-query';
import { useSiteT } from './i18n';

type Pkg = { name: string; version: string; license: string };
type Licenses = { generated: string; count: number; packages: Pkg[] };

export function LicensesList() {
  const t = useSiteT();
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
    return <SkeletonTable rows={6} columns={3} label={t('Site.About.Licenses.Loading')} />;
  if (q.isError || !q.data) return <p className="text-mute">{t('Site.About.Licenses.Missing')}</p>;

  const { packages, generated } = q.data;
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
              <th className="px-3 py-2 font-semibold">{t('Site.About.Licenses.Col.Name')}</th>
              <th className="px-3 py-2 font-semibold">{t('Site.About.Licenses.Col.Version')}</th>
              <th className="px-3 py-2 font-semibold">{t('Site.About.Licenses.Col.License')}</th>
            </tr>
          </thead>
          <tbody>
            {packages.map((p) => (
              <tr key={`${p.name}@${p.version}`} className="border-t border-line">
                <td className="break-all px-3 py-1.5 font-mono">{p.name}</td>
                <td className="px-3 py-1.5 font-mono text-mute">{p.version}</td>
                <td className="px-3 py-1.5">{p.license}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
