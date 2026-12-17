/**
 * NotFound.tsx: the page shown when someone opens a demo address that does not exist.
 *
 * Where it lives: apps/demo/src, registered as notFoundComponent in router.tsx and rendered
 * inside the Layout, so the navigation stays visible.
 * Problem: a mistyped or old link should not show a blank screen. It should say what happened and
 * offer a way back to the pages that do exist.
 * What it does: shows a short message and two buttons, to the components page and to the offline list.
 * Gotcha: the two links are hard-coded. If a route is renamed in router.tsx, update them here.
 */
import { Button } from '@apds/ui';
import { Link } from '@tanstack/react-router';
import { Compass, ListChecks, Shapes } from 'lucide-react';

export function NotFound() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Compass className="size-10 text-acc" aria-hidden />
      <h1 className="m-0 text-3xl font-bold">This demo page does not exist</h1>
      <div className="flex gap-2">
        <Link to="/" className="no-underline">
          <Button variant="primary" icon={<Shapes className="size-4" />}>
            Components
          </Button>
        </Link>
        <Link to="/sync" className="no-underline">
          <Button icon={<ListChecks className="size-4" />}>Offline list</Button>
        </Link>
      </div>
    </div>
  );
}
