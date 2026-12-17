import { SmartNotFound } from '@apds/shell';
import { Button } from '@apds/ui';
import { Link, useRouterState } from '@tanstack/react-router';
import { NAV } from './nav';

/** The shared guiding 404, fed with this site's pages. */
export function NotFound() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <SmartNotFound
      path={path}
      routes={NAV}
      renderLink={({ to, label, Icon }) => (
        <Link to={to} className="no-underline">
          <Button variant="primary" icon={<Icon className="size-4" />}>
            {label}
          </Button>
        </Link>
      )}
    />
  );
}
