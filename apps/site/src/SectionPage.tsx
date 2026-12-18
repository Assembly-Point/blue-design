/**
 * SectionPage.tsx: the page a side panel folder opens when you click it.
 * It lists the folder's children as cards, so every folder is a real page with its own URL.
 */

import { useLocale } from '@blue-design/i18n';
import type { SidePanelNode } from '@blue-design/ui';
import { Link } from '@tanstack/react-router';
import { useSiteT } from './i18n';
import { navTree } from './nav';

const find = (nodes: SidePanelNode[], id: string): SidePanelNode | undefined => {
  for (const n of nodes) {
    if (n.id === id) return n;
    const hit = n.children && find(n.children, id);
    if (hit) return hit;
  }
};

export function SectionPage({ id }: { id: string }) {
  const t = useSiteT();
  const { locale } = useLocale();
  const node = find(navTree(t, locale === 'fr' ? 'fr' : 'en'), id);
  if (!node) return null;
  return (
    <>
      <h1 className="m-0 mb-6 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
        {node.label}
      </h1>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5">
        {node.children?.map((c) => {
          const cls =
            'flex items-center gap-3 rounded-blue-design border border-line bg-panel p-[18px] font-semibold text-fg no-underline hover:border-acc';
          const inner = (
            <>
              <span className="text-acc">{c.icon}</span>
              {c.label}
            </>
          );
          // A full /design/... address is another app (the builder): a plain anchor, because the router adds /design itself.
          return c.href?.startsWith('/design/') ? (
            <a key={c.id} href={c.href} className={cls}>
              {inner}
            </a>
          ) : (
            <Link key={c.id} to={c.href ?? '/'} className={cls}>
              {inner}
            </Link>
          );
        })}
      </div>
    </>
  );
}
