import { rank } from '@blue-design/commands';
import { Compass } from 'lucide-react';
import type { ReactNode } from 'react';

export type NotFoundRoute = { to: string; label: string };

/** Up to three routes whose label looks like the path the visitor typed; empty when nothing is close. */
export function suggestRoutes<T extends NotFoundRoute>(routes: T[], path: string): T[] {
  const wanted = path.replace(/^\/+/, '');
  if (!wanted) return [];
  return rank(routes, wanted, (r) => r.label)
    .slice(0, 3)
    .map((g) => g.item);
}

/** A 404 that guides: it guesses the page you meant, otherwise lists every page. The app supplies its router link. */
export function SmartNotFound<T extends NotFoundRoute>(props: {
  path: string;
  routes: T[];
  title?: string;
  renderLink: (route: T) => ReactNode;
}) {
  const guesses = suggestRoutes(props.routes, props.path);
  const list = guesses.length ? guesses : props.routes;
  return (
    <div className="aps-notfound">
      <Compass size={40} aria-hidden />
      <h1>{props.title ?? 'This page does not exist'}</h1>
      <p>
        Nothing at <code>{props.path}</code>.{' '}
        {guesses.length ? 'Did you mean:' : 'Try one of these:'}
      </p>
      <div className="aps-notfound-links">
        {list.map((r) => (
          <span key={r.to}>{props.renderLink(r)}</span>
        ))}
      </div>
    </div>
  );
}
