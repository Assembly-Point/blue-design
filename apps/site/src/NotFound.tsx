import { rank } from '@apds/commands';
import { Button } from '@apds/ui';
import { Link, useRouterState } from '@tanstack/react-router';
import { Compass } from 'lucide-react';
import { useSiteT } from './i18n';
import { NAV, navLabel } from './nav';

/** A 404 that guides: it guesses the page you meant, then lists every page. */
export function NotFound() {
  const t = useSiteT();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const wanted = path.replace(/^\/+/, '');
  const guesses = wanted ? rank(NAV, wanted, (n) => navLabel(t, n)).slice(0, 3) : [];
  const list = guesses.length ? guesses.map((g) => g.item) : NAV;

  return (
    <div className="flex flex-col items-start gap-4">
      <Compass className="size-10 text-acc" aria-hidden />
      <h1 className="m-0 text-3xl font-bold tracking-tight">This page does not exist</h1>
      <p className="m-0 text-mute">
        Nothing at <code className="rounded bg-panel px-1.5 py-0.5">/{wanted}</code>.
        {guesses.length > 0 ? ' Did you mean:' : ' Try one of these:'}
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
