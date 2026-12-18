/**
 * crumbs.tsx: the trail above every wiki page, built from the same tree as the side panel.
 *
 * Where it lives: apps/site/src. Layout renders <SiteCrumbs> above the page outlet.
 * Problem: a page deep in the tree (Design, Layers, Elements) should show where it lives, with one
 * click back to each place, without a second list of pages that could drift from the menus.
 * What it does: siteTrail walks the navTree to the page and returns the places above it, ending at the
 * page's parent because each page shows its own title. A page that is not in the tree (a blog post, the
 * developer tools) takes the trail of its nearest parent path, which then includes that parent.
 * Gotcha: add a page to NAV or navTree (nav.tsx), not here. Pages with no parent show no trail.
 */
import { Breadcrumbs, type Crumb, findTrail, type SidePanelNode } from '@blue-design/ui';
import { Link } from '@tanstack/react-router';

const clean = (path: string): string => {
  const p = path.replace(/^\/design(?=\/|$)/, '').replace(/\/+$/, '');
  return p || '/';
};

/** The places above the page at `path`, outermost first, as breadcrumbs. */
export function siteTrail(tree: readonly SidePanelNode[], path: string): Crumb[] {
  const here = clean(path);
  // The dashboard is the front door: no trail above it.
  if (here === '/') return [];
  const toCrumbs = (nodes: SidePanelNode[]): Crumb[] =>
    nodes.map((n) => ({ id: n.id, label: n.label, href: n.href, icon: n.icon }));
  const exact = findTrail(tree, (n) => n.href === here);
  if (exact.length) return toCrumbs(exact.slice(0, -1));
  // Not in the tree: climb the URL until a known page or folder (/settings is the folder /section/settings).
  const parts = here.split('/').filter(Boolean);
  for (let i = parts.length - 1; i > 0; i--) {
    const parent = `/${parts.slice(0, i).join('/')}`;
    const hit = findTrail(tree, (n) => n.href === parent || n.href === `/section${parent}`);
    if (hit.length) return toCrumbs(hit);
  }
  return [];
}

/** The trail above the page, one line; nothing on a page with no parent. */
export function SiteCrumbs({ tree, path }: { tree: readonly SidePanelNode[]; path: string }) {
  const items = siteTrail(tree, path);
  if (!items.length) return null;
  return (
    <Breadcrumbs
      items={items}
      className="mb-3"
      renderLink={(crumb, { className, children }) =>
        crumb.href?.startsWith('/design/') ? (
          <a href={crumb.href} className={className}>
            {children}
          </a>
        ) : (
          <Link to={crumb.href ?? '/'} className={className}>
            {children}
          </Link>
        )
      }
    />
  );
}
