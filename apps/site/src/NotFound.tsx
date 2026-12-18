/**
 * NotFound.tsx: the wiki's 404 page, which guesses the page you meant and lists the rest.
 *
 * Where it lives: apps/site/src, registered as the not-found component in router.tsx.
 * Problem: a typo or an old link should land somewhere useful, not on a dead end.
 * What it does: takes the path that was asked for, ranks the pages in NAV by how close their label is
 * (rank from @blue-design/commands), and shows the top three guesses. With no guess it lists every page.
 * Gotcha: the guesses come from NAV, so a page missing from NAV never shows up as a suggestion.
 */
import { rank } from '@blue-design/commands';
import { Button } from '@blue-design/ui';
import { Link, useRouterState } from '@tanstack/react-router';
import { Compass } from 'lucide-react';
import { usePagesT } from './catalog.pages';
import { useSiteT } from './i18n';
import { NAV, navLabel } from './nav';

/** A 404 that guides: it guesses the page you meant, then lists every page. */
export function NotFound() {
  const t = useSiteT();
  const pages = usePagesT();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const wanted = path.replace(/^\/+/, '');
  const guesses = wanted ? rank(NAV, wanted, (n) => navLabel(t, n)).slice(0, 3) : [];
  const list = guesses.length ? guesses.map((g) => g.item) : NAV;

  return (
    <div className="flex flex-col items-start gap-4">
      <Compass className="size-10 text-acc" aria-hidden />
      <h1 className="m-0 text-3xl font-bold tracking-tight">{pages('Site.NotFound.Title')}</h1>
      <p className="m-0 text-mute">
        {pages('Site.NotFound.Path.Description', { path: `/${wanted}` })}{' '}
        {guesses.length > 0
          ? pages('Site.NotFound.Guess.Description')
          : pages('Site.NotFound.Fallback.Description')}
      </p>
      <div className="flex flex-wrap gap-2">
        {list.map((n) => (
          <Link key={n.to} to={n.to} className="no-underline">
            <Button variant="primary" icon={<n.Icon className="size-4" />}>
              {navLabel(t, n)}
            </Button>
          </Link>
        ))}
      </div>
    </div>
  );
}
